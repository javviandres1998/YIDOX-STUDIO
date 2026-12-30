/**
 * Email con la guía gratuita. HTML con tablas y estilos en línea para que se vea
 * bien en Gmail, Outlook y Apple Mail. Sin imports del proyecto para poder
 * previsualizarlo suelto.
 */

import type { UiText } from "@/i18n/ui";

export type GuideEmailTexts = UiText["emails"]["guide"];

/** Rellena "{nombre}" (copia local de fmt para no depender del resto del proyecto). */
function fill(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));
}

export type GuideEmailInput = {
  /** Textos del email en el idioma de quien lo pide. */
  texts: GuideEmailTexts;
  lang: string;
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

export function guideEmailSubject(firstName: string, texts: GuideEmailTexts) {
  return fill(texts.subject, { name: firstName });
}

function button(href: string, label: string, background: string, color: string, border = background) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr><td align="center" bgcolor="${background}" style="border-radius:999px;border:1.5px solid ${border}">
  <a href="${href}" target="_blank" style="display:block;padding:15px 24px;font-family:${FONT};font-size:15px;font-weight:700;color:${color};text-decoration:none;border-radius:999px">${label}</a>
</td></tr></table>`;
}

const ITEM_COLORS = ["#ff6b4a", "#14b8a6", "#6366f1"];

export function guideEmailHtml(input: GuideEmailInput) {
  const t = input.texts;
  const e = (value: string) => escapeHtml(value);
  const name = escapeHtml(input.firstName);
  const title = escapeHtml(input.guideTitle);
  const img = (path: string) => `${input.siteUrl}${path}`;
  const items = t.items.map(
    ({ title: heading, text }, index) => `<tr>
      <td valign="top" width="44" style="padding:0 0 18px">
        <div style="width:30px;height:30px;line-height:30px;border-radius:99px;background:${ITEM_COLORS[index % ITEM_COLORS.length]};color:#ffffff;font-family:${HEAD};font-size:13px;font-weight:700;text-align:center">${index + 1}</div>
      </td>
      <td valign="top" style="padding:3px 0 18px;font-family:${FONT}">
        <div style="font-size:15px;font-weight:700;color:${INK}">${e(heading)}</div>
        <div style="font-size:14px;line-height:1.55;color:${MUTED};margin-top:3px">${e(text)}</div>
      </td>
    </tr>`
  ).join("");

  return `<!DOCTYPE html>
<html lang="${e(input.lang)}" xmlns="http://www.w3.org/1999/xhtml">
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
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${PAPER}">${e(t.preheader)}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${PAPER}">
<tr><td align="center" style="padding:28px 12px 40px">
  <table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px">

    <!-- Cabecera y portada -->
    <tr><td bgcolor="${INK}" style="background:${INK};border-radius:20px 20px 0 0;padding:28px 40px 0" class="px">
      <img src="${img("/email/logo-yidox.png")}" width="150" height="45" alt="Yidox Studio" style="display:block;border:0;width:150px;height:auto">
    </td></tr>
    <tr><td bgcolor="${INK}" style="background:${INK};padding:36px 40px 40px" class="px">
      <div style="font-family:${HEAD};font-size:12px;letter-spacing:3px;text-transform:uppercase;color:${CORAL};font-weight:600">${e(t.eyebrow)}</div>
      <h1 class="h1" style="margin:12px 0 0;font-family:${HEAD};font-size:32px;line-height:1.15;font-weight:500;color:#ffffff">${fill(e(t.heading), { name })}</h1>
      <p style="margin:14px 0 0;font-family:${FONT};font-size:16px;line-height:1.6;color:#d6d3cd">${fill(e(t.intro), { title: `<b style="color:#ffffff">${title}</b>`, pages: input.pages })}</p>${
        t.languageNote ? `<p style="margin:10px 0 0;font-family:${FONT};font-size:14px;line-height:1.55;color:#b8b3ab">${e(t.languageNote)}</p>` : ""
      }
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px">
        <tr><td align="center">
          <a href="${input.downloadUrl}" target="_blank"><img src="${img("/email/guia-portada.png")}" width="190" alt="${e(t.coverAlt)}" style="display:block;border:0;width:190px;height:auto;border-radius:10px;box-shadow:0 12px 30px rgba(0,0,0,.35)"></a>
        </td></tr>
        <tr><td align="center" style="padding-top:28px">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="300" style="width:300px;max-width:100%"><tr><td>${button(input.downloadUrl, e(t.download), CORAL, INK)}</td></tr></table>
        </td></tr>
      </table>
    </td></tr>

    <!-- Qué incluye -->
    <tr><td bgcolor="#ffffff" style="background:#ffffff;padding:36px 40px 18px" class="px">
      <div style="font-family:${HEAD};font-size:20px;font-weight:500;color:${INK};margin-bottom:20px">${e(t.insideTitle)}</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${items}</table>
    </td></tr>

    <!-- Consejo personal -->
    <tr><td bgcolor="#ffffff" style="background:#ffffff;padding:0 40px 36px" class="px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eef0fb" style="background:#eef0fb;border-radius:16px">
        <tr><td style="padding:24px 26px;font-family:${FONT}">
          <div style="font-family:${HEAD};font-size:12px;letter-spacing:2.5px;text-transform:uppercase;color:#4f46e5;font-weight:600">${e(t.tipTitle)}</div>
          <p style="margin:10px 0 0;font-size:15px;line-height:1.65;color:${INK}">${e(t.tip1)}</p>
          <p style="margin:12px 0 0;font-size:15px;line-height:1.65;color:${INK}">${e(t.tip2)}</p>
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px"><tr>
            <td valign="middle" style="padding-right:12px"><img src="${img("/email/y.png")}" width="36" height="36" alt="" style="display:block;border:0;width:36px;height:36px"></td>
            <td valign="middle" style="font-family:${FONT};font-size:14px;line-height:1.4;color:${INK}"><b>Javier Andrés</b><br><span style="color:${MUTED}">${e(t.signRole)}</span></td>
          </tr></table>
        </td></tr>
      </table>
    </td></tr>

    <!-- Botones de contacto -->
    <tr><td bgcolor="#ffffff" style="background:#ffffff;padding:0 40px 40px;border-radius:0 0 20px 20px" class="px">
      ${button(input.whatsappUrl, e(t.whatsapp), "#25D366", "#ffffff")}
      <div style="height:12px;line-height:12px;font-size:12px">&nbsp;</div>
      ${button(input.bookingUrl, e(t.booking), "#ffffff", INK, "#d6d3cd")}
    </td></tr>

    <!-- Pie -->
    <tr><td style="padding:28px 40px 0;font-family:${FONT};font-size:12px;line-height:1.6;color:#8a857e" class="px" align="center">
      <div style="font-family:${HEAD};font-size:13px;color:${INK};font-weight:500">${e(t.tagline)}</div>
      <div style="margin-top:8px">
        <a href="${input.siteUrl}" target="_blank" style="color:${MUTED};text-decoration:underline">yidox-studio.cloud</a>
        &nbsp;·&nbsp; <a href="${input.linkedinUrl}" target="_blank" style="color:${MUTED};text-decoration:underline">LinkedIn</a>
        &nbsp;·&nbsp; <a href="${input.instagramUrl}" target="_blank" style="color:${MUTED};text-decoration:underline">Instagram</a>
      </div>
      <div style="margin-top:14px">${escapeHtml(input.legalHolder)} · ${escapeHtml(input.legalAddress)}</div>
      <div style="margin-top:8px">${
        input.unsubscribeUrl
          ? fill(e(t.footerMarketing), {
              link: `<a href="${input.unsubscribeUrl}" target="_blank" style="color:${MUTED};text-decoration:underline">${e(t.unsubscribe)}</a>`,
            })
          : e(t.footerNoMarketing)
      }</div>
    </td></tr>

  </table>
</td></tr>
</table>
</body>
</html>`;
}

export function guideEmailText(input: GuideEmailInput) {
  const t = input.texts;
  return [
    fill(t.textHello, { name: input.firstName }),
    "",
    fill(t.textIntro, { title: input.guideTitle, pages: input.pages }),
    input.downloadUrl,
    ...(t.languageNote ? ["", t.languageNote] : []),
    "",
    `${t.insideTitle}:`,
    ...t.items.map((item) => `- ${item.title}: ${item.text}`),
    "",
    t.textTip,
    "",
    `WhatsApp: ${input.whatsappUrl}`,
    `${t.booking}: ${input.bookingUrl}`,
    "",
    t.textBye,
    "Javier Andrés",
    `${t.signRole} · yidox-studio.cloud`,
    "",
    `${input.legalHolder} · ${input.legalAddress}`,
    input.unsubscribeUrl ? fill(t.textMarketing, { url: input.unsubscribeUrl }) : t.textNoMarketing,
  ].join("\n");
}
