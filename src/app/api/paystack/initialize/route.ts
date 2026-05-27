import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { initializePaystackTransaction } from "@/lib/paystack";
import { z } from "zod";

const schema = z.object({
  bookId:     z.string(),
  buyerName:  z.string().min(2),
  buyerEmail: z.string().email(),
  currency:   z.enum(["NGN", "USD"]),
});

export async function POST(req: NextRequest) {
  try {
    const body   = await req.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const { bookId, buyerName, buyerEmail, currency } = parsed.data;

    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book || !book.published) {
      return NextResponse.json({ error: "Book not found" }, { status: 404 });
    }

    const amountPaid  = currency === "NGN" ? book.priceNgn : book.priceUsd;
    const amountMinor = Math.round(amountPaid * 100);

    const siteUrl     = process.env.NEXT_PUBLIC_SITE_URL || "https://chinonso.me";
    const callbackUrl = `${siteUrl}/api/paystack/callback`;

    const result = await initializePaystackTransaction({
      email:      buyerEmail,
      amountKobo: amountMinor,
      currency,
      metadata:   { bookId, buyerName, buyerEmail, currency },
      callbackUrl,
    });

    return NextResponse.json({
      authorizationUrl: result.authorization_url,
      reference:        result.reference,
    });
  } catch (err) {
    console.error("Paystack init error:", err);
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
