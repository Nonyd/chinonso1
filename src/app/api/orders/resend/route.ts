import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createDownloadToken, buildDownloadUrl, getTokenExpiryFromSettings } from "@/lib/tokens";
import { sendDownloadEmail } from "@/lib/email";
import { z } from "zod";

const resendLimitMap = new Map<string, { count: number; resetAt: number }>();

function isResendLimited(email: string): boolean {
  const now   = Date.now();
  const limit = resendLimitMap.get(email);
  if (!limit || now > limit.resetAt) {
    resendLimitMap.set(email, { count: 1, resetAt: now + 60 * 60 * 1000 });
    return false;
  }
  if (limit.count >= 2) return true;
  limit.count++;
  return false;
}

const schema = z.object({ email: z.string().email() });

export async function POST(req: NextRequest) {
  const body   = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
  }

  const { email } = parsed.data;

  if (isResendLimited(email)) {
    return NextResponse.json(
      { error: "Too many requests. Please wait an hour before trying again." },
      { status: 429 }
    );
  }

  const orders = await prisma.order.findMany({
    where:   { buyerEmail: email, paymentStatus: "COMPLETED" },
    include: { book: true },
    orderBy: { createdAt: "desc" },
    take:    5,
  });

  if (orders.length > 0) {
    const hours = await getTokenExpiryFromSettings();
    for (const order of orders) {
      try {
        const token       = await createDownloadToken(order.id);
        const downloadUrl = buildDownloadUrl(token);
        const expiresAt   = new Date();
        expiresAt.setHours(expiresAt.getHours() + hours);

        await sendDownloadEmail({
          to:          order.buyerEmail,
          buyerName:   order.buyerName,
          bookTitle:   order.book.title,
          downloadUrl,
          expiresAt,
        });
      } catch (err) {
        console.error("Resend error:", err);
      }
    }
  }

  return NextResponse.json({
    message: "If a purchase exists for this email, new download links have been sent.",
  });
}
