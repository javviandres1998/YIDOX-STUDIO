import type { Metadata } from "next";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Aviso Legal",
  description: `Información legal de ${siteConfig.name}: identidad del titular, condiciones de uso del sitio web y propiedad intelectual.`,
  alternates: { canonical: `${siteConfig.domain}/aviso-legal` },
  robots: { index: true, follow: true },
};

export default function AvisoLegalPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 pb-24 pt-40">
      <h1 className="font-heading text-3xl font-medium">Aviso Legal</h1>
      <p className="mt-2 text-sm text-brand-muted">Última actualización: agosto de 2026</p>

      <div className="mt-10 flex flex-col gap-8 text-sm leading-relaxed text-brand-muted">
        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">1. Datos identificativos</h2>
          <p>
            En cumplimiento del artículo 10 de la Ley 34/2002, de 11 de julio, de Servicios de la
            Sociedad de la Información y de Comercio Electrónico (LSSI-CE), se informa de los
            siguientes datos del titular de este sitio web:
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-5">
            <li>Nombre comercial: {siteConfig.name}</li>
            <li>
              Razón social / NIF:{" "}
              <span className="font-medium text-brand-ink">
                pendiente de completar (placeholder)
              </span>
            </li>
            <li>
              Domicilio:{" "}
              <span className="font-medium text-brand-ink">
                {siteConfig.contact.city}, {siteConfig.contact.country} — dirección fiscal completa
                pendiente de completar (placeholder)
              </span>
            </li>
            <li>Email de contacto: {siteConfig.contact.email}</li>
            <li>Teléfono: {siteConfig.contact.phone}</li>
            <li>Sitio web: {siteConfig.domain}</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">2. Objeto</h2>
          <p>
            Este sitio web tiene como finalidad informar sobre los servicios de {siteConfig.name}{" "}
            como agencia de inteligencia artificial y automatización de procesos para pequeñas y
            medianas empresas, y facilitar el contacto de potenciales clientes con la empresa.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">
            3. Condiciones de uso
          </h2>
          <p>
            El acceso y uso de este sitio web atribuye la condición de usuario e implica la
            aceptación de las condiciones incluidas en este Aviso Legal. El usuario se compromete a
            hacer un uso adecuado de los contenidos del sitio y a no emplearlos para incurrir en
            actividades ilícitas, ilegales o contrarias a la buena fe y al orden público.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">
            4. Propiedad intelectual e industrial
          </h2>
          <p>
            El diseño del sitio web, su código fuente, logotipos, marcas y demás signos
            distintivos que aparecen en el mismo son propiedad de {siteConfig.name} o de sus
            legítimos licenciantes, y están protegidos por los correspondientes derechos de
            propiedad intelectual e industrial. Queda prohibida su reproducción, distribución o
            transformación sin autorización expresa.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">
            5. Alojamiento del sitio web
          </h2>
          <p>
            Este sitio web está alojado por Vercel Inc., proveedor de infraestructura en la nube
            para aplicaciones web.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">
            6. Legislación aplicable
          </h2>
          <p>
            Las presentes condiciones se rigen por la legislación española. Para la resolución de
            cualquier controversia que pudiera surgir en relación con este sitio web, las partes se
            someterán a los Juzgados y Tribunales que correspondan conforme a derecho.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-heading text-xl font-medium text-brand-ink">
            7. Más información
          </h2>
          <p>
            Para cualquier duda sobre este Aviso Legal, puedes escribirnos a{" "}
            <a href={`mailto:${siteConfig.contact.email}`} className="text-brand-ink underline hover:text-brand-indigo-deep">
              {siteConfig.contact.email}
            </a>
            . Consulta también nuestra{" "}
            <a href="/privacidad" className="text-brand-ink underline hover:text-brand-indigo-deep">
              Política de Privacidad
            </a>{" "}
            y nuestra{" "}
            <a href="/cookies" className="text-brand-ink underline hover:text-brand-indigo-deep">
              Política de Cookies
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
