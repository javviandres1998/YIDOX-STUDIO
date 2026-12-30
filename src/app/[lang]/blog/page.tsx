import type { Metadata } from "next";
import Link from "next/link";
import { CtaButtons } from "@/components/CtaButtons";
import { Eyebrow } from "@/components/Eyebrow";
import { PostCard } from "@/components/blog/PostCard";
import { getPublishedPosts } from "@/lib/blog";
import { localePath, toLocale } from "@/i18n/config";
import { getContent } from "@/i18n/content";
import { pageMetadata } from "@/i18n/seo";

type Props = PageProps<"/[lang]/blog">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = toLocale((await params).lang);
  const { ui } = await getContent(lang);
  return pageMetadata({ lang, path: "/blog", title: ui.blog.title, description: ui.blog.description });
}

export default async function BlogPage({ params }: Props) {
  const lang = toLocale((await params).lang);
  const [t, posts] = await Promise.all([getContent(lang), getPublishedPosts(50, lang)]);
  const b = t.ui.blog;
  const c = t.ui.common;

  return (
    <>
      <header className="bg-brand-surface px-6 pb-16 pt-36 sm:pt-40">
        <div className="mx-auto max-w-6xl">
          <nav
            aria-label={c.breadcrumb}
            className="text-sm text-brand-muted"
          >
            <Link href={localePath(lang, "/")} className="hover:text-brand-ink">
              {c.home}
            </Link>{" "}
            / <span className="text-brand-ink">{t.ui.nav.blog}</span>
          </nav>
          <Eyebrow className="mt-10">{t.ui.nav.blog}</Eyebrow>
          <h1 className="mt-4 max-w-3xl text-balance font-heading text-4xl font-medium leading-[1.1] tracking-tight sm:text-5xl">
            {b.h1}
          </h1>
          <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-brand-muted">
            {b.lead}
          </p>
        </div>
      </header>

      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl">
          {posts.length ? (
            <>
              <h2 className="sr-only">{b.articles}</h2>
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} lang={lang} t={b} />
                ))}
              </div>
            </>
          ) : (
            <p className="text-brand-muted">
              {b.empty}
            </p>
          )}
        </div>
      </section>

      <section className="bg-brand-ink px-6 py-16 text-center text-brand-paper sm:py-20">
        <h2 className="mx-auto max-w-2xl text-balance font-heading text-2xl font-medium sm:text-3xl">
          {b.bottomCta}
        </h2>
        <CtaButtons lang={lang} labels={{ talkToUs: c.talkToUs, requestAutomation: c.requestAutomation }} variant="dark" className="mt-8 justify-center" />
      </section>
    </>
  );
}
