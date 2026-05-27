import { prisma } from "@/lib/prisma";
import { PostManager } from "@/components/admin/PostManager";

export default async function AdminWritingPage() {
  const posts = await prisma.post.findMany({
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      title: true,
      slug: true,
      category: true,
      published: true,
      featured: true,
      views: true,
      publishedAt: true,
      createdAt: true,
      readingTime: true,
    },
  });

  return <PostManager posts={posts} />;
}
