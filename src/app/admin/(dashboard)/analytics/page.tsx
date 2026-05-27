import { prisma } from "@/lib/prisma";
import { AnalyticsDash } from "@/components/admin/AnalyticsDash";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [totalViews, recentViews, topPosts, totalRevNgn, totalRevUsd] = await Promise.all([
    prisma.pageView.count(),
    prisma.pageView.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    prisma.post.findMany({
      where: { published: true },
      orderBy: { views: "desc" },
      take: 10,
      select: { title: true, slug: true, views: true, category: true },
    }),
    prisma.order.aggregate({
      where: { paymentStatus: "COMPLETED", currency: "NGN" },
      _sum: { amountPaid: true },
    }),
    prisma.order.aggregate({
      where: { paymentStatus: "COMPLETED", currency: "USD" },
      _sum: { amountPaid: true },
    }),
  ]);

  return (
    <AnalyticsDash
      totalViews={totalViews}
      recentViews={recentViews}
      topPosts={topPosts}
      totalRevNgn={totalRevNgn._sum.amountPaid ?? 0}
      totalRevUsd={totalRevUsd._sum.amountPaid ?? 0}
    />
  );
}
