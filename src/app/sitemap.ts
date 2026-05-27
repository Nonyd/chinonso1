import { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://chinonso.me";

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: new Date(), changeFrequency: "weekly", priority: 1.0 },
    { url: `${siteUrl}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/books`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/writing`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/connect`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.5 },
  ];

  try {
    const [books, posts] = await Promise.all([
      prisma.book.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
      prisma.post.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    ]);

    const bookRoutes: MetadataRoute.Sitemap = books.map((b) => ({
      url: `${siteUrl}/books/${b.slug}`,
      lastModified: b.updatedAt,
      changeFrequency: "monthly",
      priority: 0.7,
    }));

    const postRoutes: MetadataRoute.Sitemap = posts.map((p) => ({
      url: `${siteUrl}/writing/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "monthly",
      priority: 0.7,
    }));

    return [...staticRoutes, ...bookRoutes, ...postRoutes];
  } catch {
    return staticRoutes;
  }
}
