import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { sendLoginCodeEmail } from "@/lib/email";
import { siteConfig } from "@/lib/site-config";

/**
 * Acceso al CRM con email y contraseña. El código de 6 cifras por email solo
 * se usa para crear la cuenta (demuestra que el email es tuyo) y para
 * recuperar la contraseña. La sesión dura un año en cada dispositivo.
 * Solo pueden tener cuenta los emails de la tabla `users` (la primera vez,
 * el de CRM_OWNER_EMAIL).
 */

const SESSION_COOKIE = "yx_crm_session";
const SESSION_DAYS = 365;
const PASSWORD_ITERATIONS = 100_000; // máximo que admite PBKDF2 en Cloudflare Workers
const MAX_PASSWORD_FAILS = 5;
const LOCK_MINUTES = 15;
export const MIN_PASSWORD_LENGTH = 8;
const CODE_MINUTES = 10;
const MAX_CODES_PER_WINDOW = 3;
const CODE_WINDOW_MINUTES = 15;
const MAX_ATTEMPTS = 5;

export type CrmUser = { id: number; email: string; name: string | null };

async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function randomToken(bytes = 32) {
  const data = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...data)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function randomCode() {
  // 6 cifras sin sesgo apreciable (2^32 % 10^6 es despreciable para este uso).
  const value = crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000;
  return String(value).padStart(6, "0");
}

function toBase64(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes));
}
function fromBase64(value: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
}

async function pbkdf2(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
  return new Uint8Array(bits);
}

/** Guarda la contraseña como "pbkdf2$iteraciones$sal$hash" (nunca en claro). */
async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await pbkdf2(password, salt, PASSWORD_ITERATIONS);
  return `pbkdf2$${PASSWORD_ITERATIONS}$${toBase64(salt)}$${toBase64(hash)}`;
}

async function checkPassword(password: string, stored: string) {
  const [scheme, iterations, salt, expected] = stored.split("$");
  if (scheme !== "pbkdf2" || !salt || !expected) return false;
  const actual = toBase64(await pbkdf2(password, fromBase64(salt), Number(iterations)));
  // Comparación en tiempo constante.
  let diff = actual.length ^ expected.length;
  for (let i = 0; i < Math.min(actual.length, expected.length); i++) diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

async function createSession(email: string) {
  const db = await getDb();
  const now = Date.now();
  const token = randomToken();
  const expiresAt = now + SESSION_DAYS * 86_400_000;
  await db
    .prepare("INSERT INTO sessions (token_hash, email, expires_at, created_at) VALUES (?, ?, ?, ?)")
    .bind(await sha256(token), email, expiresAt, now)
    .run();
  await db.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(now).run();

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
  });
}

type AuthResult = { ok: true } | { ok: false; error: string };

