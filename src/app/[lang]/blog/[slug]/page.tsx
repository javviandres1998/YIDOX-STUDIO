import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaButtons } from "@/components/CtaButtons";
import { Eyebrow } from "@/components/Eyebrow";
import { JsonLd } from "@/components/JsonLd";
import { Markdown, headingsOf } from "@/components/Markdown";
import { BlogCover } from "@/components/blog/BlogCover";
import { PostCard } from "@/components/blog/PostCard";
import { BLOG_AUTHOR, formatPostDate, readingMinutes } from "@/data/blog";
import { getPublishedPost, getPublishedPosts } from "@/lib/blog";
import { siteConfig } from "@/lib/site-config";
import { INTL_LOCALE, fmt, isLocale, localePath, toLocale, type Locale } from "@/i18n/config";
import { getContent } from "@/i18n/content";
import { absoluteUrl, pageMetadata } from "@/i18n/seo";

type Props = PageProps<"/[lang]/blog/[slug]">;

function isoDate(value: string | null) {
  if (!value) return undefined;
  return new Date(value.includes("T") ? value : `${value.replace(" ", "T")}Z`).toISOString();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: rawLang, slug } = await params;
  const lang = toLocale(rawLang);
  const post = await getPublishedPost(slug, lang);
  if (!post) return {};
  const path = `/blog/${post.slug}`;
  const url = absoluteUrl(lang, path);
  const languages = post.languages.filter(isLocale) as Locale[];
  const base = pageMetadata({ lang, path, title: post.title, description: post.description, type: "article", langs: languages });
  return {
    ...base,
    keywords: post.keyword ? [post.keyword] : undefined,
    // Sin traducción, la versión en otro idioma muestra el texto en español: la buena para Google es la española.
    alternates: post.lang === lang ? base.alternates : { canonical: absoluteUrl("es", path), languages: base.alternates?.languages },
    authors: [{ name: BLOG_AUTHOR.name }],
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: isoDate(post.published_at),
      modifiedTime: isoDate(post.updated_at),
      authors: [BLOG_AUTHOR.name],
      images: [{ url: `${url}/portada`, width: 1200, height: 630, alt: post.title }],
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description, images: [`${url}/portada`] },
    robots: { index: true, follow: true },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { lang: rawLang, slug } = await params;
  const lang = toLocale(rawLang);
  const [t, post] = await Promise.all([getContent(lang), getPublishedPost(slug, lang)]);
  if (!post) notFound();
  const b = t.ui.blog;
  const c = t.ui.common;
  const href = (path: string) => localePath(lang, path);

  const url = absoluteUrl(lang, `/blog/${post.slug}`);
  const toc = headingsOf(post.body);
  const related = (await getPublishedPosts(4, lang)).filter((item) => item.slug !== post.slug).slice(0, 2);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        url,
        mainEntityOfPage: url,
        image: `${url}/portada`,
        datePublished: isoDate(post.published_at),
        dateModified: isoDate(post.updated_at),
        inLanguage: INTL_LOCALE[toLocale(post.lang)],
        keywords: post.keyword ?? undefined,
        author: { "@type": "Person", name: BLOG_AUTHOR.name, jobTitle: b.authorRole, url: siteConfig.domain },
        publisher: { "@type": "Organization", name: siteConfig.name, url: siteConfig.domain },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: c.home, item: absoluteUrl(lang, "/") },
          { "@type": "ListItem", position: 2, name: t.ui.nav.blog, item: absoluteUrl(lang, "/blog") },
          { "@type": "ListItem", position: 3, name: post.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <article>
        <header className="bg-brand-surface px-6 pb-12 pt-36 sm:pt-40">
          <div className="mx-auto max-w-3xl">
            <nav aria-label={c.breadcrumb} className="text-sm text-brand-muted">
              <Link href={href("/")} className="hover:text-brand-ink">{c.home}</Link> /{" "}
              <Link href={href("/blog")} className="hover:text-brand-ink">{t.ui.nav.blog}</Link>
            </nav>
            {post.lang !== lang && (
              <p className="mt-8 inline-flex rounded-full border border-black/15 bg-brand-paper px-4 py-1.5 text-sm text-brand-ink">{b.onlySpanish}</p>
            )}
            <Eyebrow className="mt-10">
              {t.ui.nav.blog} · {fmt(b.readingTime, { minutes: readingMinutes(post.body) })}
            </Eyebrow>
            <h1 className="mt-4 text-balance font-heading text-3xl font-medium leading-[1.15] tracking-tight sm:text-[2.6rem]">{post.title}</h1>
            <p className="mt-5 text-pretty text-lg leading-relaxed text-brand-muted">{post.description}</p>
            <div className="mt-8 flex items-center gap-3">
              <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-brand-ink font-heading text-sm font-medium text-brand-paper">JA</span>
              <div className="text-sm leading-tight">
                <p className="font-medium">{BLOG_AUTHOR.name}</p>
                <p className="mt-1 text-brand-muted">
                  {b.authorRole} · <time dateTime={isoDate(post.published_at)}>{formatPostDate(post.published_at, INTL_LOCALE[lang])}</time>
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="px-6">
          <div className="mx-auto max-w-5xl">
            <BlogCover title={post.title} tone={post.tone} size="hero" className="-mt-2" />
          </div>
        </div>

        <div className="px-6 py-14 sm:py-16">
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-12 lg:grid-cols-[1fr_15rem] [&>*]:min-w-0">
            <div className="max-w-3xl">
              <div lang={post.lang}>
                <Markdown source={post.body} />
              </div>

              <aside className="mt-14 rounded-2xl bg-brand-ink p-6 text-brand-paper sm:p-8">
                <h2 className="font-heading text-xl font-medium sm:text-2xl">{b.asideTitle}</h2>
                <p className="mt-3 text-sm leading-relaxed text-brand-paper/75">{b.asideText}</p>
                <CtaButtons lang={lang} labels={{ talkToUs: c.talkToUs, requestAutomation: c.requestAutomation }} variant="dark" align="start" className="mt-6" />
              </aside>

              <div className="mt-10 flex gap-4 rounded-2xl border border-black/10 bg-brand-surface p-6">
                <span className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-brand-ink font-heading text-sm font-medium text-brand-paper">JA</span>
                <div>
                  <p className="font-medium">{BLOG_AUTHOR.name}</p>
                  <p className="text-sm text-brand-muted">{b.authorRole}</p>
                  <p className="mt-2 text-sm leading-relaxed text-brand-muted">{b.authorBio}</p>
                </div>
              </div>
            </div>

            {toc.length > 1 && (
              <nav aria-label={b.toc} className="hidden lg:block">
                <div className="sticky top-28">
                  <p className="font-heading text-xs font-medium uppercase tracking-[0.25em] text-brand-muted">{b.toc}</p>
                  <ol className="mt-4 space-y-3 border-l border-black/10 text-sm">
                    {toc.map((item) => (
                      <li key={item.id}>
                        <a href={`#${item.id}`} className="-ml-px block border-l border-transparent pl-4 leading-snug text-brand-muted hover:border-brand-coral hover:text-brand-ink">
                          {item.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              </nav>
            )}
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="bg-brand-mist px-6 py-16 sm:py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="font-heading text-2xl font-medium">{b.keepReading}</h2>
            <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2">
              {related.map((item) => (
                <PostCard key={item.id} post={item} lang={lang} t={b} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
