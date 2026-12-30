import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { CtaButtons } from "@/components/CtaButtons";
import { Eyebrow } from "@/components/Eyebrow";
import { PostCard } from "@/components/blog/PostCard";
import { getPublishedPosts } from "@/lib/blog";
import { siteConfig } from "@/lib/site-config";

const title = "Blog: webs, CRM y automatización con IA para pymes";
const description =
  "Guías prácticas sobre páginas web, CRM a medida, automatizaciones con n8n e inteligencia artificial para pymes de Barcelona y alrededores. Con precios y casos reales.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${siteConfig.domain}/blog` },
  openGraph: {
    title,
    description,
    url: `${siteConfig.domain}/blog`,
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};

export default async function BlogPage() {
  await connection();
  const posts = await getPublishedPosts();

  return (
    <>
      <header className="bg-brand-surface px-6 pb-16 pt-36 sm:pt-40">
        <div className="mx-auto max-w-6xl">
          <nav
            aria-label="Ruta de navegación"
            className="text-sm text-brand-muted"
          >
            <Link href="/" className="hover:text-brand-ink">
              Inicio
            </Link>{" "}
            / <span className="text-brand-ink">Blog</span>
          </nav>
          <Eyebrow className="mt-10">Blog</Eyebrow>
          <h1 className="mt-4 max-w-3xl text-balance font-heading text-4xl font-medium leading-[1.1] tracking-tight sm:text-5xl">
            Webs, CRM y automatización con IA, explicados sin rodeos
          </h1>
          <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-brand-muted">
            Lo que cuesta, lo que se puede automatizar y cómo lo montamos en
            empresas reales de Barcelona y alrededores.
          </p>
        </div>
      </header>

      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl">
          {posts.length ? (
            <>
              <h2 className="sr-only">Artículos</h2>
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            </>
          ) : (
            <p className="text-brand-muted">
              Muy pronto, los primeros artículos.
            </p>
          )}
        </div>
      </section>

      <section className="bg-brand-ink px-6 py-16 text-center text-brand-paper sm:py-20">
        <h2 className="mx-auto max-w-2xl text-balance font-heading text-2xl font-medium sm:text-3xl">
          ¿Prefieres que te lo contemos para tu caso?
        </h2>
        <CtaButtons variant="dark" className="mt-8 justify-center" />
      </section>
    </>
  );
}
