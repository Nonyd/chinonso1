import { prisma } from "@/lib/prisma";
import { formatPriceNGN, formatPriceUSD } from "@/lib/utils";
import { AdminStatCard } from "@/components/admin/AdminStatCard";

export default async function AdminDashboard() {
  const [
    totalOrders,
    completedOrders,
    pendingOrders,
    totalPosts,
    publishedPosts,
    unreadMessages,
    totalBooks,
    recentOrders,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { paymentStatus: "COMPLETED" } }),
    prisma.order.count({ where: { paymentStatus: "PENDING" } }),
    prisma.post.count(),
    prisma.post.count({ where: { published: true } }),
    prisma.message.count({ where: { read: false } }),
    prisma.book.count({ where: { published: true } }),
    prisma.order.findMany({
      where: { paymentStatus: "COMPLETED" },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { book: { select: { title: true } } },
    }),
  ]);

  const ngnRevenue = await prisma.order.aggregate({
    where: { paymentStatus: "COMPLETED", currency: "NGN" },
    _sum: { amountPaid: true },
  });
  const usdRevenue = await prisma.order.aggregate({
    where: { paymentStatus: "COMPLETED", currency: "USD" },
    _sum: { amountPaid: true },
  });

  return (
    <div className="space-y-8 max-w-screen-xl">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <AdminStatCard
          label="Total sales"
          value={String(completedOrders)}
          sub="Completed orders"
          accent
        />
        <AdminStatCard
          label="Revenue (NGN)"
          value={formatPriceNGN(ngnRevenue._sum.amountPaid ?? 0)}
          sub="All time"
        />
        <AdminStatCard
          label="Revenue (USD)"
          value={formatPriceUSD(usdRevenue._sum.amountPaid ?? 0)}
          sub="All time"
        />
        <AdminStatCard
          label="Pending orders"
          value={String(pendingOrders)}
          sub="Awaiting verification"
          alert={pendingOrders > 0}
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <AdminStatCard
          label="Published posts"
          value={String(publishedPosts)}
          sub={`${totalPosts} total`}
        />
        <AdminStatCard
          label="Unread messages"
          value={String(unreadMessages)}
          sub="In inbox"
          alert={unreadMessages > 0}
        />
        <AdminStatCard
          label="Published books"
          value={String(totalBooks)}
          sub="Available for sale"
        />
        <AdminStatCard
          label="Total orders"
          value={String(totalOrders)}
          sub="All time"
        />
      </div>

      <div className="bg-navy-900 border border-half border-navy-600">
        <div className="px-6 py-4 border-b border-half border-navy-600 flex items-center justify-between">
          <h2 className="font-body text-body-sm font-medium text-cream-600">
            Recent sales
          </h2>
          <a
            href="/admin/orders"
            className="font-body text-label-xs text-gold-600 uppercase-track hover:text-gold-500 transition-colors"
          >
            View all
          </a>
        </div>
        {recentOrders.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="font-body text-body-sm text-navy-500">No sales yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-navy-600">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="px-6 py-4 grid grid-cols-[1fr_auto_auto] gap-4 items-center"
              >
                <div>
                  <p className="font-body text-body-sm text-cream-600">
                    {order.buyerName}
                  </p>
                  <p className="font-body text-label-xs text-navy-500 uppercase-track mt-0.5">
                    {order.book.title}
                  </p>
                </div>
                <span className="font-body text-label-xs text-navy-400 uppercase-track">
                  {order.currency} ·{" "}
                  {order.paymentMethod === "PAYSTACK" ? "Paystack" : "Transfer"}
                </span>
                <span className="font-display text-[18px] font-light text-gold-600">
                  {order.currency === "NGN"
                    ? formatPriceNGN(order.amountPaid)
                    : formatPriceUSD(order.amountPaid)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
