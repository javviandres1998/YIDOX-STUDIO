import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getPost, getPostTranslations } from "@/lib/blog";
import { PageHeader } from "@/components/crm/ui";
import { PostEditor } from "@/components/crm/PostEditor";
import { PostTranslations } from "@/components/crm/PostTranslations";

export const metadata = { title: "Editar artículo" };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const post = await getPost(Number(id));
  if (!post) notFound();
  const translations = await getPostTranslations(post.id);

  return (
    <>
      <PageHeader back={{ href: "/crm/blog", label: "Blog" }} eyebrow={post.status === "publicado" ? "Publicado" : "Borrador"} title={post.title} />
      <PostEditor key={post.id} post={post} />
      <PostTranslations
        key={`t-${post.id}`}
        postId={post.id}
        slug={post.slug}
        translations={translations}
        spanishPublished={post.status === "publicado"}
      />
    </>
  );
}
