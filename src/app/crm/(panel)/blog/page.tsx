import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listPosts } from "@/lib/blog";
import { countPendingTopics } from "@/lib/blog-n8n";
import { createPostAction } from "@/app/crm/blog-actions";
import { formatPostDate, readingMinutesFromWords, toneColor } from "@/data/blog";
import { EmptyState, PageHeader, Panel, Pill, StatCard } from "@/components/crm/ui";

export const metadata = { title: "Blog" };

const STATUS = {
  borrador: { label: "Borrador", className: "bg-amber-500/10 text-crm-warn ring-amber-500/25" },
  publicado: { label: "En la web", className: "bg-emerald-500/10 text-crm-positive ring-emerald-500/25" },
} as const;

export default async function BlogAdminPage() {
  await requireUser();
  const [posts, topicsLeft] = await Promise.all([listPosts(), countPendingTopics()]);
  const drafts = posts.filter((post) => post.status === "borrador");
  const published = posts.filter((post) => post.status === "publicado");

  return (
    <>
      <PageHeader
        eyebrow="Mi web"
        title="Blog"
        description="Artículos para que te encuentren en Google. Los borradores no se ven en la web hasta que los publicas."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link href="/crm/blog/temas" className="crm-btn">
              Temas para n8n ({topicsLeft})
            </Link>
            <form action={createPostAction}>
              <button className="crm-btn-primary">Nuevo artículo</button>
            </form>
          </div>
        }
      />

      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 [&>*]:min-w-0">
        <StatCard label="Por revisar" value={drafts.length} note="Borradores" />
        <StatCard label="Publicados" value={published.length} note="Visibles en la web" />
        <div className="col-span-2 sm:col-span-1">
          <StatCard label="Último publicado" value={published[0] ? formatPostDate(published[0].published_at) : "—"} note={published[0]?.title.slice(0, 40)} />
        </div>
      </div>

      <Panel title="Artículos" flush>
        {posts.length ? (
          <ul className="divide-y divide-crm-line">
            {posts.map((post) => (
              <li key={post.id}>
                <Link href={`/crm/blog/${post.id}`} className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-crm-sunken">
                  <span className="h-10 w-1.5 flex-none rounded-full" style={{ backgroundColor: toneColor(post.tone) }} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-crm-text">{post.title}</p>
                    <p className="mt-0.5 truncate text-xs text-crm-muted">
                      /blog/{post.slug}
                      {post.keyword ? ` · busca: «${post.keyword}»` : ""} · {post.words} palabras · {readingMinutesFromWords(post.words)} min
                    </p>
                  </div>
                  <div className="hidden text-right text-xs text-crm-muted sm:block">
                    {post.status === "publicado" ? formatPostDate(post.published_at) : `Editado ${formatPostDate(post.updated_at)}`}
                  </div>
                  {post.status === "borrador" && post.source === "n8n" ? (
                    <Pill label="n8n" className="bg-indigo-500/10 text-crm-text ring-indigo-500/25" />
                  ) : null}
                  {post.status === "publicado" && post.linkedin_status === "listo" ? (
                    <Pill label="LinkedIn pendiente" className="bg-sky-500/10 text-crm-text ring-sky-500/25" />
                  ) : null}
                  <Pill label={STATUS[post.status].label} className={STATUS[post.status].className} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-6">
            <EmptyState>Aún no hay artículos. Pulsa «Nuevo artículo» para empezar.</EmptyState>
          </div>
        )}
      </Panel>
    </>
  );
}
