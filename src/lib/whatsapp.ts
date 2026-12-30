import { siteConfig } from "@/lib/site-config";

/** Mensaje que aparece ya escrito al abrir WhatsApp desde la web. */
export const WHATSAPP_MESSAGE = "Hola, vengo de vuestra web y me gustaría información.";

export function whatsappUrl(message: string = WHATSAPP_MESSAGE) {
  return `https://wa.me/${siteConfig.contact.phoneHref.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

/** Cuenta el clic (sin cookies ni datos personales) sin retrasar la apertura de WhatsApp. */
export function trackWhatsappClick() {
  try {
    const body = JSON.stringify({ kind: "whatsapp", path: window.location.pathname });
    if (!navigator.sendBeacon?.("/api/event", new Blob([body], { type: "application/json" }))) {
      fetch("/api/event", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => {});
    }
  } catch {
    // Contar el clic nunca puede impedir que se abra WhatsApp.
  }
}
