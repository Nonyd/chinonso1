import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { createDownloadToken, buildDownloadUrl, getTokenExpiryFromSettings } from "@/lib/tokens";
import { sendDownloadEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const body      = await req.text();
    const signature = req.headers.get("x-paystack-signature") || "";
    const secret    = process.env.PAYSTACK_SECRET_KEY || "";

    const hash = crypto
      .createHmac("sha512", secret)
      .update(body)
      .digest("hex");

    if (hash !== signature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const event = JSON.parse(body);

    if (event.event === "charge.success") {
      const { reference, metadata, customer } = event.data;

      const buyerEmail =
        customer?.email || metadata?.buyerEmail || "";
      const buyerName =
        metadata?.buyerName ||
        `${customer?.first_name || ""} ${customer?.last_name || ""}`.trim() ||
        "Unknown";

      if (!buyerEmail) {
        console.error("Webhook: no buyer email in payload", event.data);
        return NextResponse.json({ received: true });
      }

      let order = await prisma.order.findUnique({ where: { paystackRef: reference } });

      if (!order && metadata?.bookId) {
        const book = await prisma.book.findUnique({ where: { id: metadata.bookId } });
        if (!book) return NextResponse.json({ received: true });

        const currency   = (metadata.currency as "NGN" | "USD") || "NGN";
        const amountPaid = currency === "NGN" ? book.priceNgn : book.priceUsd;

        order = await prisma.order.create({
          data: {
            bookId:        metadata.bookId,
            buyerName,
            buyerEmail,
            currency,
            amountPaid,
            paymentMethod: "PAYSTACK",
            paymentStatus: "COMPLETED",
            paystackRef:   reference,
          },
        });

        await prisma.book.update({
          where: { id: metadata.bookId },
          data:  { totalSales: { increment: 1 } },
        });
      } else if (order && order.paymentStatus !== "COMPLETED") {
        await prisma.order.update({
          where: { id: order.id },
          data:  { paymentStatus: "COMPLETED" },
        });

        await prisma.book.update({
          where: { id: order.bookId },
          data:  { totalSales: { increment: 1 } },
        });
      }

      if (order) {
        const updated = await prisma.order.updateMany({
          where: { id: order.id, emailSent: false },
          data:  { paymentStatus: "COMPLETED", emailSent: true },
        });

        if (updated.count === 0) {
          return NextResponse.json({ received: true });
        }

        const token       = await createDownloadToken(order.id);
        const downloadUrl = buildDownloadUrl(token);
        const hours       = await getTokenExpiryFromSettings();
        const expiresAt   = new Date();
        expiresAt.setHours(expiresAt.getHours() + hours);

        const book = await prisma.book.findUnique({ where: { id: order.bookId } });

        try {
          await sendDownloadEmail({
            to:          order.buyerEmail,
            buyerName:   order.buyerName,
            bookTitle:   book?.title || "Your book",
            downloadUrl,
            expiresAt,
          });
        } catch (emailErr) {
          console.error("Download email failed:", emailErr);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Webhook error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
