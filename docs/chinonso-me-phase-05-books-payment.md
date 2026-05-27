# chinonso.me — Phase 5: Books Page + Payment System
> Cursor AI Prompt — paste this entire prompt into Cursor composer (Agent mode)

---

## CONTEXT

Phases 1–4 are complete. Design system, home page, and about page are all built.

This phase builds the complete **Books purchase flow** — the only revenue-generating system on the site. It must be airtight: clean UI, reliable payments, automatic file delivery, and full order records in the database.

**What this phase covers:**
1. Books listing page (`/books`)
2. Individual book page (`/books/[slug]`)
3. Paystack payment integration (NGN + USD)
4. Bank transfer payment flow with manual verification
5. Order creation and database storage
6. Secure expiring download token generation
7. Automatic download email via Nodemailer (Webuzo SMTP)
8. Order confirmation page
9. Secure download page (`/order/download/[token]`)
10. All supporting API routes

**Payment flows:**
- **Paystack** — inline popup, webhook confirms payment, auto-triggers download email
- **Bank Transfer** — buyer submits transfer details, order marked PENDING, admin manually verifies in dashboard (Phase 9), verification triggers download email

**File delivery:**
- PDF files stored on Webuzo server at `UPLOAD_DIR` (not publicly accessible)
- On payment confirmation: generate a `nanoid` token, store in DB with 48hr expiry
- Email sent to buyer with download link: `https://chinonso.me/order/download/[token]`
- Download route validates token, streams file directly from server storage
- Token is single-use per session (download count tracked, max 3 downloads per token)

---

## STEP 1 — NODEMAILER EMAIL SETUP

Create `src/lib/email.ts`:

```typescript
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";

async function getSmtpConfig() {
  const settings = await prisma.siteSetting.findMany({
    where: {
      key: {
        in: ["smtpHost", "smtpPort", "smtpUser", "smtpPassword"],
      },
    },
  });

  const config: Record<string, string> = {};
  settings.forEach((s) => (config[s.key] = s.value));

  return {
    host:     config.smtpHost     || process.env.SMTP_HOST     || "",
    port:     parseInt(config.smtpPort || process.env.SMTP_PORT || "587"),
    user:     config.smtpUser     || process.env.SMTP_USER     || "",
    password: config.smtpPassword || process.env.SMTP_PASSWORD || "",
  };
}

export async function createTransporter() {
  const smtp = await getSmtpConfig();

  return nodemailer.createTransport({
    host:   smtp.host,
    port:   smtp.port,
    secure: smtp.port === 465,
    auth: {
      user: smtp.user,
      pass: smtp.password,
    },
    tls: {
      rejectUnauthorized: false, // required for some Webuzo configs
    },
  });
}

export async function sendDownloadEmail({
  to,
  buyerName,
  bookTitle,
  downloadUrl,
  expiresAt,
}: {
  to:          string;
  buyerName:   string;
  bookTitle:   string;
  downloadUrl: string;
  expiresAt:   Date;
}) {
  const transporter = await createTransporter();
  const expiryStr   = expiresAt.toLocaleDateString("en-NG", {
    weekday: "long",
    year:    "numeric",
    month:   "long",
    day:     "numeric",
    hour:    "2-digit",
    minute:  "2-digit",
  });

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your download is ready</title>
</head>
<body style="margin:0;padding:0;background:#0d1726;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0d1726;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="padding:0 0 32px 0;">
              <p style="margin:0;font-size:13px;letter-spacing:0.16em;text-transform:uppercase;color:#3d5278;">
                chinonso.me
              </p>
            </td>
          </tr>

          <!-- Gold line -->
          <tr>
            <td style="padding:0 0 32px 0;">
              <div style="width:40px;height:1px;background:#c9a163;"></div>
            </td>
          </tr>

          <!-- Heading -->
          <tr>
            <td style="padding:0 0 16px 0;">
              <h1 style="margin:0;font-size:32px;font-weight:300;color:#efe7d5;line-height:1.1;font-family:Georgia,serif;">
                Your book is ready,<br />
                <em style="color:#c9a163;">${buyerName.split(" ")[0]}.</em>
              </h1>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:0 0 32px 0;">
              <p style="margin:0 0 16px;font-size:15px;font-weight:300;color:#6e84a8;line-height:1.7;">
                Thank you for purchasing <strong style="color:#efe7d5;">${bookTitle}</strong>.
                Your download link is ready below.
              </p>
              <p style="margin:0;font-size:13px;font-weight:300;color:#3d5278;line-height:1.6;">
                This link expires on <strong style="color:#6e84a8;">${expiryStr}</strong> and
                allows up to 3 downloads. Keep this email safe.
              </p>
            </td>
          </tr>

          <!-- CTA button -->
          <tr>
            <td style="padding:0 0 40px 0;">
              <a href="${downloadUrl}"
                style="display:inline-block;background:#c9a163;color:#22314c;font-size:11px;font-weight:500;letter-spacing:0.16em;text-transform:uppercase;text-decoration:none;padding:16px 32px;">
                Download your book
              </a>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="border-top:1px solid #1e2d45;padding:32px 0 0 0;">
              <p style="margin:0;font-size:11px;color:#2d3f60;line-height:1.6;">
                If the button doesn't work, copy and paste this link into your browser:<br />
                <a href="${downloadUrl}" style="color:#3d5278;">${downloadUrl}</a>
              </p>
              <p style="margin:16px 0 0;font-size:11px;color:#2d3f60;">
                © ${new Date().getFullYear()} Okafor Chinonso Daniel · chinonso.me
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  await transporter.sendMail({
    from:    `"Chinonso Daniel" <${process.env.SMTP_USER || "noreply@chinonso.me"}>`,
    to,
    subject: `Your download: ${bookTitle}`,
    html,
  });
}

export async function sendOrderConfirmationEmail({
  to,
  buyerName,
  bookTitle,
  amount,
  currency,
  paymentMethod,
}: {
  to:            string;
  buyerName:     string;
  bookTitle:     string;
  amount:        string;
  currency:      string;
  paymentMethod: string;
}) {
  const transporter = await createTransporter();

  const isPending = paymentMethod === "BANK_TRANSFER";

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Order received</title>
</head>
<body style="margin:0;padding:0;background:#0d1726;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0d1726;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
          <tr>
            <td style="padding:0 0 32px 0;">
              <p style="margin:0;font-size:13px;letter-spacing:0.16em;text-transform:uppercase;color:#3d5278;">chinonso.me</p>
            </td>
          </tr>
          <tr>
            <td style="padding:0 0 32px 0;">
              <div style="width:40px;height:1px;background:#c9a163;"></div>
            </td>
          </tr>
          <tr>
            <td style="padding:0 0 16px 0;">
              <h1 style="margin:0;font-size:28px;font-weight:300;color:#efe7d5;line-height:1.2;font-family:Georgia,serif;">
                ${isPending ? "Order received." : "Payment confirmed."}
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:0 0 32px 0;">
              <p style="margin:0 0 12px;font-size:15px;font-weight:300;color:#6e84a8;line-height:1.7;">
                Hi ${buyerName.split(" ")[0]}, your order for <strong style="color:#efe7d5;">${bookTitle}</strong> has been received.
              </p>
              ${isPending
                ? `<p style="margin:0;font-size:13px;color:#3d5278;line-height:1.6;">
                    Your bank transfer is being verified. Once confirmed, you'll receive a download link within 24 hours.
                   </p>`
                : `<p style="margin:0;font-size:13px;color:#3d5278;line-height:1.6;">
                    Your download link will arrive in a separate email shortly.
                   </p>`
              }
            </td>
          </tr>
          <!-- Order summary -->
          <tr>
            <td style="background:#1c2840;padding:24px;margin:0 0 32px 0;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#3d5278;padding-bottom:16px;">Order summary</td>
                </tr>
                <tr>
                  <td style="font-size:13px;color:#6e84a8;padding:6px 0;">Book</td>
                  <td style="font-size:13px;color:#efe7d5;text-align:right;padding:6px 0;">${bookTitle}</td>
                </tr>
                <tr>
                  <td style="font-size:13px;color:#6e84a8;padding:6px 0;">Amount</td>
                  <td style="font-size:13px;color:#c9a163;text-align:right;padding:6px 0;">${amount} ${currency}</td>
                </tr>
                <tr>
                  <td style="font-size:13px;color:#6e84a8;padding:6px 0;">Payment</td>
                  <td style="font-size:13px;color:#efe7d5;text-align:right;padding:6px 0;">${paymentMethod === "BANK_TRANSFER" ? "Bank Transfer" : "Paystack"}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="border-top:1px solid #1e2d45;padding:24px 0 0 0;">
              <p style="margin:0;font-size:11px;color:#2d3f60;">
                © ${new Date().getFullYear()} Okafor Chinonso Daniel · chinonso.me
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  await transporter.sendMail({
    from:    `"Chinonso Daniel" <${process.env.SMTP_USER || "noreply@chinonso.me"}>`,
    to,
    subject: `Order received: ${bookTitle}`,
    html,
  });
}
```

