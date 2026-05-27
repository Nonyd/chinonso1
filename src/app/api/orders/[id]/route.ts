import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createDownloadToken, buildDownloadUrl, getTokenExpiryFromSettings } from "@/lib/tokens";
import { sendDownloadEmail } from "@/lib/email";
import type { PaymentStatus } from "@prisma/client";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      book: { select: { title: true, priceNgn: true, priceUsd: true } },
    },
  });

  if (!order)
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(order);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { action } = body;

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { book: true },
  });
  if (!order)
    return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (action === "verify") {
    await prisma.order.update({
      where: { id: params.id },
      data: { paymentStatus: "COMPLETED" },
    });

    await prisma.book.update({
      where: { id: order.bookId },
      data: { totalSales: { increment: 1 } },
    });

    const updated = await prisma.order.updateMany({
      where: { id: params.id, emailSent: false },
      data:  { paymentStatus: "COMPLETED", emailSent: true },
    });

    if (updated.count > 0) {
      const token = await createDownloadToken(params.id);
      const downloadUrl = buildDownloadUrl(token);
      const hours = await getTokenExpiryFromSettings();
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + hours);

      try {
        await sendDownloadEmail({
          to: order.buyerEmail,
          buyerName: order.buyerName,
          bookTitle: order.book.title,
          downloadUrl,
          expiresAt,
        });
      } catch (err) {
        console.error("Download email failed:", err);
      }
    }

    return NextResponse.json({ success: true, status: "COMPLETED" });
  }

  if (action === "resend") {
    if (order.paymentStatus !== "COMPLETED") {
      return NextResponse.json(
        { error: "Cannot resend — payment not completed" },
        { status: 400 }
      );
    }

    const token = await createDownloadToken(params.id);
    const downloadUrl = buildDownloadUrl(token);
    const hours = await getTokenExpiryFromSettings();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + hours);

    await sendDownloadEmail({
      to: order.buyerEmail,
      buyerName: order.buyerName,
      bookTitle: order.book.title,
      downloadUrl,
      expiresAt,
    });

    await prisma.order.update({
      where: { id: params.id },
      data:  { emailSent: true },
    });

    return NextResponse.json({ success: true, action: "resent" });
  }

  if (action === "mark_failed" || action === "mark_refunded") {
    const status: PaymentStatus =
      action === "mark_failed" ? "FAILED" : "REFUNDED";
    await prisma.order.update({
      where: { id: params.id },
      data: { paymentStatus: status },
    });
    return NextResponse.json({ success: true, status });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
