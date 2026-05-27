import { NextRequest, NextResponse } from "next/server";
import { verifyPaystackTransaction } from "@/lib/paystack";
import { prisma } from "@/lib/prisma";
import { createDownloadToken, buildDownloadUrl, getTokenExpiryFromSettings } from "@/lib/tokens";
import { sendDownloadEmail } from "@/lib/email";

export async function GET(req: NextRequest) {
  const reference =
    req.nextUrl.searchParams.get("reference") ||
    req.nextUrl.searchParams.get("trxref");

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://chinonso.me";

  if (!reference) {
    return NextResponse.redirect(`${siteUrl}/books?error=no-reference`);
  }

  try {
    const tx = await verifyPaystackTransaction(reference);

    if (tx.status === "success") {
      const order = await prisma.order.findUnique({
        where: { paystackRef: reference },
      });

      if (order && order.paymentStatus !== "COMPLETED") {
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

        if (updated.count > 0) {
          const token       = await createDownloadToken(order.id);
          const downloadUrl = buildDownloadUrl(token);
          const hours       = await getTokenExpiryFromSettings();
          const expiresAt   = new Date();
          expiresAt.setHours(expiresAt.getHours() + hours);
          const book        = await prisma.book.findUnique({ where: { id: order.bookId } });

          try {
            await sendDownloadEmail({
              to:          order.buyerEmail,
              buyerName:   order.buyerName,
              bookTitle:   book?.title || "Your book",
              downloadUrl,
              expiresAt,
            });
          } catch (e) {
            console.error("Email error:", e);
          }
        }
      }

      return NextResponse.redirect(
        `${siteUrl}/order/confirmation?reference=${reference}`
      );
    }

    return NextResponse.redirect(`${siteUrl}/books?error=payment-failed`);
  } catch (err) {
    console.error("Callback error:", err);
    return NextResponse.redirect(`${siteUrl}/books?error=verification-failed`);
  }
}
