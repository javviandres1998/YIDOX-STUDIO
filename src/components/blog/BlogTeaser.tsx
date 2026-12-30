import Link from "next/link";
import { Eyebrow } from "@/components/Eyebrow";
import { PostCard } from "@/components/blog/PostCard";
import type { PostSummary } from "@/lib/blog";

/** Sección de la portada con los últimos artículos. Si aún no hay ninguno publicado, no se muestra. */
export function BlogTeaser({ posts }: { posts: PostSummary[] }) {
  if (!posts.length) return null;
  return (
    <section id="blog" className="px-6 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow>Blog</Eyebrow>
            <h2 className="mt-4 font-heading text-3xl font-medium tracking-tight sm:text-4xl">Ideas para que tu negocio trabaje menos a mano</h2>
          </div>
          <Link href="/blog" className="text-sm font-semibold underline decoration-brand-coral decoration-2 underline-offset-4 hover:text-brand-indigo-deep">
            Ver todos los artículos
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}
