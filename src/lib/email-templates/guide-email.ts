/**
 * Email con la guía gratuita. HTML con tablas y estilos en línea para que se vea
 * bien en Gmail, Outlook y Apple Mail. Sin imports del proyecto para poder
 * previsualizarlo suelto.
 */

export type GuideEmailInput = {
  firstName: string;
  guideTitle: string;
  pages: number;
  downloadUrl: string;
  unsubscribeUrl: string | null;
  siteUrl: string;
  whatsappUrl: string;
  bookingUrl: string;
  linkedinUrl: string;
  instagramUrl: string;
  phone: string;
  legalHolder: string;
  legalAddress: string;
};

const INK = "#1c1c26";
const PAPER = "#f5f3ef";
const CORAL = "#ff6b4a";
const MUTED = "#57534e";
const FONT = "'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const HEAD = "'Outfit', 'Helvetica Neue', Helvetica, Arial, sans-serif";

export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

export function guideEmailSubject(firstName: string) {
  return `${firstName}, aquí tienes tu guía de automatización`;
}

function button(href: string, label: string, background: string, color: string, border = background) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr><td align="center" bgcolor="${background}" style="border-radius:999px;border:1.5px solid ${border}">
  <a href="${href}" target="_blank" style="display:block;padding:15px 24px;font-family:${FONT};font-size:15px;font-weight:700;color:${color};text-decoration:none;border-radius:999px">${label}</a>
</td></tr></table>`;
}

const ITEMS: [string, string, string][] = [
  ["#ff6b4a", "10 tareas explicadas sin tecnicismos", "Qué pasa hoy, qué cambia al automatizarla, cuánto tiempo recuperas y cuánto cuesta."],
  ["#14b8a6", "2 casos reales de Martorell", "Cómo lo han hecho Raquel Estilistas y Nodus Maker, y qué les ha cambiado."],
  ["#6366f1", "Una hoja para saber por dónde empezar", "Marca tus tareas, calcula las horas al mes y elige la primera."],
];

export function guideEmailHtml(input: GuideEmailInput) {
  const name = escapeHtml(input.firstName);
  const title = escapeHtml(input.guideTitle);
  const img = (path: string) => `${input.siteUrl}${path}`;
  const items = ITEMS.map(
    ([color, heading, text], index) => `<tr>
      <td valign="top" width="44" style="padding:0 0 18px">
        <div style="width:30px;height:30px;line-height:30px;border-radius:99px;background:${color};color:#ffffff;font-family:${HEAD};font-size:13px;font-weight:700;text-align:center">${index + 1}</div>
      </td>
      <td valign="top" style="padding:3px 0 18px;font-family:${FONT}">
        <div style="font-size:15px;font-weight:700;color:${INK}">${heading}</div>
        <div style="font-size:14px;line-height:1.55;color:${MUTED};margin-top:3px">${text}</div>
      </td>
    </tr>`
  ).join("");

  return `<!DOCTYPE html>
<html lang="es" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>${title}</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Outfit:wght@500;600&display=swap" rel="stylesheet">
<style>
  @media (max-width: 620px) {
    .container { width: 100% !important; }
    .px { padding-left: 24px !important; padding-right: 24px !important; }
    .h1 { font-size: 28px !important; }
  }
  a { color: ${INK}; }
