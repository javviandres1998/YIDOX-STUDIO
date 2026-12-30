import Link from "next/link";
import { BlogCover } from "@/components/blog/BlogCover";
import { formatPostDate, readingMinutesFromWords } from "@/data/blog";
import type { PostSummary } from "@/lib/blog";

export function PostCard({ post }: { post: PostSummary }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-brand-surface transition-shadow hover:shadow-lg">
      <BlogCover title={post.title} tone={post.tone} className="rounded-b-none" />
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-heading text-lg font-medium leading-snug group-hover:text-brand-indigo-deep">{post.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-brand-muted">{post.description}</p>
        <p className="mt-auto pt-5 text-xs text-brand-muted">
          {formatPostDate(post.published_at)} · {readingMinutesFromWords(post.words)} min de lectura
        </p>
      </div>
    </Link>
  );
}
