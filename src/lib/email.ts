import { Resend } from "resend";
import { siteConfig } from "@/lib/site-config";
import type { ContactFormValues } from "@/lib/validation";
import { INTEREST_OPTIONS } from "@/data/pricing";
import { guideEmailHtml, guideEmailSubject, guideEmailText, type GuideEmailTexts } from "@/lib/email-templates/guide-email";
import {
  calculatorEmailHtml,
  calculatorEmailSubject,
  calculatorEmailText,
  type CalculatorEmailInput,
} from "@/lib/email-templates/calculator-email";

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL ?? "Yidox Studio <onboarding@resend.dev>";
const TO_EMAIL = process.env.CONTACT_TO_EMAIL ?? siteConfig.contact.email;

type ContactEmailInput = Pick<ContactFormValues, "name" | "email" | "company" | "interest" | "message" | "lang">;

const LANGUAGE_LABEL: Record<string, string> = { es: "Español", ca: "Catalán", en: "Inglés" };

/**
 * Envía el email de contacto vía Resend. El cuerpo es siempre texto plano
 * (nunca HTML) para no tener que sanear entrada de usuario antes de
 * incrustarla en un email HTML.
 */
export async function sendContactEmail({ name, email, company, interest, message, lang }: ContactEmailInput) {
  const interestLabel = INTEREST_OPTIONS.find((option) => option.value === (interest ?? ""))?.label ?? "Aún no lo sé";
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error(
      "RESEND_API_KEY no está configurada. Añádela en las variables de entorno del servidor para poder enviar emails."
    );
  }

  const resend = new Resend(apiKey);

  // El SDK de Resend no lanza una excepción si el envío falla a nivel de API
  // (dominio no verificado, destinatario no permitido en modo sandbox, etc.):
  // devuelve { data, error } con la promesa resuelta igualmente. Hay que
  // comprobar `error` a mano o un fallo pasaría desapercibido como éxito.
  const { error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: TO_EMAIL,
    replyTo: email,
    subject: `Nuevo contacto desde ${siteConfig.domain.replace("https://", "")}: ${name}${interest ? ` · ${interestLabel}` : ""}`,
    text: [
      `Nombre: ${name}`,
      `Email: ${email}`,
      `Empresa: ${company && company.length > 0 ? company : "No especificada"}`,
      `Le interesa: ${interestLabel}`,
      `Idioma de la web: ${LANGUAGE_LABEL[lang ?? "es"] ?? "Español"}${lang && lang !== "es" ? " (contéstale en su idioma)" : ""}`,
      "",
      "Mensaje:",
      message,
    ].join("\n"),
  });

  if (error) {
    throw new Error(`Resend rechazó el envío: ${error.message}`);
  }
}

/**
 * Envía el código de acceso al CRM. En local, si no hay RESEND_API_KEY, el
 * código se muestra en la terminal para poder entrar sin enviar emails.
 */
export async function sendLoginCodeEmail(to: string, code: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`\n[CRM] Código de acceso para ${to}: ${code}\n`);
      return;
    }
    throw new Error("RESEND_API_KEY no está configurada: no se puede enviar el código de acceso.");
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: FROM_EMAIL,
    to,
    subject: `Tu código para entrar al CRM de Yidox: ${code}`,
    text: [
      `Tu código de acceso al CRM de Yidox Studio es: ${code}`,
      "",
      "Caduca en 10 minutos. Si no has intentado entrar, ignora este email.",
    ].join("\n"),
  });
  if (error) throw new Error(`Resend rechazó el envío: ${error.message}`);
}

/**
 * Pide al cliente su opinión con el enlace personal /opinion/<token>.
 * Texto plano, con respuesta al email de Yidox para que pueda contestar directamente.
 */
export async function sendReviewRequestEmail(to: string, contactName: string | null, link: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY no está configurada: no se puede enviar el email.");
  const resend = new Resend(apiKey);
  const hello = contactName ? `Hola, ${contactName.split(" ")[0]}:` : "Hola:";
  const { error } = await resend.emails.send({
    from: FROM_EMAIL,
    to,
    replyTo: siteConfig.contact.email,
    subject: "¿Nos cuentas qué tal ha ido? (1 minuto)",
    text: [
      hello,
      "",
      "Gracias por confiar en Yidox Studio. Nos ayudaría mucho saber qué te ha parecido el proyecto: es un minuto y nos sirve para mejorar y para que otros negocios nos conozcan.",
      "",
      `Déjanos tu opinión aquí: ${link}`,
      "",
      "Un abrazo,",
      "Javier · Yidox Studio",
    ].join("\n"),
  });
  if (error) throw new Error(`Resend rechazó el envío: ${error.message}`);
}