</style>
</head>
<body style="margin:0;padding:0;background:${PAPER};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${PAPER}">Tu guía ya está lista. Y un consejo para sacarle partido en 10 minutos.&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${PAPER}">
<tr><td align="center" style="padding:28px 12px 40px">
  <table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px">

    <!-- Cabecera y portada -->
    <tr><td bgcolor="${INK}" style="background:${INK};border-radius:20px 20px 0 0;padding:28px 40px 0" class="px">
      <img src="${img("/email/logo-yidox.png")}" width="150" height="45" alt="Yidox Studio" style="display:block;border:0;width:150px;height:auto">
    </td></tr>
    <tr><td bgcolor="${INK}" style="background:${INK};padding:36px 40px 40px" class="px">
      <div style="font-family:${HEAD};font-size:12px;letter-spacing:3px;text-transform:uppercase;color:${CORAL};font-weight:600">Tu guía gratuita está lista</div>
      <h1 class="h1" style="margin:12px 0 0;font-family:${HEAD};font-size:32px;line-height:1.15;font-weight:500;color:#ffffff">Aquí tienes tu guía, ${name}</h1>
      <p style="margin:14px 0 0;font-family:${FONT};font-size:16px;line-height:1.6;color:#d6d3cd">Gracias por descargar <b style="color:#ffffff">«${title}»</b>. Son ${input.pages} páginas que se leen en unos 10 minutos.</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px">
        <tr><td align="center">
          <a href="${input.downloadUrl}" target="_blank"><img src="${img("/email/guia-portada.png")}" width="190" alt="Portada de la guía" style="display:block;border:0;width:190px;height:auto;border-radius:10px;box-shadow:0 12px 30px rgba(0,0,0,.35)"></a>
        </td></tr>
        <tr><td align="center" style="padding-top:28px">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="300" style="width:300px;max-width:100%"><tr><td>${button(input.downloadUrl, "Descargar la guía (PDF)", CORAL, INK)}</td></tr></table>
        </td></tr>
      </table>
    </td></tr>

    <!-- Qué incluye -->
    <tr><td bgcolor="#ffffff" style="background:#ffffff;padding:36px 40px 18px" class="px">
      <div style="font-family:${HEAD};font-size:20px;font-weight:500;color:${INK};margin-bottom:20px">Qué vas a encontrar</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${items}</table>
    </td></tr>

    <!-- Consejo personal -->
    <tr><td bgcolor="#ffffff" style="background:#ffffff;padding:0 40px 36px" class="px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eef0fb" style="background:#eef0fb;border-radius:16px">
        <tr><td style="padding:24px 26px;font-family:${FONT}">
          <div style="font-family:${HEAD};font-size:12px;letter-spacing:2.5px;text-transform:uppercase;color:#4f46e5;font-weight:600">Un consejo antes de leerla</div>
          <p style="margin:10px 0 0;font-size:15px;line-height:1.65;color:${INK}">En la página 8 tienes una hoja para apuntar cuántos minutos te quita cada tarea. Rellénala con tus números: es la forma más rápida de ver dónde estás perdiendo tiempo (y clientes).</p>
          <p style="margin:12px 0 0;font-size:15px;line-height:1.65;color:${INK}">Si quieres, hazle una foto y mándamela por WhatsApp. Te digo por cuál empezaría yo y cuánto costaría, sin compromiso.</p>
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px"><tr>
            <td valign="middle" style="padding-right:12px"><img src="${img("/email/y.png")}" width="36" height="36" alt="" style="display:block;border:0;width:36px;height:36px"></td>
            <td valign="middle" style="font-family:${FONT};font-size:14px;line-height:1.4;color:${INK}"><b>Javier Andrés</b><br><span style="color:${MUTED}">Fundador de Yidox Studio</span></td>
          </tr></table>
        </td></tr>
      </table>
    </td></tr>

    <!-- Botones de contacto -->
    <tr><td bgcolor="#ffffff" style="background:#ffffff;padding:0 40px 40px;border-radius:0 0 20px 20px" class="px">
      ${button(input.whatsappUrl, "Escribir por WhatsApp", "#25D366", "#ffffff")}
      <div style="height:12px;line-height:12px;font-size:12px">&nbsp;</div>
      ${button(input.bookingUrl, "Reservar una llamada", "#ffffff", INK, "#d6d3cd")}
    </td></tr>

    <!-- Pie -->
    <tr><td style="padding:28px 40px 0;font-family:${FONT};font-size:12px;line-height:1.6;color:#8a857e" class="px" align="center">
      <div style="font-family:${HEAD};font-size:13px;color:${INK};font-weight:500">Yidox Studio · Agencia de inteligencia artificial para empresas</div>
      <div style="margin-top:8px">
        <a href="${input.siteUrl}" target="_blank" style="color:${MUTED};text-decoration:underline">yidox-studio.cloud</a>
        &nbsp;·&nbsp; <a href="${input.linkedinUrl}" target="_blank" style="color:${MUTED};text-decoration:underline">LinkedIn</a>
        &nbsp;·&nbsp; <a href="${input.instagramUrl}" target="_blank" style="color:${MUTED};text-decoration:underline">Instagram</a>
      </div>
      <div style="margin-top:14px">${escapeHtml(input.legalHolder)} · ${escapeHtml(input.legalAddress)}</div>
      <div style="margin-top:8px">${
        input.unsubscribeUrl
          ? `Recibes este email porque pediste la guía en nuestra web y aceptaste recibir consejos y novedades. <a href="${input.unsubscribeUrl}" target="_blank" style="color:${MUTED};text-decoration:underline">Darme de baja</a>.`
          : "Recibes este email porque pediste la guía en nuestra web. No te enviaremos nada más si no lo pides."
      }</div>
    </td></tr>

  </table>
</td></tr>
</table>
</body>
</html>`;
}

export function guideEmailText(input: GuideEmailInput) {
  return [
    `Hola, ${input.firstName}:`,
    "",
    `Gracias por descargar «${input.guideTitle}». Aquí la tienes (PDF de ${input.pages} páginas):`,
    input.downloadUrl,
    "",
    "Qué vas a encontrar:",
    ...ITEMS.map(([, heading, text]) => `- ${heading}: ${text}`),
    "",
    "Un consejo: en la página 8 tienes una hoja para apuntar cuántos minutos te quita cada tarea. Si quieres, hazle una foto y mándamela por WhatsApp; te digo por cuál empezaría yo y cuánto costaría, sin compromiso.",
    "",
    `WhatsApp: ${input.whatsappUrl}`,
    `Reservar una llamada: ${input.bookingUrl}`,
    "",
    "Un saludo,",
    "Javier Andrés",
    "Fundador de Yidox Studio · yidox-studio.cloud",
    "",
    `${input.legalHolder} · ${input.legalAddress}`,
    input.unsubscribeUrl
      ? `Recibes este email porque pediste la guía y aceptaste recibir novedades. Para darte de baja: ${input.unsubscribeUrl}`
      : "Recibes este email porque pediste la guía en nuestra web.",
  ].join("\n");
}
