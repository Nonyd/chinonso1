import { prisma } from "@/lib/prisma";
import { OrdersManager } from "@/components/admin/OrdersManager";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { book: { select: { title: true } } },
  });

  return <OrdersManager orders={orders} />;
}
