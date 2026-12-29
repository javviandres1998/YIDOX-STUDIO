import "server-only";
import { getEnv } from "@/lib/db";

/**
 * Cifrado de las contraseñas de los clientes (AES-GCM de 256 bits).
 * La clave es el secreto VAULT_KEY de Cloudflare (32 bytes en base64): sin ella,
 * lo guardado en la base de datos no se puede leer. Formato: v1.<iv>.<datos>.
 */
const b64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const unb64 = (value: string) => Uint8Array.from(atob(value), (char) => char.charCodeAt(0));

async function vaultKey() {
  const env = await getEnv();
  const raw = env.VAULT_KEY ? unb64(env.VAULT_KEY) : null;
  if (!raw || raw.length !== 32) throw new Error("Falta la clave VAULT_KEY (32 bytes en base64).");
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function encryptSecret(plain: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await vaultKey(), new TextEncoder().encode(plain));
  return `v1.${b64(iv)}.${b64(new Uint8Array(data))}`;
}

export async function decryptSecret(stored: string): Promise<string> {
  const [version, iv, data] = stored.split(".");
  if (version !== "v1" || !iv || !data) throw new Error("Formato de contraseña cifrada desconocido.");
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv) }, await vaultKey(), unb64(data));
  return new TextDecoder().decode(plain);
}
