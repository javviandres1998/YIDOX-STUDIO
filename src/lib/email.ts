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

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

/**
 * Envía la guía gratuita a quien la ha pedido. En local, sin RESEND_API_KEY,
 * el enlace sale en la terminal para poder probarlo.
 */
export async function sendGuideEmail(input: { to: string; name: string; guideTitle: string; downloadUrl: string; unsubscribeUrl: string | null }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`\n[Guía] Enlace de descarga para ${input.to}: ${input.downloadUrl}\n`);
      return;
    }
    throw new Error("RESEND_API_KEY no está configurada.");
  }
  const firstName = input.name.trim().split(/\s+/)[0] || input.name;
  const text = [
    `Hola, ${firstName}:`,
    "",
    `Aquí tienes la guía «${input.guideTitle}»:`,
    input.downloadUrl,
    "",
    "Si al leerla ves alguna tarea que te quita tiempo, respóndenos a este email o escríbenos por WhatsApp al +34 717 12 82 99 y te decimos cómo automatizarla y cuánto costaría, sin compromiso.",
    "",
    "Un saludo,",
    "Javier Andrés",
    "Yidox Studio · yidox-studio.cloud",
    ...(input.unsubscribeUrl ? ["", `Recibes este email porque pediste la guía y aceptaste recibir novedades. Para darte de baja: ${input.unsubscribeUrl}`] : []),
  ].join("\n");
  const html = `<!DOCTYPE html><html lang="es"><body style="margin:0;background:#f5f3ef;font-family:Arial,Helvetica,sans-serif;color:#1c1c26">
<div style="max-width:560px;margin:0 auto;padding:32px 20px">
  <p style="font-size:13px;letter-spacing:.25em;color:#57534e;margin:0 0 24px">YIDOX STUDIO</p>
  <div style="background:#ffffff;border-radius:16px;padding:32px">
    <p style="font-size:16px;margin:0 0 16px">Hola, ${escapeHtml(firstName)}:</p>
    <p style="font-size:16px;line-height:1.6;margin:0 0 24px">Aquí tienes la guía <b>«${escapeHtml(input.guideTitle)}»</b>.</p>
    <p style="margin:0 0 28px"><a href="${input.downloadUrl}" style="display:inline-block;background:#ff6b4a;color:#1c1c26;font-weight:bold;text-decoration:none;padding:14px 28px;border-radius:999px">Descargar la guía (PDF)</a></p>
    <p style="font-size:15px;line-height:1.6;color:#57534e;margin:0 0 16px">Si al leerla ves alguna tarea que te quita tiempo, respóndenos a este email o escríbenos por WhatsApp al +34 717 12 82 99 y te decimos cómo automatizarla y cuánto costaría, sin compromiso.</p>
    <p style="font-size:15px;line-height:1.6;margin:0">Un saludo,<br><b>Javier Andrés</b><br>Yidox Studio</p>
  </div>
  <p style="font-size:12px;line-height:1.5;color:#8a857e;margin:20px 0 0">Yidox Studio · Martorell (Barcelona) · <a href="${siteConfig.domain}" style="color:#8a857e">yidox-studio.cloud</a>${
    input.unsubscribeUrl
      ? `<br>Recibes este email porque pediste la guía y aceptaste recibir novedades. <a href="${input.unsubscribeUrl}" style="color:#8a857e">Darme de baja</a>.`
      : ""
  }</p>
</div></body></html>`;

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: input.to,
    replyTo: siteConfig.contact.email,
    subject: `Tu guía: ${input.guideTitle}`,
    text,
    html,
    ...(input.unsubscribeUrl ? { headers: { "List-Unsubscribe": `<${input.unsubscribeUrl}>` } } : {}),
  });
  if (error) throw new Error(`Resend rechazó el envío: ${error.message}`);
}
