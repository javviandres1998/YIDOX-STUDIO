import type { Metadata } from "next";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Política de Cookies",
  description: `Qué cookies utiliza el sitio web de ${siteConfig.name} y cómo puedes gestionarlas.`,
  alternates: { canonical: `${siteConfig.domain}/cookies` },
  robots: { index: true, follow: true },
};

export default function CookiesPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 pb-24 pt-40">
      <h1 className="font-heading text-3xl font-medium">Política de Cookies</h1>
      <p className="mt-2 text-sm text-brand-muted">Última actualización: agosto de 2026</p>

      <div className="mt-10 flex flex-col gap-8 text-sm leading-relaxed text-brand-muted">
        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">
            1. ¿Qué son las cookies?
          </h2>
          <p>
            Las cookies son pequeños archivos de texto que un sitio web puede guardar en tu
            navegador para recordar información sobre tu visita, como tus preferencias o tu
            actividad de navegación.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">
            2. Cookies que utiliza este sitio web
          </h2>
          <p>
            <span className="font-medium text-brand-ink">
              {siteConfig.domain.replace("https://", "")} no utiliza cookies de analítica, de
              publicidad ni de seguimiento de ningún tipo.
            </span>{" "}
            No instalamos Google Analytics ni compartimos datos de navegación con redes
            publicitarias. Contamos las visitas con un sistema propio que no usa cookies ni guarda
            nada en tu dispositivo (más detalles en la Política de Privacidad).
          </p>
          <p className="mt-3">
            El único dato técnico que procesamos al margen de las cookies es la dirección IP de las
            solicitudes al formulario de contacto, usada de forma temporal para evitar abusos
            (spam), tal como se explica en nuestra{" "}
            <a href="/privacidad" className="text-brand-ink underline hover:text-brand-indigo-deep">
              Política de Privacidad
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">
            3. Si esto cambia en el futuro
          </h2>
          <p>
            Si en el futuro incorporamos herramientas de analítica, medición o publicidad que
            requieran el uso de cookies no esenciales, actualizaremos esta política e
            implementaremos un aviso de consentimiento de cookies antes de activarlas, conforme a
            la normativa española y europea vigente.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">
            4. Cómo gestionar las cookies en tu navegador
          </h2>
          <p>
            Aunque este sitio no instala cookies no esenciales, puedes configurar tu navegador para
            bloquear o eliminar cualquier cookie en cualquier momento desde su configuración de
            privacidad (Chrome, Firefox, Safari, Edge, etc.).
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">5. Contacto</h2>
          <p>
            Si tienes cualquier duda sobre esta Política de Cookies, escríbenos a{" "}
            <a href={`mailto:${siteConfig.contact.email}`} className="text-brand-ink underline hover:text-brand-indigo-deep">
              {siteConfig.contact.email}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
