import "server-only";
import { getDb, getEnv } from "@/lib/db";

/**
 * Notificaciones Web Push (las que llegan al móvil o al ordenador con el CRM instalado).
 * Implementado con WebCrypto, sin librerías: firma VAPID (RFC 8292) y cifrado del
 * mensaje aes128gcm (RFC 8291), que es lo que exigen Apple, Google y Mozilla.
 */

export type PushMessage = { title: string; body: string; url?: string; tag?: string };
export type PushTarget = { id: number; endpoint: string; p256dh: string; auth: string };

const encoder = new TextEncoder();
type Bytes = Uint8Array<ArrayBuffer>;

function base64url(bytes: Bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64url(value: string): Bytes {
  const normal = value.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(normal + "=".repeat((4 - (normal.length % 4)) % 4)), (char) => char.charCodeAt(0));
}

function concat(...parts: Bytes[]): Bytes {
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

async function hkdf(salt: Bytes, ikm: Bytes, info: Bytes, length: number): Promise<Bytes> {
  const key = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, length * 8));
}

/** Cifra el mensaje para un navegador concreto (un único registro aes128gcm). */
export async function encryptPayload(payload: Bytes, p256dh: string, auth: string) {
  const uaPublic = fromBase64url(p256dh);
  const authSecret = fromBase64url(auth);
  const local = (await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"])) as CryptoKeyPair;
  const asPublic = new Uint8Array((await crypto.subtle.exportKey("raw", local.publicKey)) as ArrayBuffer);
  const uaKey = await crypto.subtle.importKey("raw", uaPublic, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, local.privateKey, 256));

  const ikm = await hkdf(authSecret, shared, concat(encoder.encode("WebPush: info\0"), uaPublic, asPublic), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, encoder.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, encoder.encode("Content-Encoding: nonce\0"), 12);

  const aesKey = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, aesKey, concat(payload, new Uint8Array([2]))));
  const recordSize = new Uint8Array([0, 0, 16, 0]); // 4096
  return concat(salt, recordSize, new Uint8Array([asPublic.length]), asPublic, cipher);
}

/** Cabecera Authorization VAPID para el servicio de push del navegador. */
export async function vapidHeader(endpoint: string, publicKey: string, privateJwk: string, subject: string) {
  const header = base64url(encoder.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const claims = base64url(
    encoder.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject }))
  );
  const key = await crypto.subtle.importKey("jwk", JSON.parse(privateJwk), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const signature = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, encoder.encode(`${header}.${claims}`)));
  return `vapid t=${header}.${claims}.${base64url(signature)}, k=${publicKey}`;
}

/** Envía un aviso a un dispositivo. Devuelve "gone" si el navegador ya no acepta avisos. */
export async function sendPush(target: PushTarget, message: PushMessage): Promise<"ok" | "gone" | "error"> {
  const env = await getEnv();
  if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY) {
    console.error("[push] Faltan VAPID_PUBLIC_KEY o VAPID_PRIVATE_KEY.");
    return "error";
  }
  try {
    const body = await encryptPayload(encoder.encode(JSON.stringify(message)), target.p256dh, target.auth);
    const response = await fetch(target.endpoint, {
      method: "POST",
      headers: {
        Authorization: await vapidHeader(target.endpoint, env.VAPID_PUBLIC_KEY, env.VAPID_PRIVATE_KEY, "https://yidox-studio.cloud"),
        "Content-Encoding": "aes128gcm",
        "Content-Type": "application/octet-stream",
        TTL: "86400",
        Urgency: "high",
      },
      body,
    });
    if (response.status === 404 || response.status === 410) return "gone";
    if (!response.ok) {
      console.error("[push] El servicio de avisos respondió", response.status, await response.text().catch(() => ""));
      return "error";
    }
    return "ok";
  } catch (error) {
    console.error("[push] Error enviando el aviso:", error);
    return "error";
  }
}

/**
 * Envía el aviso a todos los dispositivos activados (o solo a los de un usuario).
 * Los dispositivos que ya no existen (app borrada, permiso retirado) se eliminan solos.
 */
export async function notify(message: PushMessage, userId?: number) {
  const db = await getDb();
  const query = userId
    ? db.prepare("SELECT id, endpoint, p256dh, auth FROM push_subscriptions WHERE user_id = ?").bind(userId)
    : db.prepare("SELECT id, endpoint, p256dh, auth FROM push_subscriptions");
  const { results } = await query.all<PushTarget>();
  const outcomes = await Promise.all(results.map(async (target) => ({ target, outcome: await sendPush(target, message) })));
  const gone = outcomes.filter((item) => item.outcome === "gone").map((item) => item.target.id);
  const sent = outcomes.filter((item) => item.outcome === "ok").map((item) => item.target.id);
  if (gone.length) await db.prepare(`DELETE FROM push_subscriptions WHERE id IN (${gone.map(() => "?").join(",")})`).bind(...gone).run();
  if (sent.length)
    await db.prepare(`UPDATE push_subscriptions SET last_sent_at = datetime('now') WHERE id IN (${sent.map(() => "?").join(",")})`).bind(...sent).run();
  return { sent: sent.length, failed: outcomes.length - sent.length - gone.length, removed: gone.length };
}
