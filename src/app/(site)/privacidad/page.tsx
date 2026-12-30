import type { Metadata } from "next";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Política de Privacidad",
  description: `Cómo ${siteConfig.name} recoge, trata y protege los datos personales de los usuarios de este sitio web, conforme al RGPD y la LOPDGDD.`,
  alternates: { canonical: `${siteConfig.domain}/privacidad` },
  robots: { index: true, follow: true },
};

export default function PrivacidadPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 pb-24 pt-40">
      <h1 className="font-heading text-3xl font-medium">Política de Privacidad</h1>
      <p className="mt-2 text-sm text-brand-muted">Última actualización: diciembre de 2026</p>

      <div className="mt-10 flex flex-col gap-8 text-sm leading-relaxed text-brand-muted">
        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">
            1. Responsable del tratamiento
          </h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Titular: {siteConfig.legal.holder} ({siteConfig.name})
            </li>
            <li>NIF: {siteConfig.legal.nif}</li>
            <li>Email de contacto: {siteConfig.contact.email}</li>
            <li>Domicilio: {siteConfig.legal.address}</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">
            2. Datos que recogemos
          </h2>
          <p>A través del formulario de contacto de este sitio web recogemos:</p>
          <ul className="mt-3 list-disc space-y-1 pl-5">
            <li>Nombre</li>
            <li>Dirección de email</li>
            <li>Empresa (opcional)</li>
            <li>El contenido del mensaje que nos envías</li>
          </ul>
          <p className="mt-3">
            Si haces el test «¿Qué necesito?» y nos pides una propuesta, guardamos además tus
            respuestas al test y, si nos lo das, tu teléfono. Si pides nuestra guía gratuita,
            guardamos tu nombre, tu email, tu empresa (opcional), si has abierto el enlace de
            descarga y si has aceptado recibir consejos y novedades, con la fecha en que lo aceptaste.
          </p>
          <p className="mt-3">
            No utilizamos cookies de analítica, publicidad ni seguimiento (ver nuestra{" "}
            <a href="/cookies" className="text-brand-ink underline hover:text-brand-indigo-deep">
              Política de Cookies
            </a>
            ). Por motivos de seguridad, registramos de forma temporal la dirección IP de origen de
            las solicitudes al formulario de contacto, únicamente para prevenir abuso y spam
            (limitación de frecuencia de envíos).
          </p>
          <p className="mt-3">
            Para saber cuántas personas visitan la web contamos las páginas vistas sin cookies y sin
            guardar tu dirección IP: solo registramos la página, la web desde la que llegas, el tipo
            de dispositivo y la ciudad aproximada, junto a un identificador anónimo que cambia cada
            día y que no permite identificarte ni seguirte. Estos datos se borran pasado un año.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">
            3. Finalidad del tratamiento
          </h2>
          <p>Tratamos tus datos para:</p>
          <ul className="mt-3 list-disc space-y-1 pl-5">
            <li>Responder a las consultas que nos envíes a través del formulario de contacto o del test.</li>
            <li>Enviarte por email la guía gratuita que nos pidas.</li>
            <li>
              Solo si lo has aceptado marcando la casilla correspondiente, enviarte consejos y
              novedades por email. Cada email incluye un enlace para darte de baja.
            </li>
            <li>Gestionar la relación comercial que, en su caso, se derive de tu consulta.</li>
            <li>Prevenir usos fraudulentos o abusivos del formulario de contacto.</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">
            4. Base legal
          </h2>
          <p>
            La base legal para el tratamiento de tus datos es tu consentimiento, otorgado al
            rellenar y enviar voluntariamente el formulario de contacto, así como nuestro interés
            legítimo en responder a las consultas recibidas. El envío de consejos y novedades se
            basa únicamente en tu consentimiento expreso (la casilla, que nunca está marcada por
            defecto), que puedes retirar en cualquier momento con el enlace de baja de cada email o
            escribiéndonos.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">
            5. Destinatarios y encargados del tratamiento
          </h2>
          <p>Tus datos pueden ser tratados por los siguientes proveedores, como encargados del tratamiento:</p>
          <ul className="mt-3 list-disc space-y-1 pl-5">
            <li>
              <span className="font-medium text-brand-ink">Resend</span> (Resend Inc., EE. UU.) —
              para el envío de los emails de la web (avisos del formulario y del test, y la guía
              gratuita). Al
              tratarse de una transferencia internacional de datos, se realiza con las garantías
              adecuadas previstas en el RGPD.
            </li>
            <li>
              <span className="font-medium text-brand-ink">Cloudflare, Inc.</span> — como proveedor de
              alojamiento (hosting) de este sitio web y de la base de datos donde se guardan las
              solicitudes, con las garantías adecuadas previstas en el RGPD.
            </li>
          </ul>
          <p className="mt-3">No cedemos tus datos a terceros con fines comerciales o publicitarios.</p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">
            6. Plazo de conservación
          </h2>
          <p>
            Conservamos tus datos únicamente durante el tiempo necesario para atender tu consulta
            o, en su caso, mientras se mantenga la relación comercial, y posteriormente durante los
            plazos legalmente exigibles. Puedes solicitar su supresión en cualquier momento (ver
            sección 7).
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">7. Tus derechos</h2>
          <p>
            Puedes ejercer en cualquier momento tus derechos de acceso, rectificación, supresión,
            oposición, limitación del tratamiento y portabilidad de tus datos, escribiendo a{" "}
            <a href={`mailto:${siteConfig.contact.email}`} className="text-brand-ink underline hover:text-brand-indigo-deep">
              {siteConfig.contact.email}
            </a>
            . También tienes derecho a presentar una reclamación ante la Agencia Española de
            Protección de Datos (
            <a
              href="https://www.aepd.es"
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-ink underline hover:text-brand-indigo-deep"
            >
              www.aepd.es
            </a>
            ) si consideras que el tratamiento de tus datos no se ajusta a la normativa vigente.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">
            8. Seguridad
          </h2>
          <p>
            Este sitio web se sirve exclusivamente mediante HTTPS y aplica cabeceras de seguridad
            HTTP estándar (HSTS, Content-Security-Policy, entre otras) para proteger la
            confidencialidad e integridad de la información transmitida.
          </p>
        </section>
      </div>
    </div>
  );
}