/** Aviso de una solicitud que llega por el test «¿Qué necesito?» (texto plano). */
export async function sendQuizEmail(input: { name: string; email: string; phone?: string; company?: string; recommendation: string; message: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY no está configurada.");
  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: TO_EMAIL,
    replyTo: input.email,
    subject: `Test de la web: ${input.company || input.name} · ${input.recommendation}`,
    text: [
      `Nombre: ${input.name}`,
      `Email: ${input.email}`,
      `Teléfono: ${input.phone || "No indicado"}`,
      `Empresa: ${input.company || "No especificada"}`,
      "",
      input.message,
    ].join("\n"),
  });
  if (error) throw new Error(`Resend rechazó el envío: ${error.message}`);
}

/**
 * Envía la guía gratuita a quien la ha pedido. En local, sin RESEND_API_KEY,
 * el enlace sale en la terminal para poder probarlo.
 */
export async function sendGuideEmail(input: {
  to: string;
  name: string;
  guideTitle: string;
  pages: number;
  downloadUrl: string;
  unsubscribeUrl: string | null;
  lang: string;
  texts: GuideEmailTexts;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`\n[Guía] Enlace de descarga para ${input.to}: ${input.downloadUrl}\n`);
      return;
    }
    throw new Error("RESEND_API_KEY no está configurada.");
  }
  const firstName = input.name.trim().split(/\s+/)[0] || input.name;
  const template = {
    firstName,
    guideTitle: input.guideTitle,
    pages: input.pages,
    downloadUrl: input.downloadUrl,
    unsubscribeUrl: input.unsubscribeUrl,
    siteUrl: siteConfig.domain,
    whatsappUrl: `https://wa.me/${siteConfig.contact.phoneHref.replace(/\D/g, "")}?text=${encodeURIComponent(input.texts.whatsappMessage)}`,
    bookingUrl: `${siteConfig.domain}${input.lang === "es" ? "" : `/${input.lang}`}/reservar`,
    linkedinUrl: encodeURI(siteConfig.social.linkedin),
    instagramUrl: siteConfig.social.instagram,
    phone: siteConfig.contact.phone,
    legalHolder: `${siteConfig.legal.holder} (${siteConfig.name})`,
    legalAddress: siteConfig.legal.address,
    texts: input.texts,
    lang: input.lang,
  };
  // Remitente personal ("Javier de Yidox Studio") con la misma dirección verificada.
  const address = FROM_EMAIL.match(/<([^>]+)>/)?.[1] ?? FROM_EMAIL;

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: `Javier de Yidox Studio <${address}>`,
    to: input.to,
    replyTo: siteConfig.contact.email,
    subject: guideEmailSubject(firstName, input.texts),
    text: guideEmailText(template),
    html: guideEmailHtml(template),
    ...(input.unsubscribeUrl ? { headers: { "List-Unsubscribe": `<${input.unsubscribeUrl}>` } } : {}),
  });
  if (error) throw new Error(`Resend rechazó el envío: ${error.message}`);
}

/** Informe de la calculadora para quien lo pide. */
export async function sendCalculatorEmail(
  to: string,
  input: Omit<CalculatorEmailInput, "siteUrl" | "whatsappUrl" | "bookingUrl" | "legalHolder" | "legalAddress">
) {
  const apiKey = process.env.RESEND_API_KEY;
  const full: CalculatorEmailInput = {
    ...input,
    siteUrl: siteConfig.domain,
    whatsappUrl: `https://wa.me/${siteConfig.contact.phoneHref.replace(/\D/g, "")}?text=${encodeURIComponent(input.texts.whatsappMessage)}`,
    bookingUrl: `${siteConfig.domain}${input.lang === "es" ? "" : `/${input.lang}`}/reservar`,
    legalHolder: `${siteConfig.legal.holder} (${siteConfig.name})`,
    legalAddress: siteConfig.legal.address,
  };
  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`\n[Calculadora] Informe para ${to}: ${input.hours} h/mes · ${input.recommendTitle}\n`);
      return;
    }
    throw new Error("RESEND_API_KEY no está configurada.");
  }
  const address = FROM_EMAIL.match(/<([^>]+)>/)?.[1] ?? FROM_EMAIL;
  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: `Javier de Yidox Studio <${address}>`,
    to,
    replyTo: siteConfig.contact.email,
    subject: calculatorEmailSubject({ firstName: input.firstName, hours: input.hours, texts: input.texts }),
    text: calculatorEmailText(full),
    html: calculatorEmailHtml(full),
    ...(input.unsubscribeUrl ? { headers: { "List-Unsubscribe": `<${input.unsubscribeUrl}>` } } : {}),
  });
  if (error) throw new Error(`Resend rechazó el envío: ${error.message}`);
}
