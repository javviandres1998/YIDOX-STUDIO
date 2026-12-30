import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Darse de baja", robots: { index: false, follow: false } };

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ t?: string; hecho?: string; error?: string }> }) {
  const { t, hecho, error } = await searchParams;
  return (
    <section className="px-6 pb-24 pt-36 sm:pt-44">
      <div className="mx-auto max-w-lg rounded-3xl border border-black/10 bg-brand-surface p-8 text-center sm:p-10">
        {hecho ? (
          <>
            <h1 className="font-heading text-3xl font-medium">Te has dado de baja</h1>
            <p className="mt-4 text-pretty leading-relaxed text-brand-muted">No te enviaremos más consejos ni novedades. Siento las molestias.</p>
          </>
        ) : error || !t ? (
          <>
            <h1 className="font-heading text-3xl font-medium">Enlace no válido</h1>
            <p className="mt-4 text-pretty leading-relaxed text-brand-muted">
              No hemos encontrado tu suscripción. Si quieres darte de baja, escríbenos a yidox.studio@gmail.com y lo hacemos a mano.
            </p>
          </>
        ) : (
          <>
            <h1 className="font-heading text-3xl font-medium">¿Darte de baja?</h1>
            <p className="mt-4 text-pretty leading-relaxed text-brand-muted">Dejarás de recibir consejos y novedades de Yidox Studio por email.</p>
            <form method="post" action="/api/guia/baja" className="mt-8">
              <input type="hidden" name="t" value={t} />
              <button className="rounded-full bg-brand-ink px-8 py-3.5 text-sm font-semibold text-brand-paper transition-colors hover:bg-brand-indigo-deep">
                Sí, darme de baja
              </button>
            </form>
          </>
        )}
        <Link href="/" className="mt-8 inline-block text-sm font-medium underline decoration-brand-coral decoration-2 underline-offset-4">
          Volver a la web
        </Link>
      </div>
    </section>
  );
}
