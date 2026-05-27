import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { sendOrderConfirmationEmail } from "@/lib/email";
import { formatPriceNGN, formatPriceUSD } from "@/lib/utils";
import { validateOrigin } from "@/lib/csrf";

const createOrderSchema = z
  .object({
    bookId:          z.string(),
    buyerName:       z.string().min(2),
    buyerEmail:      z.string().email(),
    currency:        z.enum(["NGN", "USD"]),
    paymentMethod:   z.enum(["PAYSTACK", "BANK_TRANSFER"]),
    paystackRef:     z.string().optional(),
    bankTransferRef: z.string().optional(),
    notes:           z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod === "BANK_TRANSFER") {
      const ref = data.bankTransferRef?.trim() ?? "";
      if (ref.length < 2) {
        ctx.addIssue({
          code:    "custom",
          message: "Please enter at least 2 characters — e.g. last 4 digits of your account or your name",
          path:    ["bankTransferRef"],
        });
      }
    }
  });

export async function POST(req: NextRequest) {
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body   = await req.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const {
      bookId,
      buyerName,
      buyerEmail,
      currency,
      paymentMethod,
      paystackRef,
      bankTransferRef,
      notes,
    } = parsed.data;

    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book || !book.published) {
      return NextResponse.json({ error: "Book not found" }, { status: 404 });
    }

    const amountPaid = currency === "NGN" ? book.priceNgn : book.priceUsd;

    const order = await prisma.order.create({
      data: {
        bookId,
        buyerName,
        buyerEmail,
        currency,
        amountPaid,
        paymentMethod,
        paymentStatus: "PENDING",
        paystackRef:     paystackRef     || null,
        bankTransferRef: bankTransferRef || null,
        notes:           notes           || null,
      },
    });

    try {
      await sendOrderConfirmationEmail({
        to:            buyerEmail,
        buyerName,
        bookTitle:     book.title,
        amount:
          currency === "NGN"
            ? formatPriceNGN(amountPaid)
            : formatPriceUSD(amountPaid),
        currency,
        paymentMethod,
      });
    } catch (emailErr) {
      console.error("Confirmation email failed:", emailErr);
    }

    return NextResponse.json({ orderId: order.id }, { status: 201 });
  } catch (err) {
    console.error("Order creation error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
