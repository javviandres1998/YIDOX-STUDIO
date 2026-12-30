import { Resend } from "resend";
import { siteConfig } from "@/lib/site-config";
import type { ContactFormValues } from "@/lib/validation";
import { INTEREST_OPTIONS } from "@/data/pricing";

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL ?? "Yidox Studio <onboarding@resend.dev>";
const TO_EMAIL = process.env.CONTACT_TO_EMAIL ?? siteConfig.contact.email;

type ContactEmailInput = Pick<ContactFormValues, "name" | "email" | "company" | "interest" | "message">;

/**
 * Envía el email de contacto vía Resend. El cuerpo es siempre texto plano
 * (nunca HTML) para no tener que sanear entrada de usuario antes de
 * incrustarla en un email HTML.
 */
export async function sendContactEmail({ name, email, company, interest, message }: ContactEmailInput) {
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
