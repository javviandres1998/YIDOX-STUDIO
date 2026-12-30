/**
 * Email con el informe de la calculadora. Mismo estilo que el de la guía:
 * tablas y estilos en línea para Gmail, Outlook y Apple Mail.
 */

import type { UiText } from "@/i18n/ui";
import { escapeHtml } from "@/lib/email-templates/guide-email";

export type CalculatorEmailTexts = UiText["emails"]["calculator"];

function fill(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));
}

export type CalculatorEmailInput = {
  texts: CalculatorEmailTexts;
  lang: string;
  firstName: string;
  /** Números ya formateados en el idioma de la persona. */
  hours: string;
  money: string;
  yearMoney: string;
  inputs: { messages: string; tasks: string; repetitive: string; cost: string };
  percent: number;
  recoverHours: string;
  recoverMoney: string;
  recommendTitle: string;
  recommendText: string;
  recommendPrice: string;
  payback: string;
  recommendUrl: string;
  recommendButton: string;
  unsubscribeUrl: string | null;
  siteUrl: string;
  whatsappUrl: string;
  whatsappLabel: string;
  bookingUrl: string;
  bookingLabel: string;
  signRole: string;
  tagline: string;
  unsubscribeLabel: string;
  legalHolder: string;
  legalAddress: string;
};

const INK = "#1c1c26";
const PAPER = "#f5f3ef";
const CORAL = "#ff6b4a";
const MUTED = "#57534e";
const FONT = "'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const HEAD = "'Outfit', 'Helvetica Neue', Helvetica, Arial, sans-serif";

function button(href: string, label: string, background: string, color: string, border = background) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr><td align="center" bgcolor="${background}" style="border-radius:999px;border:1.5px solid ${border}">
  <a href="${href}" target="_blank" style="display:block;padding:15px 24px;font-family:${FONT};font-size:15px;font-weight:700;color:${color};text-decoration:none;border-radius:999px">${label}</a>
</td></tr></table>`;
}

export function calculatorEmailSubject(input: { firstName: string; hours: string; texts: CalculatorEmailTexts }) {
  return fill(input.texts.subject, { name: input.firstName, hours: input.hours });
}

export function calculatorEmailHtml(input: CalculatorEmailInput) {
  const t = input.texts;
  const e = escapeHtml;
  const name = e(input.firstName);
  const inputRows = [input.inputs.messages, input.inputs.tasks, input.inputs.repetitive, input.inputs.cost]
    .map((line) => `<tr><td style="padding:0 0 8px;font-family:${FONT};font-size:14px;line-height:1.5;color:${MUTED}">· ${e(line)}</td></tr>`)
    .join("");

  return `<!DOCTYPE html>
<html lang="${e(input.lang)}" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>${e(t.eyebrow)}</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Outfit:wght@500;600&display=swap" rel="stylesheet">
<style>
  @media (max-width: 620px) {
    .container { width: 100% !important; }
    .px { padding-left: 24px !important; padding-right: 24px !important; }
    .big { font-size: 34px !important; }
  }
  a { color: ${INK}; }