/** Entrada normal: email y contraseña. Tras 5 fallos, la cuenta se bloquea 15 minutos. */
export async function loginWithPassword(rawEmail: string, password: string): Promise<AuthResult> {
  const email = normalizeEmail(rawEmail);
  const invalid = { ok: false as const, error: "Email o contraseña incorrectos." };
  const db = await getDb();
  const user = await db
    .prepare("SELECT id, password_hash, failed_logins, locked_until FROM users WHERE email = ?")
    .bind(email)
    .first<{ id: number; password_hash: string | null; failed_logins: number; locked_until: number }>();
  if (!user) return invalid;

  const now = Date.now();
  if (user.locked_until > now) {
    const minutes = Math.ceil((user.locked_until - now) / 60_000);
    return { ok: false, error: `Demasiados intentos fallidos. Prueba de nuevo en ${minutes} min o recupera la contraseña.` };
  }
  if (!user.password_hash) {
    return { ok: false, error: "Esta cuenta aún no tiene contraseña. Pulsa «Crear cuenta» para ponerle una." };
  }

  if (!(await checkPassword(password, user.password_hash))) {
    const fails = user.failed_logins + 1;
    const lock = fails >= MAX_PASSWORD_FAILS;
    await db
      .prepare("UPDATE users SET failed_logins = ?, locked_until = ? WHERE id = ?")
      .bind(lock ? 0 : fails, lock ? now + LOCK_MINUTES * 60_000 : 0, user.id)
      .run();
    return invalid;
  }

  await db.prepare("UPDATE users SET failed_logins = 0, locked_until = 0 WHERE id = ?").bind(user.id).run();
  await createSession(email);
  return { ok: true };
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function ownerEmail() {
  return normalizeEmail(process.env.CRM_OWNER_EMAIL || siteConfig.contact.email);
}

/** ¿Puede entrar este email? Si aún no hay usuarios, solo el del dueño. */
async function isAllowed(email: string) {
  const db = await getDb();
  const count = await db.prepare("SELECT COUNT(*) AS total FROM users").first<{ total: number }>();
  if (!count || count.total === 0) return email === ownerEmail();
  const user = await db.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
  return Boolean(user);
}

/**
 * Envía un código si el email está autorizado. Responde igual tanto si lo está
 * como si no, para no revelar qué emails tienen acceso.
 */
export async function requestLoginCode(rawEmail: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const email = normalizeEmail(rawEmail);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Escribe un email válido." };

  const db = await getDb();
  const now = Date.now();
  const recent = await db
    .prepare("SELECT COUNT(*) AS total FROM login_codes WHERE email = ? AND created_at > ?")
    .bind(email, now - CODE_WINDOW_MINUTES * 60_000)
    .first<{ total: number }>();
  if ((recent?.total ?? 0) >= MAX_CODES_PER_WINDOW) {
    return { ok: false, error: "Has pedido varios códigos seguidos. Espera unos minutos." };
  }

  if (!(await isAllowed(email))) return { ok: true };

  const code = randomCode();
  const inserted = await db
    .prepare("INSERT INTO login_codes (email, code_hash, expires_at, created_at) VALUES (?, ?, ?, ?)")
    .bind(email, await sha256(`${email}:${code}`), now + CODE_MINUTES * 60_000, now)
    .run();
  try {
    await sendLoginCodeEmail(email, code);
  } catch (error) {
    // Si el email no sale, el intento no cuenta para el límite de 3 códigos.
    await db.prepare("DELETE FROM login_codes WHERE id = ?").bind(inserted.meta.last_row_id).run();
    throw error;
  }
  return { ok: true };
}

/**
 * Crear cuenta o recuperar la contraseña: comprueba el código que llegó al
 * email, guarda la contraseña nueva y abre la sesión.
 */
export async function setPasswordWithCode(rawEmail: string, rawCode: string, password: string): Promise<AuthResult> {
  const email = normalizeEmail(rawEmail);
  const code = rawCode.replace(/\D/g, "");
  const invalid = { ok: false as const, error: "El código no es correcto o ha caducado. Pide uno nuevo." };
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, error: `La contraseña tiene que tener al menos ${MIN_PASSWORD_LENGTH} caracteres.` };
  }
  if (code.length !== 6) return invalid;

  const db = await getDb();
  const now = Date.now();
  const row = await db
    .prepare(
      "SELECT id, code_hash, attempts FROM login_codes WHERE email = ? AND used = 0 AND expires_at > ? ORDER BY created_at DESC LIMIT 1"
    )
    .bind(email, now)
    .first<{ id: number; code_hash: string; attempts: number }>();
  if (!row || row.attempts >= MAX_ATTEMPTS) return invalid;

  if ((await sha256(`${email}:${code}`)) !== row.code_hash) {
    await db.prepare("UPDATE login_codes SET attempts = attempts + 1 WHERE id = ?").bind(row.id).run();
    return invalid;
  }
  if (!(await isAllowed(email))) return invalid;

  const passwordHash = await hashPassword(password);
  await db.batch([
    db.prepare("UPDATE login_codes SET used = 1 WHERE id = ?").bind(row.id),
    // Primera vez: el dueño queda dado de alta como usuario.
    db.prepare("INSERT OR IGNORE INTO users (email) VALUES (?)").bind(email),
    db.prepare("UPDATE users SET password_hash = ?, failed_logins = 0, locked_until = 0 WHERE email = ?").bind(passwordHash, email),
    // Al cambiar la contraseña se cierran las sesiones abiertas en otros dispositivos.
    db.prepare("DELETE FROM sessions WHERE email = ?").bind(email),
  ]);
  await createSession(email);
  return { ok: true };
}

/** Cambiar la contraseña desde Ajustes (con la sesión ya abierta). */
export async function changePassword(email: string, current: string, next: string): Promise<AuthResult> {
  if (next.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, error: `La contraseña nueva tiene que tener al menos ${MIN_PASSWORD_LENGTH} caracteres.` };
  }
  const db = await getDb();
  const user = await db.prepare("SELECT password_hash FROM users WHERE email = ?").bind(email).first<{ password_hash: string | null }>();
  if (user?.password_hash && !(await checkPassword(current, user.password_hash))) {
    return { ok: false, error: "La contraseña actual no es correcta." };
  }
  await db.prepare("UPDATE users SET password_hash = ? WHERE email = ?").bind(await hashPassword(next), email).run();
  return { ok: true };
}

/** Usuario de la sesión actual, o null. Se memoriza durante la petición. */
export const getCurrentUser = cache(async (): Promise<CrmUser | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const user = await db
    .prepare(
      "SELECT users.id, users.email, users.name FROM sessions JOIN users ON users.email = sessions.email WHERE sessions.token_hash = ? AND sessions.expires_at > ?"
    )
    .bind(await sha256(token), Date.now())
    .first<CrmUser>();
  return user ?? null;
});

/** Para páginas y acciones del CRM: sin sesión, vuelve al login. */
export async function requireUser(): Promise<CrmUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/crm/login");
  return user;
}

export async function endSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).run();
  }
  cookieStore.delete(SESSION_COOKIE);
}
