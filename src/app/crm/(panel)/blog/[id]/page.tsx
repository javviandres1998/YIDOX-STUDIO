import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getPost } from "@/lib/blog";
import { PageHeader } from "@/components/crm/ui";
import { PostEditor } from "@/components/crm/PostEditor";

export const metadata = { title: "Editar artículo" };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const post = await getPost(Number(id));
  if (!post) notFound();

  return (
    <>
      <PageHeader back={{ href: "/crm/blog", label: "Blog" }} eyebrow={post.status === "publicado" ? "Publicado" : "Borrador"} title={post.title} />
      <PostEditor key={post.id} post={post} />
    </>
  );
}
