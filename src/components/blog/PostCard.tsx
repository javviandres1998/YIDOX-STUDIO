import Link from "next/link";
import { BlogCover } from "@/components/blog/BlogCover";
import { formatPostDate, readingMinutesFromWords } from "@/data/blog";
import type { PostSummary } from "@/lib/blog";
import { INTL_LOCALE, fmt, localePath, type Locale } from "@/i18n/config";
import type { UiText } from "@/i18n/ui";

export function PostCard({ post, lang, t }: { post: PostSummary; lang: Locale; t: UiText["blog"] }) {
  return (
    <Link href={localePath(lang, `/blog/${post.slug}`)} className="group flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-brand-surface transition-shadow hover:shadow-lg">
      <BlogCover title={post.title} tone={post.tone} className="rounded-b-none" />
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-heading text-lg font-medium leading-snug group-hover:text-brand-indigo-deep" lang={post.lang ?? lang}>
          {post.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-brand-muted" lang={post.lang ?? lang}>
          {post.description}
        </p>
        <p className="mt-auto flex flex-wrap items-center gap-2 pt-5 text-xs text-brand-muted">
          <span>
            {formatPostDate(post.published_at, INTL_LOCALE[lang])} · {fmt(t.readingTime, { minutes: readingMinutesFromWords(post.words) })}
          </span>
          {post.lang && post.lang !== lang && (
            <span className="rounded-full border border-black/15 px-2 py-0.5 font-medium text-brand-ink">{t.onlySpanishBadge}</span>
          )}
        </p>
      </div>
    </Link>
  );
}
