import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getPost, getPostTranslations } from "@/lib/blog";
import { PageHeader } from "@/components/crm/ui";
import { PostEditor } from "@/components/crm/PostEditor";
import { PostTranslations } from "@/components/crm/PostTranslations";
import { LinkedinPanel } from "@/components/crm/LinkedinPanel";
import { linkedinProjectLabel } from "@/lib/blog-n8n";
import { getCampaignTotals } from "@/lib/visits-db";

export const metadata = { title: "Editar artículo" };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const post = await getPost(Number(id));
  if (!post) notFound();
  const [translations, linkedinTotals] = await Promise.all([getPostTranslations(post.id), getCampaignTotals(post.id)]);

  return (
    <>
      <PageHeader back={{ href: "/crm/blog", label: "Blog" }} eyebrow={post.status === "publicado" ? "Publicado" : post.source === "n8n" ? "Borrador escrito por n8n" : "Borrador"} title={post.title} />
      {post.source === "n8n" && post.status !== "publicado" ? (
        <p className="mb-6 rounded-lg bg-crm-sunken px-4 py-3 text-sm text-crm-muted">
          Lo ha escrito n8n con los datos reales de Yidox. Léelo entero, cambia lo que no suene a ti y comprueba precios y enlaces antes de publicarlo.
          {post.review_notes ? (
            <span className="mt-2 block font-medium text-crm-warn">
              Estas cifras no salen de tus datos, compruébalas o quítalas: {post.review_notes}
            </span>
          ) : null}
        </p>
      ) : null}
      <PostEditor key={post.id} post={post} />
      <PostTranslations
        key={`t-${post.id}`}
        postId={post.id}
        slug={post.slug}
        translations={translations}
        spanishPublished={post.status === "publicado"}
      />
      <LinkedinPanel
        key={`l-${post.id}-${post.linkedin_status ?? ""}-${post.linkedin_text?.length ?? 0}`}
        postId={post.id}
        published={post.status === "publicado"}
        text={post.linkedin_text ?? null}
        status={post.linkedin_status ?? null}
        postedAt={post.linkedin_at ?? null}
        photoIdea={post.linkedin_photo ?? null}
        project={linkedinProjectLabel(post.linkedin_project)}
        totals={linkedinTotals}
      />
    </>
  );
}
