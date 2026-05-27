import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PostEditor } from "@/components/admin/PostEditor";

export default async function EditPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const post = await prisma.post.findUnique({ where: { slug: params.slug } });
  if (!post) notFound();

  return (
    <PostEditor
      mode="edit"
      post={{
        id: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt ?? "",
        content: post.content,
        category: post.category,
        published: post.published,
        featured: post.featured,
        coverImage: post.coverImage ?? "",
        publishedAt: post.publishedAt?.toISOString().split("T")[0] ?? "",
      }}
    />
  );
}