---

## STEP 2 — TOKEN GENERATION

Create `src/lib/tokens.ts`:

```typescript
import { nanoid } from "nanoid";
import { prisma } from "@/lib/prisma";

export function generateDownloadToken(): string {
  return nanoid(32);
}

export function getTokenExpiry(hoursFromNow = 48): Date {
  const expiry = new Date();
  expiry.setHours(expiry.getHours() + hoursFromNow);
  return expiry;
}

export async function createDownloadToken(orderId: string): Promise<string> {
  const token     = generateDownloadToken();
  const expiresAt = getTokenExpiry(48);

  await prisma.order.update({
    where: { id: orderId },
    data:  { downloadToken: token, tokenExpiresAt: expiresAt },
  });

  return token;
}

export function buildDownloadUrl(token: string): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://chinonso.me";
  return `${base}/order/download/${token}`;
}
```

---

## STEP 3 — PAYSTACK HELPER

Create `src/lib/paystack.ts`:

```typescript
import { prisma } from "@/lib/prisma";

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY || "";

export async function initializePaystackTransaction({
  email,
  amountKobo,
  currency,
  metadata,
  callbackUrl,
}: {
  email:       string;
  amountKobo:  number; // in kobo (NGN) or cents (USD * 100)
  currency:    "NGN" | "USD";
  metadata:    Record<string, string>;
  callbackUrl: string;
}) {
  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method:  "POST",
    headers: {
      Authorization:  `Bearer ${PAYSTACK_SECRET}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      amount:      amountKobo,
      currency,
      metadata,
      callback_url: callbackUrl,
    }),
  });

  const data = await res.json();

  if (!data.status) {
    throw new Error(data.message || "Paystack initialization failed");
  }

  return data.data as { authorization_url: string; access_code: string; reference: string };
}

export async function verifyPaystackTransaction(reference: string) {
  const res = await fetch(
    `https://api.paystack.co/transaction/verify/${reference}`,
    {
      headers: { Authorization: `Bearer ${PAYSTACK_SECRET}` },
    }
  );

  const data = await res.json();

  if (!data.status) {
    throw new Error(data.message || "Paystack verification failed");
  }

  return data.data as {
    status:    string;
    reference: string;
    amount:    number;
    currency:  string;
    metadata:  Record<string, string>;
    customer:  { email: string; first_name: string; last_name: string };
  };
}

