import { prisma } from "@/lib/prisma";
import { BooksManager } from "@/components/admin/BooksManager";

export const dynamic = "force-dynamic";

export default async function AdminBooksPage() {
  const books = await prisma.book.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { orders: { where: { paymentStatus: "COMPLETED" } } },
      },
    },
  });

  return <BooksManager books={books} />;
}