</style>
</head>
<body style="margin:0;padding:0;background:${PAPER};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${PAPER}">${e(t.preheader)}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${PAPER}">
<tr><td align="center" style="padding:28px 12px 40px">
  <table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px">

    <tr><td bgcolor="${INK}" style="background:${INK};border-radius:20px 20px 0 0;padding:28px 40px 0" class="px">
      <img src="${input.siteUrl}/email/logo-yidox.png" width="150" height="45" alt="Yidox Studio" style="display:block;border:0;width:150px;height:auto">
    </td></tr>
    <tr><td bgcolor="${INK}" style="background:${INK};padding:32px 40px 40px" class="px">
      <div style="font-family:${HEAD};font-size:12px;letter-spacing:3px;text-transform:uppercase;color:${CORAL};font-weight:600">${e(t.eyebrow)}</div>
      <h1 style="margin:12px 0 0;font-family:${HEAD};font-size:26px;line-height:1.2;font-weight:500;color:#ffffff">${fill(e(t.heading), { name })}</h1>
      <div class="big" style="margin-top:22px;font-family:${HEAD};font-size:40px;line-height:1.1;font-weight:500;color:${CORAL}">${e(fill(t.lost, { hours: input.hours }))}</div>
      <p style="margin:8px 0 0;font-family:${FONT};font-size:16px;line-height:1.5;color:#d6d3cd">${e(fill(t.lostMoney, { money: input.money, yearMoney: input.yearMoney }))}</p>
    </td></tr>

    <tr><td bgcolor="#ffffff" style="background:#ffffff;padding:32px 40px 8px" class="px">
      <div style="font-family:${HEAD};font-size:18px;font-weight:500;color:${INK};margin-bottom:12px">${e(t.inputsTitle)}</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${inputRows}</table>
    </td></tr>

    <tr><td bgcolor="#ffffff" style="background:#ffffff;padding:16px 40px 8px" class="px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#e7f8f5" style="background:#e7f8f5;border-radius:16px">
        <tr><td style="padding:20px 24px;font-family:${FONT}">
          <div style="font-family:${HEAD};font-size:16px;font-weight:600;color:${INK}">${e(fill(t.recoverTitle, { percent: input.percent }))}</div>
          <p style="margin:6px 0 0;font-size:15px;line-height:1.6;color:${INK}">${e(fill(t.recoverText, { hours: input.recoverHours, money: input.recoverMoney }))}</p>
        </td></tr>
      </table>
    </td></tr>

    <tr><td bgcolor="#ffffff" style="background:#ffffff;padding:24px 40px 8px" class="px">
      <div style="font-family:${HEAD};font-size:12px;letter-spacing:2.5px;text-transform:uppercase;color:#4f46e5;font-weight:600">${e(t.recommendTitle)}</div>
      <div style="margin-top:8px;font-family:${HEAD};font-size:20px;font-weight:500;color:${INK}">${e(input.recommendTitle)}</div>
      <p style="margin:6px 0 0;font-family:${FONT};font-size:15px;line-height:1.6;color:${MUTED}">${e(input.recommendText)}</p>
      <p style="margin:10px 0 0;font-family:${FONT};font-size:15px;line-height:1.6;color:${INK}"><b>${e(input.recommendPrice)}</b></p>
      <p style="margin:6px 0 0;font-family:${FONT};font-size:14px;line-height:1.6;color:${MUTED}">${e(input.payback)}</p>
      <div style="height:16px;line-height:16px;font-size:16px">&nbsp;</div>
      ${button(input.recommendUrl, e(input.recommendButton), "#ffffff", INK, "#d6d3cd")}
    </td></tr>

    <tr><td bgcolor="#ffffff" style="background:#ffffff;padding:24px 40px 8px" class="px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eef0fb" style="background:#eef0fb;border-radius:16px">
        <tr><td style="padding:22px 24px;font-family:${FONT}">
          <div style="font-family:${HEAD};font-size:12px;letter-spacing:2.5px;text-transform:uppercase;color:#4f46e5;font-weight:600">${e(t.tipTitle)}</div>
          <p style="margin:10px 0 0;font-size:15px;line-height:1.65;color:${INK}">${e(t.tip)}</p>
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:16px"><tr>
            <td valign="middle" style="padding-right:12px"><img src="${input.siteUrl}/email/y.png" width="36" height="36" alt="" style="display:block;border:0;width:36px;height:36px"></td>
            <td valign="middle" style="font-family:${FONT};font-size:14px;line-height:1.4;color:${INK}"><b>Javier Andrés</b><br><span style="color:${MUTED}">${e(input.signRole)}</span></td>
          </tr></table>
        </td></tr>
      </table>
    </td></tr>

    <tr><td bgcolor="#ffffff" style="background:#ffffff;padding:24px 40px 36px;border-radius:0 0 20px 20px" class="px">
      ${button(input.whatsappUrl, e(input.whatsappLabel), "#25D366", "#ffffff")}
      <div style="height:12px;line-height:12px;font-size:12px">&nbsp;</div>
      ${button(input.bookingUrl, e(input.bookingLabel), "#ffffff", INK, "#d6d3cd")}
      <p style="margin:18px 0 0;font-family:${FONT};font-size:12px;line-height:1.55;color:#8a857e">${e(t.disclaimer)}</p>
    </td></tr>

    <tr><td style="padding:28px 40px 0;font-family:${FONT};font-size:12px;line-height:1.6;color:#8a857e" class="px" align="center">
      <div style="font-family:${HEAD};font-size:13px;color:${INK};font-weight:500">${e(input.tagline)}</div>
      <div style="margin-top:8px"><a href="${input.siteUrl}" target="_blank" style="color:${MUTED};text-decoration:underline">yidox-studio.cloud</a></div>
      <div style="margin-top:14px">${e(input.legalHolder)} · ${e(input.legalAddress)}</div>
      <div style="margin-top:8px">${
        input.unsubscribeUrl
          ? fill(e(t.footerMarketing), {
              link: `<a href="${input.unsubscribeUrl}" target="_blank" style="color:${MUTED};text-decoration:underline">${e(input.unsubscribeLabel)}</a>`,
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

export function calculatorEmailText(input: CalculatorEmailInput) {
  const t = input.texts;
  return [
    fill(t.heading, { name: input.firstName }),
    "",
    fill(t.lost, { hours: input.hours }),
    fill(t.lostMoney, { money: input.money, yearMoney: input.yearMoney }),
    "",
    `${t.inputsTitle}:`,
    `- ${input.inputs.messages}`,
    `- ${input.inputs.tasks}`,
    `- ${input.inputs.repetitive}`,
    `- ${input.inputs.cost}`,
    "",
    fill(t.recoverTitle, { percent: input.percent }),
    fill(t.recoverText, { hours: input.recoverHours, money: input.recoverMoney }),
    "",
    `${t.recommendTitle}: ${input.recommendTitle}`,
    input.recommendText,
    input.recommendPrice,
    input.payback,
    input.recommendUrl,
    "",
    t.tip,
    `WhatsApp: ${input.whatsappUrl}`,
    `${input.bookingLabel}: ${input.bookingUrl}`,
    "",
    "Javier Andrés",
    `${input.signRole} · yidox-studio.cloud`,
    "",
    t.disclaimer,
    `${input.legalHolder} · ${input.legalAddress}`,
    input.unsubscribeUrl ? fill(t.textMarketing, { url: input.unsubscribeUrl }) : t.textNoMarketing,
  ].join("\n");
}