export function getPaystackPublicKey(): string {
  return process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "";
}
```

---

## STEP 4 — API ROUTES

### 4a. Create order API
Create `src/app/api/orders/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { prisma }          from "@/lib/prisma";
import { z }               from "zod";
import { sendOrderConfirmationEmail } from "@/lib/email";
import { formatPriceNGN, formatPriceUSD } from "@/lib/utils";

const createOrderSchema = z.object({
  bookId:        z.string(),
  buyerName:     z.string().min(2),
  buyerEmail:    z.string().email(),
  currency:      z.enum(["NGN", "USD"]),
  paymentMethod: z.enum(["PAYSTACK", "BANK_TRANSFER"]),
  paystackRef:   z.string().optional(),
  bankTransferRef: z.string().optional(),
  notes:         z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body   = await req.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { bookId, buyerName, buyerEmail, currency, paymentMethod, paystackRef, bankTransferRef, notes } = parsed.data;

    // Fetch book
    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book || !book.published) {
      return NextResponse.json({ error: "Book not found" }, { status: 404 });
    }

    const amountPaid = currency === "NGN" ? book.priceNgn : book.priceUsd;

    // Create order
    const order = await prisma.order.create({
      data: {
        bookId,
        buyerName,
        buyerEmail,
        currency,
        amountPaid,
        paymentMethod,
        paymentStatus: paymentMethod === "BANK_TRANSFER" ? "PENDING" : "PENDING",
        paystackRef:   paystackRef   || null,
        bankTransferRef: bankTransferRef || null,
        notes:         notes || null,
      },
    });

    // Send confirmation email
    try {
      await sendOrderConfirmationEmail({
        to:            buyerEmail,
        buyerName,
        bookTitle:     book.title,
        amount:        currency === "NGN"
          ? formatPriceNGN(amountPaid)
          : formatPriceUSD(amountPaid),
        currency,
        paymentMethod,
      });
    } catch (emailErr) {
      console.error("Confirmation email failed:", emailErr);
      // Don't fail the order if email fails
    }

    return NextResponse.json({ orderId: order.id }, { status: 201 });
  } catch (err) {
    console.error("Order creation error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
```

### 4b. Paystack initialize
Create `src/app/api/paystack/initialize/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { prisma }                    from "@/lib/prisma";
import { initializePaystackTransaction } from "@/lib/paystack";
import { z }                         from "zod";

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
    // Paystack expects kobo (NGN) or cents (USD) — multiply by 100
    const amountMinor = Math.round(amountPaid * 100);

    const siteUrl    = process.env.NEXT_PUBLIC_SITE_URL || "https://chinonso.me";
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
  } catch (err: any) {
    console.error("Paystack init error:", err);
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}
```

### 4c. Paystack webhook
Create `src/app/api/paystack/webhook/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import crypto                        from "crypto";
import { prisma }                    from "@/lib/prisma";
import { createDownloadToken, buildDownloadUrl } from "@/lib/tokens";
import { sendDownloadEmail }         from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const body      = await req.text();
    const signature = req.headers.get("x-paystack-signature") || "";
    const secret    = process.env.PAYSTACK_SECRET_KEY || "";

    // Verify webhook signature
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

      // Find order by Paystack reference or create from metadata
      let order = await prisma.order.findUnique({ where: { paystackRef: reference } });

      if (!order && metadata?.bookId) {
        // Create order if it doesn't exist yet (race condition protection)
        const book = await prisma.book.findUnique({ where: { id: metadata.bookId } });
        if (!book) return NextResponse.json({ received: true });

        const currency   = (metadata.currency as "NGN" | "USD") || "NGN";
        const amountPaid = currency === "NGN" ? book.priceNgn : book.priceUsd;

        order = await prisma.order.create({
          data: {
            bookId:        metadata.bookId,
            buyerName:     metadata.buyerName || customer.first_name,
            buyerEmail:    customer.email,
            currency,
            amountPaid,
            paymentMethod: "PAYSTACK",
            paymentStatus: "COMPLETED",
            paystackRef:   reference,
          },
        });

        // Update book sales count
        await prisma.book.update({
          where: { id: metadata.bookId },
          data:  { totalSales: { increment: 1 } },
        });
      } else if (order) {
        // Update existing order to COMPLETED
        order = await prisma.order.update({
          where: { id: order.id },
          data:  { paymentStatus: "COMPLETED" },
        });

        await prisma.book.update({
          where: { id: order.bookId },
          data:  { totalSales: { increment: 1 } },
        });
      }

      if (order && !order.emailSent) {
        // Generate download token
        const token       = await createDownloadToken(order.id);
        const downloadUrl = buildDownloadUrl(token);
        const expiresAt   = new Date(Date.now() + 48 * 60 * 60 * 1000);

        // Fetch book title
        const book = await prisma.book.findUnique({ where: { id: order.bookId } });

        // Send download email
        try {
          await sendDownloadEmail({
            to:          order.buyerEmail,
            buyerName:   order.buyerName,
            bookTitle:   book?.title || "Your book",
            downloadUrl,
            expiresAt,
          });

          await prisma.order.update({
            where: { id: order.id },
            data:  { emailSent: true },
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

// Disable body parsing — Paystack sends raw body for signature verification
export const config = { api: { bodyParser: false } };
```

### 4d. Secure download route
Create `src/app/api/download/[token]/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { prisma }  from "@/lib/prisma";
import path        from "path";
import fs          from "fs";

const MAX_DOWNLOADS = 3;

export async function GET(
  req: NextRequest,
  { params }: { params: { token: string } }
) {
  const { token } = params;

  try {
    const order = await prisma.order.findUnique({
      where:   { downloadToken: token },
      include: { book: true },
    });

    // Validate token exists
    if (!order) {
      return NextResponse.json({ error: "Invalid download link" }, { status: 404 });
    }

    // Validate payment status
    if (order.paymentStatus !== "COMPLETED") {
      return NextResponse.json(
        { error: "Payment not yet confirmed" },
        { status: 403 }
      );
    }

    // Validate token expiry
    if (!order.tokenExpiresAt || new Date() > order.tokenExpiresAt) {
      return NextResponse.json(
        { error: "This download link has expired. Please contact support." },
        { status: 410 }
      );
    }

    // Validate download count
    if (order.downloadCount >= MAX_DOWNLOADS) {
      return NextResponse.json(
        { error: `Maximum download limit (${MAX_DOWNLOADS}) reached. Please contact support.` },
        { status: 429 }
      );
    }

    // Get file path — book.fileUrl is the server path, not a public URL
    const uploadDir = process.env.UPLOAD_DIR || "/home/chinonso/uploads";
    const filePath  = path.join(uploadDir, order.book.fileUrl);

    if (!fs.existsSync(filePath)) {
      console.error("Book file not found at:", filePath);
      return NextResponse.json(
        { error: "File not found. Please contact support." },
        { status: 404 }
      );
    }

    // Increment download count
    await prisma.order.update({
      where: { id: order.id },
      data:  { downloadCount: { increment: 1 } },
    });

    // Stream file
    const fileBuffer = fs.readFileSync(filePath);
    const fileName   = `${order.book.title.replace(/[^a-z0-9]/gi, "-").toLowerCase()}.pdf`;

    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type":        "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Content-Length":      String(fileBuffer.length),
        "Cache-Control":       "no-store, no-cache, must-revalidate",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("Download error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
```

---

## STEP 5 — BOOKS LISTING PAGE

Create `src/components/sections/books/BookCard.tsx`:

```tsx
"use client";

import Image from "next/image";
import Link  from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { formatPriceNGN, formatPriceUSD } from "@/lib/utils";
import type { BookWithMeta } from "@/types";

interface BookCardProps {
  book:  BookWithMeta;
  index: number;
}

export function BookCard({ book, index }: BookCardProps) {
  return (
    <motion.article
      className="group bg-navy-800 border border-half border-navy-600 hover:border-gold-600 transition-colors duration-500 grid grid-cols-[180px_1fr] md:grid-cols-[220px_1fr]"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: index * 0.12 }}
    >
      {/* Cover */}
      <div className="relative bg-navy-900 overflow-hidden" style={{ minHeight: "300px" }}>
        <Image
          src={book.coverImage || "/images/book-placeholder.jpg"}
          alt={`Cover: ${book.title}`}
          fill
          className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
          sizes="220px"
        />
        {/* Index number overlay */}
        <div
          className="absolute top-4 left-4 font-display text-[56px] font-light text-navy-700 leading-none select-none pointer-events-none"
          aria-hidden="true"
        >
          {String(index + 1).padStart(2, "0")}
        </div>
      </div>

      {/* Content */}
      <div className="p-8 flex flex-col justify-between">
        <div>
          {book.featured && (
            <span className="inline-block font-body text-label-xs text-gold-600 uppercase-track border border-half border-gold-600 px-3 py-1 mb-4">
              Featured
            </span>
          )}
          <h2
            className="font-display font-light text-cream-600 leading-tight mb-3 group-hover:text-gold-200 transition-colors duration-300"
            style={{ fontSize: "clamp(20px, 2vw, 28px)" }}
          >
            {book.title}
          </h2>
          <p className="font-body text-label-sm text-navy-400 mb-5 leading-relaxed">
            {book.excerpt || book.description.slice(0, 100) + "…"}
          </p>
          <p className="font-body font-light text-body-sm text-navy-300 leading-relaxed line-clamp-3">
            {book.description}
          </p>
        </div>

        <div className="mt-8 pt-6 border-t border-half border-navy-600">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-[28px] font-light text-gold-600 leading-none">
                {formatPriceNGN(book.priceNgn)}
              </span>
              <span className="font-body text-label-xs text-navy-500 uppercase-track">
                / {formatPriceUSD(book.priceUsd)}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" asChild>
                <Link href={`/books/${book.slug}`}>View details</Link>
              </Button>
              <Button variant="primary" size="sm" asChild>
                <Link href={`/books/${book.slug}#purchase`}>Get this book</Link>
              </Button>
            </div>
          </div>
          <p className="font-body text-label-xs text-navy-500 uppercase-track mt-3">
            Digital PDF · Instant email delivery
          </p>
        </div>
      </div>
    </motion.article>
  );
}
```

Update `src/app/(public)/books/page.tsx`:

```tsx
import type { Metadata } from "next";
import { prisma }        from "@/lib/prisma";
import { BookCard }      from "@/components/sections/books/BookCard";
import { motion }        from "framer-motion"; // use in client component below
import { ContactCTA }    from "@/components/sections/ContactCTA";
import { BooksHero }     from "@/components/sections/books/BooksHero";

export const metadata: Metadata = {
  title:       "Books",
  description: "Books by Chinonso Daniel — practical guides for Nigerian Christian artist managers and gospel creatives.",
  openGraph: {
    title:       "Books — Chinonso Daniel",
    description: "Two books. Both rooted in direct experience. Written for the Nigerian gospel music world.",
  },
};

export default async function BooksPage() {
  const books = await prisma.book.findMany({
    where:   { published: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <>
      <BooksHero />
      <section className="bg-navy-700 py-section border-t border-half border-navy-600">
        <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
          {books.length === 0 ? (
            <div className="py-24 text-center">
              <p className="font-body font-light text-body-lg text-navy-400">
                Books coming soon.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-0.5">
              {books.map((book, i) => (
                <BookCard key={book.id} book={book} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>
      <ContactCTA />
    </>
  );
}
```

Create `src/components/sections/books/BooksHero.tsx`:

```tsx
"use client";

import { motion } from "framer-motion";

export function BooksHero() {
  return (
    <section className="bg-navy-950 border-b border-half border-navy-600 py-section-sm">
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
        <motion.div
          className="flex items-center gap-3 mb-6"
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">Published works</span>
        </motion.div>
        <motion.h1
          className="font-display font-light text-cream-600 leading-none mb-6"
          style={{ fontSize: "clamp(44px, 6vw, 72px)" }}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        >
          The books.
        </motion.h1>
        <motion.p
          className="font-body font-light text-body-xl text-navy-300 max-w-[520px] leading-relaxed"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
        >
          Two books. Both rooted in direct experience. Both written for the specific world of
          Nigerian gospel music — for the manager in the room, and for the creative who
          hasn't yet found the door.
        </motion.p>
      </div>
    </section>
  );
}
```

---

## STEP 6 — INDIVIDUAL BOOK PAGE + PURCHASE FORM

Create `src/components/sections/books/PurchaseForm.tsx` — the complete checkout form:

```tsx
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { formatPriceNGN, formatPriceUSD } from "@/lib/utils";
import type { BookWithMeta } from "@/types";

const purchaseSchema = z.object({
  buyerName:      z.string().min(2, "Please enter your full name"),
  buyerEmail:     z.string().email("Please enter a valid email address"),
  currency:       z.enum(["NGN", "USD"]),
  paymentMethod:  z.enum(["PAYSTACK", "BANK_TRANSFER"]),
  bankTransferRef: z.string().optional(),
  notes:          z.string().optional(),
});

type PurchaseFormData = z.infer<typeof purchaseSchema>;

interface BankDetails {
  bankName:          string;
  accountName:       string;
  accountNumber:     string;
}

interface PurchaseFormProps {
  book:        BookWithMeta;
  bankDetails: BankDetails;
}

type FormStep = "details" | "bank-pending" | "success";

export function PurchaseForm({ book, bankDetails }: PurchaseFormProps) {
  const [step,    setStep]    = useState<FormStep>("details");
  const [orderId, setOrderId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  const form = useForm<PurchaseFormData>({
    resolver: zodResolver(purchaseSchema),
    defaultValues: {
      currency:      "NGN",
      paymentMethod: "PAYSTACK",
    },
  });

  const currency       = form.watch("currency");
  const paymentMethod  = form.watch("paymentMethod");
  const currentPrice   = currency === "NGN"
    ? formatPriceNGN(book.priceNgn)
    : formatPriceUSD(book.priceUsd);

  const onSubmit = async (data: PurchaseFormData) => {
    setLoading(true);
    setError(null);

    try {
      if (data.paymentMethod === "PAYSTACK") {
        // Initialize Paystack
        const res = await fetch("/api/paystack/initialize", {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({
            bookId:     book.id,
            buyerName:  data.buyerName,
            buyerEmail: data.buyerEmail,
            currency:   data.currency,
          }),
        });

        const result = await res.json();
        if (!res.ok) throw new Error(result.error || "Payment initialization failed");

        // First create the order record with the reference
        await fetch("/api/orders", {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookId:        book.id,
            buyerName:     data.buyerName,
            buyerEmail:    data.buyerEmail,
            currency:      data.currency,
            paymentMethod: "PAYSTACK",
            paystackRef:   result.reference,
          }),
        });

        // Redirect to Paystack
        window.location.href = result.authorizationUrl;

      } else {
        // Bank transfer — create order, show pending state
        const res = await fetch("/api/orders", {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({
            bookId:          book.id,
            buyerName:       data.buyerName,
            buyerEmail:      data.buyerEmail,
            currency:        data.currency,
            paymentMethod:   "BANK_TRANSFER",
            bankTransferRef: data.bankTransferRef || "",
            notes:           data.notes || "",
          }),
        });

        const result = await res.json();
        if (!res.ok) throw new Error(result.error || "Order creation failed");

        setOrderId(result.orderId);
        setStep("bank-pending");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // STEP: Bank transfer pending state
  if (step === "bank-pending") {
    return (
      <div className="bg-navy-800 border border-half border-navy-600 p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-px w-6 bg-gold-600" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">Order received</span>
        </div>
        <h3 className="font-display font-light text-cream-600 text-[24px] leading-tight">
          Complete your transfer.
        </h3>
        <p className="font-body font-light text-body-md text-navy-300 leading-relaxed">
          Transfer the amount below to this account. Once confirmed, you'll receive your
          download link by email within 24 hours.
        </p>
        {/* Bank details */}
        <div className="bg-navy-900 border border-half border-navy-600 p-6 space-y-4">
          <p className="font-body text-label-xs text-navy-500 uppercase-track">Transfer details</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="font-body text-label-xs text-navy-500 uppercase-track mb-1">Bank</p>
              <p className="font-body text-body-sm text-cream-600">{bankDetails.bankName || "—"}</p>
            </div>
            <div>
              <p className="font-body text-label-xs text-navy-500 uppercase-track mb-1">Account name</p>
              <p className="font-body text-body-sm text-cream-600">{bankDetails.accountName || "—"}</p>
            </div>
            <div>
              <p className="font-body text-label-xs text-navy-500 uppercase-track mb-1">Account number</p>
              <p className="font-body font-medium text-[20px] text-gold-600">{bankDetails.accountNumber || "—"}</p>
            </div>
            <div>
              <p className="font-body text-label-xs text-navy-500 uppercase-track mb-1">Amount</p>
              <p className="font-body font-medium text-[20px] text-gold-600">{currentPrice}</p>
            </div>
          </div>
          <div className="pt-4 border-t border-half border-navy-600">
            <p className="font-body text-label-xs text-navy-400 uppercase-track">
              Use your email address as payment narration / reference
            </p>
          </div>
        </div>
        <p className="font-body text-label-xs text-navy-500 uppercase-track">
          Order ID: {orderId}
        </p>
      </div>
    );
  }

  // STEP: Purchase form
  return (
    <div id="purchase" className="bg-navy-800 border border-half border-navy-600 p-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="h-px w-6 bg-gold-600" />
        <span className="font-body text-label-xs text-gold-600 uppercase-track">
          Purchase — {book.title}
        </span>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>

        {/* Currency selector */}
        <fieldset>
          <legend className="font-body text-label-xs text-navy-400 uppercase-track mb-3">
            Currency
          </legend>
          <div className="flex gap-3">
            {(["NGN", "USD"] as const).map((c) => (
              <label
                key={c}
                className={`flex items-center gap-3 px-5 py-3 border border-half cursor-pointer transition-colors duration-200 ${
                  currency === c
                    ? "border-gold-600 bg-navy-700"
                    : "border-navy-600 hover:border-navy-400"
                }`}
              >
                <input
                  type="radio"
                  value={c}
                  {...form.register("currency")}
                  className="sr-only"
                />
                <span className="font-body text-label-sm text-cream-600 uppercase-track">{c}</span>
                <span className="font-display text-[18px] text-gold-600">
                  {c === "NGN" ? formatPriceNGN(book.priceNgn) : formatPriceUSD(book.priceUsd)}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Payment method */}
        <fieldset>
          <legend className="font-body text-label-xs text-navy-400 uppercase-track mb-3">
            Payment method
          </legend>
          <div className="flex gap-3">
            {[
              { value: "PAYSTACK",      label: "Paystack (Card / Bank)" },
              { value: "BANK_TRANSFER", label: "Bank Transfer"          },
            ].map((m) => (
              <label
                key={m.value}
                className={`flex items-center gap-3 px-5 py-3 border border-half cursor-pointer transition-colors duration-200 flex-1 ${
                  paymentMethod === m.value
                    ? "border-gold-600 bg-navy-700"
                    : "border-navy-600 hover:border-navy-400"
                }`}
              >
                <input
                  type="radio"
                  value={m.value}
                  {...form.register("paymentMethod")}
                  className="sr-only"
                />
                <span className="font-body text-body-sm text-cream-600">{m.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Buyer name */}
        <div>
          <label
            htmlFor="buyerName"
            className="block font-body text-label-xs text-navy-400 uppercase-track mb-2"
          >
            Full name
          </label>
          <input
            id="buyerName"
            type="text"
            placeholder="Your full name"
            {...form.register("buyerName")}
            className="w-full bg-navy-900 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500"
          />
          {form.formState.errors.buyerName && (
            <p className="font-body text-body-sm text-red-400 mt-1">
              {form.formState.errors.buyerName.message}
            </p>
          )}
        </div>

        {/* Buyer email */}
        <div>
          <label
            htmlFor="buyerEmail"
            className="block font-body text-label-xs text-navy-400 uppercase-track mb-2"
          >
            Email address
          </label>
          <input
            id="buyerEmail"
            type="email"
            placeholder="Your email address"
            {...form.register("buyerEmail")}
            className="w-full bg-navy-900 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500"
          />
          {form.formState.errors.buyerEmail && (
            <p className="font-body text-body-sm text-red-400 mt-1">
              {form.formState.errors.buyerEmail.message}
            </p>
          )}
          <p className="font-body text-label-xs text-navy-500 mt-1">
            Your download link will be sent to this address
          </p>
        </div>

        {/* Bank transfer reference — only show for bank transfer */}
        {paymentMethod === "BANK_TRANSFER" && (
          <div>
            <label
              htmlFor="bankTransferRef"
              className="block font-body text-label-xs text-navy-400 uppercase-track mb-2"
            >
              Transfer reference / narration (optional)
            </label>
            <input
              id="bankTransferRef"
              type="text"
              placeholder="e.g. your email or last 4 digits of transfer"
              {...form.register("bankTransferRef")}
              className="w-full bg-navy-900 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500"
            />
            <p className="font-body text-label-xs text-navy-500 mt-1">
              Helps speed up verification
            </p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-950 border border-half border-red-800 px-4 py-3">
            <p className="font-body text-body-sm text-red-400">{error}</p>
          </div>
        )}

        {/* Submit */}
        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={loading}
            className="w-full"
          >
            {paymentMethod === "PAYSTACK"
              ? `Pay ${currentPrice} with Paystack`
              : `Place order — ${currentPrice}`}
          </Button>
          <p className="font-body text-label-xs text-navy-500 uppercase-track text-center mt-3">
            {paymentMethod === "PAYSTACK"
              ? "Secured by Paystack · Card, bank transfer, USSD"
              : "Manual verification · Download link within 24 hours"}
          </p>
        </div>
      </form>
    </div>
  );
}
```

Update `src/app/(public)/books/[slug]/page.tsx`:

```tsx
import type { Metadata } from "next";
import { notFound }      from "next/navigation";
import Image             from "next/image";
import { prisma }        from "@/lib/prisma";
import { PurchaseForm }  from "@/components/sections/books/PurchaseForm";
import { ContactCTA }    from "@/components/sections/ContactCTA";
import { formatPriceNGN, formatPriceUSD } from "@/lib/utils";

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const book = await prisma.book.findUnique({ where: { slug: params.slug } });
  if (!book) return { title: "Book not found" };
  return {
    title:       book.title,
    description: book.description,
    openGraph:   { title: book.title, description: book.description },
  };
}

export async function generateStaticParams() {
  const books = await prisma.book.findMany({ where: { published: true }, select: { slug: true } });
  return books.map((b) => ({ slug: b.slug }));
}

async function getBankDetails() {
  const settings = await prisma.siteSetting.findMany({
    where: { key: { in: ["bankName", "bankAccountName", "bankAccountNumber"] } },
  });
  const s: Record<string, string> = {};
  settings.forEach((x) => (s[x.key] = x.value));
  return {
    bankName:      s.bankName      || "",
    accountName:   s.bankAccountName  || "",
    accountNumber: s.bankAccountNumber || "",
  };
}

export default async function BookPage({ params }: Props) {
  const [book, bankDetails] = await Promise.all([
    prisma.book.findUnique({ where: { slug: params.slug, published: true } }),
    getBankDetails(),
  ]);

  if (!book) notFound();

  return (
    <>
      <section className="bg-navy-950 border-b border-half border-navy-600 py-section-sm">
        <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-16">

            {/* Cover */}
            <div className="relative aspect-[3/4] bg-navy-800 overflow-hidden">
              <Image
                src={book.coverImage || "/images/book-placeholder.jpg"}
                alt={`Cover: ${book.title}`}
                fill
                priority
                className="object-cover object-center"
                sizes="320px"
              />
            </div>

            {/* Details */}
            <div className="flex flex-col justify-center">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-px w-8 bg-gold-600" />
                <span className="font-body text-label-xs text-gold-600 uppercase-track">
                  Digital book
                </span>
              </div>
              <h1
                className="font-display font-light text-cream-600 leading-tight mb-4"
                style={{ fontSize: "clamp(28px, 3.5vw, 44px)" }}
              >
                {book.title}
              </h1>
              <p className="font-body font-light text-body-xl text-navy-300 leading-relaxed mb-8 max-w-[520px]">
                {book.description}
              </p>
              {/* Pricing */}
              <div className="flex items-baseline gap-4 mb-8">
                <span className="font-display text-[36px] font-light text-gold-600 leading-none">
                  {formatPriceNGN(book.priceNgn)}
                </span>
                <span className="font-body text-label-sm text-navy-400 uppercase-track">
                  / {formatPriceUSD(book.priceUsd)}
                </span>
              </div>
              {/* Delivery note */}
              <div className="flex items-center gap-3 mb-2">
                <div className="h-px w-6 bg-navy-500" />
                <span className="font-body text-label-xs text-navy-400 uppercase-track">
                  PDF · Delivered by email · Download within minutes
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Purchase form section */}
      <section className="bg-navy-700 py-section border-t border-half border-navy-600">
        <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_560px] gap-16">

            {/* Left — additional context */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="h-px w-8 bg-gold-600" />
                <span className="font-body text-label-xs text-gold-600 uppercase-track">
                  About this book
                </span>
              </div>
              <h2
                className="font-display font-light text-cream-600 leading-tight mb-6"
                style={{ fontSize: "clamp(22px, 2.5vw, 32px)" }}
              >
                What you're getting.
              </h2>
              <div className="space-y-4">
                {[
                  "Instant PDF delivery to your email after payment",
                  "Up to 3 downloads from your link (valid 48 hours)",
                  "Practical, experience-based content — not theory",
                  "Written specifically for the Nigerian gospel music context",
                ].map((point) => (
                  <div key={point} className="flex items-start gap-4">
                    <div className="w-1 h-1 rounded-full bg-gold-600 mt-2 shrink-0" />
                    <p className="font-body font-light text-body-md text-navy-300 leading-relaxed">
                      {point}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — purchase form */}
            <PurchaseForm book={book} bankDetails={bankDetails} />
          </div>
        </div>
      </section>

      <ContactCTA />
    </>
  );
}
```

---

## STEP 7 — ORDER CONFIRMATION PAGE

Update `src/app/(public)/order/confirmation/page.tsx`:

```tsx
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function ConfirmationPage({
  searchParams,
}: {
  searchParams: { trxref?: string; reference?: string };
}) {
  const ref = searchParams.reference || searchParams.trxref;

  return (
    <section className="min-h-screen bg-navy-950 flex items-center justify-center px-10 py-20">
      <div className="max-w-[560px] w-full text-center">
        <div className="flex justify-center mb-8">
          <div className="w-16 h-16 border border-half border-gold-600 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-gold-600" />
          </div>
        </div>
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="h-px w-8 bg-gold-600" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">
            Payment confirmed
          </span>
          <div className="h-px w-8 bg-gold-600" />
        </div>
        <h1
          className="font-display font-light text-cream-600 leading-tight mb-4"
          style={{ fontSize: "clamp(32px, 4vw, 48px)" }}
        >
          Your book is<br />
          <span className="italic text-gold-600">on its way.</span>
        </h1>
        <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed mb-10">
          Your download link has been sent to your email address. Check your inbox
          (and spam folder) — it should arrive within a few minutes.
        </p>
        {ref && (
          <p className="font-body text-label-xs text-navy-500 uppercase-track mb-8">
            Reference: {ref}
          </p>
        )}
        <Button variant="primary" size="lg" asChild>
          <Link href="/books">Browse more books</Link>
        </Button>
      </div>
    </section>
  );
}
```

---

## STEP 8 — SECURE DOWNLOAD PAGE

Update `src/app/(public)/order/download/[token]/page.tsx`:

```tsx
import { notFound } from "next/navigation";
import Link         from "next/link";
import { prisma }   from "@/lib/prisma";
import { Button }   from "@/components/ui/Button";

interface Props {
  params: { token: string };
}

export default async function DownloadPage({ params }: Props) {
  const order = await prisma.order.findUnique({
    where:   { downloadToken: params.token },
    include: { book: true },
  });

  const isExpired  = !order?.tokenExpiresAt || new Date() > order.tokenExpiresAt;
  const isMaxed    = (order?.downloadCount ?? 0) >= 3;
  const isInvalid  = !order;
  const isPending  = order?.paymentStatus !== "COMPLETED";

  if (isInvalid) notFound();

  return (
    <section className="min-h-screen bg-navy-950 flex items-center justify-center px-10 py-20">
      <div className="max-w-[480px] w-full">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-px w-8 bg-gold-600" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">
            Download
          </span>
        </div>

        {isPending ? (
          <>
            <h1 className="font-display font-light text-cream-600 text-[32px] leading-tight mb-4">
              Payment pending.
            </h1>
            <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed">
              Your payment is still being verified. You'll receive an email once confirmed.
            </p>
          </>
        ) : isExpired ? (
          <>
            <h1 className="font-display font-light text-cream-600 text-[32px] leading-tight mb-4">
              Link expired.
            </h1>
            <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed mb-8">
              This download link has expired (valid for 48 hours). Please contact support to
              receive a new link.
            </p>
            <Button variant="primary" size="md" asChild>
              <Link href="/connect">Contact support</Link>
            </Button>
          </>
        ) : isMaxed ? (
          <>
            <h1 className="font-display font-light text-cream-600 text-[32px] leading-tight mb-4">
              Download limit reached.
            </h1>
            <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed mb-8">
              You've reached the maximum number of downloads for this link. Please contact
              support if you need assistance.
            </p>
            <Button variant="primary" size="md" asChild>
              <Link href="/connect">Contact support</Link>
            </Button>
          </>
        ) : (
          <>
            <h1 className="font-display font-light text-cream-600 text-[32px] leading-tight mb-3">
              Ready to download.
            </h1>
            <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed mb-2">
              {order.book.title}
            </p>
            <p className="font-body text-label-xs text-navy-500 uppercase-track mb-8">
              {3 - order.downloadCount} download{3 - order.downloadCount !== 1 ? "s" : ""} remaining ·
              Expires {order.tokenExpiresAt?.toLocaleDateString()}
            </p>
            <Button variant="primary" size="lg" asChild>
              <a href={`/api/download/${params.token}`} download>
                Download PDF
              </a>
            </Button>
          </>
        )}
      </div>
    </section>
  );
}
```

---

## STEP 9 — BOOKS COMPONENTS FOLDER

Create the subfolder:

```
src/components/sections/books/
├── BooksHero.tsx
├── BookCard.tsx
└── PurchaseForm.tsx
```

---

## STEP 10 — PAYSTACK CALLBACK ROUTE

Create `src/app/api/paystack/callback/route.ts` — handles redirect after Paystack payment:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { verifyPaystackTransaction }  from "@/lib/paystack";
import { prisma }                     from "@/lib/prisma";
import { createDownloadToken, buildDownloadUrl } from "@/lib/tokens";
import { sendDownloadEmail }          from "@/lib/email";

export async function GET(req: NextRequest) {
  const reference = req.nextUrl.searchParams.get("reference")
    || req.nextUrl.searchParams.get("trxref");

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://chinonso.me";

  if (!reference) {
    return NextResponse.redirect(`${siteUrl}/books?error=no-reference`);
  }

  try {
    const tx = await verifyPaystackTransaction(reference);

    if (tx.status === "success") {
      // Update order status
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

        if (!order.emailSent) {
          const token       = await createDownloadToken(order.id);
          const downloadUrl = buildDownloadUrl(token);
          const expiresAt   = new Date(Date.now() + 48 * 60 * 60 * 1000);
          const book        = await prisma.book.findUnique({ where: { id: order.bookId } });

          try {
            await sendDownloadEmail({
              to:          order.buyerEmail,
              buyerName:   order.buyerName,
              bookTitle:   book?.title || "Your book",
              downloadUrl,
              expiresAt,
            });
            await prisma.order.update({
              where: { id: order.id },
              data:  { emailSent: true },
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
```

---

## STEP 11 — VERIFICATION

1. Run `npx prisma db push` if schema hasn't been pushed yet
2. Run `npx prisma db seed` to create admin user and default settings
3. Run `npm run dev`
4. Open `http://localhost:3000/books` — verify books listing page renders (empty state if no books in DB yet)
5. Open `http://localhost:3000/books/dear-artist-manager` — should 404 since no books in DB; that's expected
6. Run `npm run build` — must pass clean

**To test the full flow:**
- Add a test book via Prisma Studio: `npx prisma studio`
- Create a book record with `published: true` and a valid `slug`
- Set `fileUrl` to a relative path like `test-book.pdf` and add that file to your `UPLOAD_DIR`
- Visit `/books/[your-slug]` and test the purchase form

**Paystack test mode:**
- Use test keys from your Paystack dashboard
- Use test card: `4084 0840 8408 4081`, expiry: any future date, CVV: `408`

---

## PHASE 5 COMPLETE WHEN:

- [ ] `src/lib/email.ts` — Nodemailer with Webuzo SMTP
- [ ] `src/lib/tokens.ts` — download token generation
- [ ] `src/lib/paystack.ts` — Paystack helpers
- [ ] All API routes created (orders, paystack/initialize, paystack/webhook, paystack/callback, download/[token])
- [ ] Books listing page renders with DB data
- [ ] Individual book page renders with purchase form
- [ ] PurchaseForm handles both Paystack and bank transfer flows
- [ ] Order confirmation page renders
- [ ] Download page handles all states (ready, expired, maxed, pending)
- [ ] `npm run build` passes clean

---

## IMPORTANT NOTES

**Paystack webhook** — in production, register `https://chinonso.me/api/paystack/webhook` in your Paystack dashboard under Settings → API & Webhooks. The webhook is the most reliable delivery confirmation — the callback is a fallback.

**File storage** — `book.fileUrl` in the DB stores the *filename only* (e.g. `dear-artist-manager.pdf`), not the full path. The full path is constructed in the download route using `UPLOAD_DIR` from env. This means you can move the upload directory without updating the database.

**Bank details** — the bank account details displayed in the purchase form are pulled from `SiteSetting` in the database. Add them via the admin settings panel (Phase 10) or directly via Prisma Studio for now.

**SMTP** — Nodemailer will fail silently during development if SMTP is not configured. The order will still be created. Configure Webuzo SMTP credentials in `.env` before testing email delivery.
