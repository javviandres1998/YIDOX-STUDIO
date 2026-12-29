import { getEnv } from "@/lib/db";

/** Compara en tiempo constante la clave que trae n8n con N8N_SECRET. */
export async function isN8nAuthorized(request: Request): Promise<boolean> {
  const env = await getEnv();
  if (!env.N8N_SECRET) return false;
  const given = new TextEncoder().encode(request.headers.get("authorization") ?? "");
  const expected = new TextEncoder().encode(`Bearer ${env.N8N_SECRET}`);
  let diff = given.length === expected.length ? 0 : 1;
  for (let i = 0; i < Math.min(given.length, expected.length); i++) diff |= given[i] ^ expected[i];
  return diff === 0;
}

export type NewLeadEvent = {
  leadId: number;
  nombre: string;
  email: string | null;
  telefono: string | null;
  empresa: string | null;
  interes: string | null;
  mensaje: string;
  origen: string;
};

/** Avisa a n8n de una solicitud nueva (si hay webhook configurado). Nunca lanza error. */
export async function sendNewLeadToN8n(event: NewLeadEvent): Promise<void> {
  const env = await getEnv();
  if (!env.N8N_LEAD_WEBHOOK_URL || !env.N8N_SECRET) return;
  try {
    const response = await fetch(env.N8N_LEAD_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.N8N_SECRET}` },
      body: JSON.stringify({ evento: "solicitud_nueva", ...event, crm: `https://yidox-studio.cloud/crm/embudo/${event.leadId}` }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) console.error("[n8n] El webhook respondió", response.status);
  } catch (error) {
    console.error("[n8n] No se pudo avisar a n8n:", error);
  }
}
