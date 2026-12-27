/** Clasificación de visitas (pura, sin datos personales). */

const SOURCES: [RegExp, string][] = [
  [/(^|\.)google\./, "Google"],
  [/(^|\.)bing\.com$|duckduckgo\.com$|search\.yahoo\.com$|ecosia\.org$/, "Otros buscadores"],
  [/chatgpt\.com$|openai\.com$|perplexity\.ai$|claude\.ai$|gemini\.google\.com$|copilot\.microsoft\.com$/, "Asistentes de IA"],
  [/instagram\.com$/, "Instagram"],
  [/linkedin\.com$|lnkd\.in$/, "LinkedIn"],
  [/facebook\.com$|fb\.com$|fb\.me$/, "Facebook"],
  [/whatsapp\.com$|wa\.me$/, "WhatsApp"],
  [/(^|\.)t\.co$|twitter\.com$|x\.com$/, "X (Twitter)"],
  [/tiktok\.com$/, "TikTok"],
  [/youtube\.com$|youtu\.be$/, "YouTube"],
];

/** De dónde viene la visita: utm_source manda; si no, la web de origen; si no hay, "Directo". */
export function classifySource(referrer: string, utmSource: string | null, ownHost: string): string {
  if (utmSource) {
    const utm = utmSource.toLowerCase();
    const match = SOURCES.find(([, label]) => label.toLowerCase().startsWith(utm));
    return match ? match[1] : utmSource.slice(0, 40);
  }
  let host = "";
  try {
    host = new URL(referrer).hostname.replace(/^www\.|^l\.|^lm\.|^m\./, "");
  } catch {
    return "Directo";
  }
  if (!host || host === ownHost || host.endsWith(".workers.dev")) return "Directo";
  return SOURCES.find(([pattern]) => pattern.test(host))?.[1] ?? host.slice(0, 60);
}

export function classifyDevice(userAgent: string): string {
  if (/ipad|tablet|kindle|silk/i.test(userAgent)) return "Tablet";
  if (/mobi|iphone|android/i.test(userAgent)) return "Móvil";
  return "Ordenador";
}

export function isBot(userAgent: string): boolean {
  return !userAgent || /bot|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|curl|wget|python|httpclient|facebookexternalhit|whatsapp/i.test(userAgent);
}
