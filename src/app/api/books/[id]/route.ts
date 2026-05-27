import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateSchema = z.object({
  title: z.string().min(3).optional(),
  description: z.string().min(10).optional(),
  excerpt: z.string().optional().nullable(),
  coverImage: z.string().optional().nullable(),
  fileUrl: z.string().optional(),
  priceNgn: z.number().positive().optional(),
  priceUsd: z.number().positive().optional(),
  published: z.boolean().optional(),
  featured: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  const book = await prisma.book.update({
    where: { id: params.id },
    data: parsed.data,
  });

  return NextResponse.json(book);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const completedOrders = await prisma.order.count({
    where: { bookId: params.id, paymentStatus: "COMPLETED" },
  });

  if (completedOrders > 0) {
    return NextResponse.json(
      {
        error: `Cannot delete — ${completedOrders} completed order(s) reference this book. Unpublish instead.`,
      },
      { status: 409 }
    );
  }

  await prisma.book.delete({ where: { id: params.id } });
  return NextResponse.json({ deleted: true });
}
