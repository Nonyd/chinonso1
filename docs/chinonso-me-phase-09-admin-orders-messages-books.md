# chinonso.me — Phase 9: Admin Orders, Messages & Books Management
> Cursor AI Prompt — paste this entire prompt into Cursor composer (Agent mode)

---

## CONTEXT

Phase 8 is complete. The admin shell, CMS, and writing editor are all built.

This phase builds three remaining admin modules:
1. **Orders** — view all orders, manually verify bank transfers, resend download links
2. **Messages** — inbox for contact form submissions, mark read, view full message
3. **Books** — add/edit/delete books, upload cover images and PDF files, set pricing

These are the operational modules — the ones you'll use daily to run the site.

---

## STEP 1 — ORDERS API ROUTES

Create `src/app/api/orders/[id]/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { auth }   from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createDownloadToken, buildDownloadUrl } from "@/lib/tokens";
import { sendDownloadEmail } from "@/lib/email";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const order = await prisma.order.findUnique({
    where:   { id: params.id },
    include: { book: { select: { title: true, priceNgn: true, priceUsd: true } } },
  });

  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(order);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body   = await req.json();
  const { action } = body;

  const order = await prisma.order.findUnique({
    where:   { id: params.id },
    include: { book: true },
  });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Action: verify bank transfer → mark as COMPLETED + send download email
  if (action === "verify") {
    const updated = await prisma.order.update({
      where: { id: params.id },
      data:  { paymentStatus: "COMPLETED" },
    });

    await prisma.book.update({
      where: { id: order.bookId },
      data:  { totalSales: { increment: 1 } },
    });

    // Generate download token and send email
    const token       = await createDownloadToken(params.id);
    const downloadUrl = buildDownloadUrl(token);
    const expiresAt   = new Date(Date.now() + 48 * 60 * 60 * 1000);

    try {
      await sendDownloadEmail({
        to:          order.buyerEmail,
        buyerName:   order.buyerName,
        bookTitle:   order.book.title,
        downloadUrl,
        expiresAt,
      });
      await prisma.order.update({
        where: { id: params.id },
        data:  { emailSent: true },
      });
    } catch (err) {
      console.error("Download email failed:", err);
    }

    return NextResponse.json({ success: true, status: "COMPLETED" });
  }

  // Action: resend download email
  if (action === "resend") {
    if (order.paymentStatus !== "COMPLETED") {
      return NextResponse.json(
        { error: "Cannot resend — payment not completed" },
        { status: 400 }
      );
    }

    // Generate a fresh token
    const token       = await createDownloadToken(params.id);
    const downloadUrl = buildDownloadUrl(token);
    const expiresAt   = new Date(Date.now() + 48 * 60 * 60 * 1000);

    await sendDownloadEmail({
      to:          order.buyerEmail,
      buyerName:   order.buyerName,
      bookTitle:   order.book.title,
      downloadUrl,
      expiresAt,
    });

    return NextResponse.json({ success: true, action: "resent" });
  }

  // Action: mark as failed / refunded
  if (action === "mark_failed" || action === "mark_refunded") {
    const status = action === "mark_failed" ? "FAILED" : "REFUNDED";
    await prisma.order.update({
      where: { id: params.id },
      data:  { paymentStatus: status as any },
    });
    return NextResponse.json({ success: true, status });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
```

---

## STEP 2 — MESSAGES API ROUTES

Create `src/app/api/messages/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { auth }   from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const messages = await prisma.message.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(messages);
}
```

Create `src/app/api/messages/[id]/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { auth }   from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { read } = await req.json();

  const message = await prisma.message.update({
    where: { id: params.id },
    data:  { read: Boolean(read) },
  });

  return NextResponse.json(message);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.message.delete({ where: { id: params.id } });
  return NextResponse.json({ deleted: true });
}
```

---

## STEP 3 — BOOKS API ROUTES

Create `src/app/api/books/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { auth }   from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z }      from "zod";
import slugify     from "slugify";

const bookSchema = z.object({
  title:       z.string().min(3),
  description: z.string().min(10),
  excerpt:     z.string().optional(),
  coverImage:  z.string().optional(),
  fileUrl:     z.string().min(1, "PDF file is required"),
  priceNgn:    z.number().positive(),
  priceUsd:    z.number().positive(),
  published:   z.boolean().default(false),
  featured:    z.boolean().default(false),
});

export async function GET(_req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const books = await prisma.book.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { orders: true } } },
  });

  return NextResponse.json(books);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body   = await req.json();
  const parsed = bookSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { title, description, excerpt, coverImage, fileUrl, priceNgn, priceUsd, published, featured } = parsed.data;

  let slug   = slugify(title, { lower: true, strict: true });
  let exists = await prisma.book.findUnique({ where: { slug } });
  let attempt = 0;
  while (exists) {
    attempt++;
    slug  = `${slugify(title, { lower: true, strict: true })}-${attempt}`;
    exists = await prisma.book.findUnique({ where: { slug } });
  }

  const book = await prisma.book.create({
    data: {
      title, slug, description,
      excerpt:    excerpt    || null,
      coverImage: coverImage || null,
      fileUrl,
      priceNgn, priceUsd,
      published, featured,
    },
  });

  return NextResponse.json(book, { status: 201 });
}
```

Create `src/app/api/books/[id]/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { auth }   from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z }      from "zod";

const updateSchema = z.object({
  title:       z.string().min(3).optional(),
  description: z.string().min(10).optional(),
  excerpt:     z.string().optional().nullable(),
  coverImage:  z.string().optional().nullable(),
  fileUrl:     z.string().optional(),
  priceNgn:    z.number().positive().optional(),
  priceUsd:    z.number().positive().optional(),
  published:   z.boolean().optional(),
  featured:    z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body   = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  const book = await prisma.book.update({
    where: { id: params.id },
    data:  parsed.data,
  });

  return NextResponse.json(book);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Don't delete if there are completed orders
  const completedOrders = await prisma.order.count({
    where: { bookId: params.id, paymentStatus: "COMPLETED" },
  });

  if (completedOrders > 0) {
    return NextResponse.json(
      { error: `Cannot delete — ${completedOrders} completed order(s) reference this book. Unpublish instead.` },
      { status: 409 }
    );
  }

  await prisma.book.delete({ where: { id: params.id } });
  return NextResponse.json({ deleted: true });
}
```

---

## STEP 4 — ORDERS ADMIN PAGE

Update `src/app/admin/orders/page.tsx`:

```tsx
import { prisma }        from "@/lib/prisma";
import { OrdersManager } from "@/components/admin/OrdersManager";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { book: { select: { title: true } } },
  });

  return <OrdersManager orders={orders} />;
}
```

Create `src/components/admin/OrdersManager.tsx`:

```tsx
"use client";

import { useState } from "react";
import { Button }   from "@/components/ui/Button";
import { formatDate, formatPriceNGN, formatPriceUSD } from "@/lib/utils";
import { cn }       from "@/lib/utils";

type PaymentStatus = "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";

interface Order {
  id:              string;
  buyerName:       string;
  buyerEmail:      string;
  currency:        string;
  amountPaid:      number;
  paymentMethod:   string;
  paymentStatus:   PaymentStatus;
  paystackRef:     string | null;
  bankTransferRef: string | null;
  emailSent:       boolean;
  downloadCount:   number;
  notes:           string | null;
  createdAt:       Date;
  book: { title: string };
}

const statusColors: Record<PaymentStatus, string> = {
  PENDING:   "text-yellow-400 bg-yellow-950 border-yellow-800",
  COMPLETED: "text-green-400 bg-green-950 border-green-800",
  FAILED:    "text-red-400 bg-red-950 border-red-800",
  REFUNDED:  "text-navy-300 bg-navy-800 border-navy-600",
};

type FilterStatus = "all" | PaymentStatus;

export function OrdersManager({ orders: initialOrders }: { orders: Order[] }) {
  const [orders,     setOrders]     = useState(initialOrders);
  const [filter,     setFilter]     = useState<FilterStatus>("all");
  const [selected,   setSelected]   = useState<Order | null>(null);
  const [actionLoad, setActionLoad] = useState<string | null>(null);
  const [feedback,   setFeedback]   = useState<Record<string, string>>({});

  const filtered = filter === "all"
    ? orders
    : orders.filter((o) => o.paymentStatus === filter);

  const counts = {
    all:       orders.length,
    PENDING:   orders.filter((o) => o.paymentStatus === "PENDING").length,
    COMPLETED: orders.filter((o) => o.paymentStatus === "COMPLETED").length,
    FAILED:    orders.filter((o) => o.paymentStatus === "FAILED").length,
    REFUNDED:  orders.filter((o) => o.paymentStatus === "REFUNDED").length,
  };

  async function doAction(orderId: string, action: string) {
    setActionLoad(orderId + action);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method:  "PATCH",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");

      if (action === "verify") {
        setOrders((prev) =>
          prev.map((o) => o.id === orderId ? { ...o, paymentStatus: "COMPLETED", emailSent: true } : o)
        );
        setSelected((s) => s?.id === orderId ? { ...s, paymentStatus: "COMPLETED", emailSent: true } : s);
        setFeedback((f) => ({ ...f, [orderId]: "Verified. Download email sent." }));
      } else if (action === "resend") {
        setFeedback((f) => ({ ...f, [orderId]: "Download email resent." }));
      } else if (action === "mark_failed") {
        setOrders((prev) =>
          prev.map((o) => o.id === orderId ? { ...o, paymentStatus: "FAILED" } : o)
        );
        setSelected((s) => s?.id === orderId ? { ...s, paymentStatus: "FAILED" } : s);
      }
    } catch (err: any) {
      setFeedback((f) => ({ ...f, [orderId]: `Error: ${err.message}` }));
    } finally {
      setActionLoad(null);
      setTimeout(() => setFeedback((f) => { const n = { ...f }; delete n[orderId]; return n; }), 4000);
    }
  }

  return (
    <div className="max-w-screen-xl space-y-6">

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {(["all", "PENDING", "COMPLETED", "FAILED", "REFUNDED"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={cn(
              "font-body text-label-xs uppercase-track px-4 py-2 border border-half transition-colors duration-150",
              filter === s
                ? "border-gold-600 text-gold-600 bg-navy-800"
                : "border-navy-600 text-navy-400 hover:text-cream-600"
            )}
          >
            {s === "all" ? "All" : s.charAt(0) + s.slice(1).toLowerCase()}
            <span className="ml-2 text-navy-600">
              {counts[s]}
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">

        {/* Orders table */}
        <div className="bg-navy-900 border border-half border-navy-600">
          {filtered.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-body text-body-sm text-navy-500">No orders in this category.</p>
            </div>
          ) : (
            <div className="divide-y divide-navy-600">
              {/* Header */}
              <div className="grid grid-cols-[1fr_120px_100px_120px] gap-3 px-5 py-3">
                {["Buyer / Book", "Amount", "Status", "Date"].map((h) => (
                  <span key={h} className="font-body text-label-xs text-navy-500 uppercase-track">{h}</span>
                ))}
              </div>
              {filtered.map((order) => (
                <button
                  key={order.id}
                  onClick={() => setSelected(selected?.id === order.id ? null : order)}
                  className={cn(
                    "w-full text-left grid grid-cols-[1fr_120px_100px_120px] gap-3 px-5 py-4 hover:bg-navy-800 transition-colors duration-150",
                    selected?.id === order.id && "bg-navy-800 border-l-2 border-gold-600"
                  )}
                >
                  <div>
                    <p className="font-body text-body-sm text-cream-600 truncate">{order.buyerName}</p>
                    <p className="font-body text-label-xs text-navy-500 uppercase-track mt-0.5 truncate">
                      {order.book.title}
                    </p>
                  </div>
                  <span className="font-display text-[16px] font-light text-gold-600 self-center">
                    {order.currency === "NGN"
                      ? formatPriceNGN(order.amountPaid)
                      : formatPriceUSD(order.amountPaid)}
                  </span>
                  <span className={cn(
                    "self-center font-body text-label-xs uppercase-track px-2 py-1 border border-half inline-flex items-center gap-1.5",
                    statusColors[order.paymentStatus]
                  )}>
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                    {order.paymentStatus === "COMPLETED" ? "Done" : order.paymentStatus.charAt(0) + order.paymentStatus.slice(1).toLowerCase()}
                  </span>
                  <span className="font-body text-label-xs text-navy-500 uppercase-track self-center">
                    {formatDate(order.createdAt, "MMM d, yyyy")}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Order detail panel */}
        {selected ? (
          <div className="bg-navy-900 border border-half border-navy-600 p-6 space-y-5 h-fit sticky top-24">
            <div className="flex items-center justify-between">
              <span className="font-body text-label-xs text-gold-600 uppercase-track">Order detail</span>
              <button
                onClick={() => setSelected(null)}
                className="font-body text-label-xs text-navy-500 uppercase-track hover:text-cream-600"
              >
                Close
              </button>
            </div>

            {/* Details */}
            <div className="space-y-3 pb-5 border-b border-half border-navy-600">
              {[
                { label: "Name",    value: selected.buyerName               },
                { label: "Email",   value: selected.buyerEmail              },
                { label: "Book",    value: selected.book.title              },
                { label: "Amount",  value: `${selected.currency === "NGN" ? formatPriceNGN(selected.amountPaid) : formatPriceUSD(selected.amountPaid)} (${selected.currency})` },
                { label: "Method",  value: selected.paymentMethod === "PAYSTACK" ? "Paystack" : "Bank Transfer" },
                { label: "Status",  value: selected.paymentStatus           },
                { label: "Downloads", value: String(selected.downloadCount) },
                { label: "Email sent", value: selected.emailSent ? "Yes" : "No" },
                ...(selected.paystackRef    ? [{ label: "Paystack ref",  value: selected.paystackRef    }] : []),
                ...(selected.bankTransferRef ? [{ label: "Transfer ref", value: selected.bankTransferRef }] : []),
                ...(selected.notes          ? [{ label: "Notes",        value: selected.notes          }] : []),
              ].map(({ label, value }) => (
                <div key={label} className="grid grid-cols-[100px_1fr] gap-3">
                  <span className="font-body text-label-xs text-navy-500 uppercase-track">{label}</span>
                  <span className="font-body text-body-sm text-cream-600 break-all">{value}</span>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="space-y-2">
              {feedback[selected.id] && (
                <p className="font-body text-body-sm text-green-400">{feedback[selected.id]}</p>
              )}

              {selected.paymentStatus === "PENDING" && (
                <>
                  <Button
                    variant="primary"
                    size="sm"
                    loading={actionLoad === selected.id + "verify"}
                    onClick={() => doAction(selected.id, "verify")}
                    className="w-full"
                  >
                    Verify & send download link
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    loading={actionLoad === selected.id + "mark_failed"}
                    onClick={() => doAction(selected.id, "mark_failed")}
                    className="w-full"
                  >
                    Mark as failed
                  </Button>
                </>
              )}

              {selected.paymentStatus === "COMPLETED" && (
                <Button
                  variant="outline"
                  size="sm"
                  loading={actionLoad === selected.id + "resend"}
                  onClick={() => doAction(selected.id, "resend")}
                  className="w-full"
                >
                  Resend download email
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-navy-900 border border-half border-navy-600 p-6 flex items-center justify-center h-48">
            <p className="font-body text-body-sm text-navy-500">Select an order to view details</p>
          </div>
        )}
      </div>
    </div>
  );
}
```

---

## STEP 5 — MESSAGES ADMIN PAGE

Update `src/app/admin/messages/page.tsx`:

```tsx
import { prisma }          from "@/lib/prisma";
import { MessagesManager } from "@/components/admin/MessagesManager";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const messages = await prisma.message.findMany({
    orderBy: { createdAt: "desc" },
  });

  return <MessagesManager messages={messages} />;
}
```

Create `src/components/admin/MessagesManager.tsx`:

```tsx
"use client";

import { useState } from "react";
import { Button }   from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";
import { cn }       from "@/lib/utils";

const INQUIRY_LABELS: Record<string, string> = {
  GENERAL:       "General",
  SPEAKING:      "Speaking",
  CONSULTING:    "Consulting",
  PRESS:         "Press",
  COLLABORATION: "Collaboration",
  OTHER:         "Other",
};

interface Message {
  id:          string;
  name:        string;
  email:       string;
  subject:     string | null;
  inquiryType: string;
  body:        string;
  read:        boolean;
  createdAt:   Date;
}

type FilterType = "all" | "unread" | string;

export function MessagesManager({ messages: initialMessages }: { messages: Message[] }) {
  const [messages,  setMessages]  = useState(initialMessages);
  const [selected,  setSelected]  = useState<Message | null>(null);
  const [filter,    setFilter]    = useState<FilterType>("all");
  const [deleting,  setDeleting]  = useState<string | null>(null);

  const filtered = messages.filter((m) => {
    if (filter === "unread") return !m.read;
    if (filter !== "all")    return m.inquiryType === filter;
    return true;
  });

  const unreadCount = messages.filter((m) => !m.read).length;

  async function markRead(id: string, read: boolean) {
    await fetch(`/api/messages/${id}`, {
      method:  "PATCH",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ read }),
    });
    setMessages((prev) => prev.map((m) => m.id === id ? { ...m, read } : m));
    if (selected?.id === id) setSelected((s) => s ? { ...s, read } : s);
  }

  async function handleSelect(message: Message) {
    setSelected(message);
    if (!message.read) await markRead(message.id, true);
  }

  async function deleteMessage(id: string) {
    if (!confirm("Delete this message? This cannot be undone.")) return;
    setDeleting(id);
    await fetch(`/api/messages/${id}`, { method: "DELETE" });
    setMessages((prev) => prev.filter((m) => m.id !== id));
    if (selected?.id === id) setSelected(null);
    setDeleting(null);
  }

  return (
    <div className="max-w-screen-xl space-y-6">

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter("all")}
          className={cn(
            "font-body text-label-xs uppercase-track px-4 py-2 border border-half transition-colors duration-150",
            filter === "all" ? "border-gold-600 text-gold-600 bg-navy-800" : "border-navy-600 text-navy-400 hover:text-cream-600"
          )}
        >
          All <span className="ml-1 text-navy-600">{messages.length}</span>
        </button>
        <button
          onClick={() => setFilter("unread")}
          className={cn(
            "font-body text-label-xs uppercase-track px-4 py-2 border border-half transition-colors duration-150",
            filter === "unread" ? "border-gold-600 text-gold-600 bg-navy-800" : "border-navy-600 text-navy-400 hover:text-cream-600"
          )}
        >
          Unread
          {unreadCount > 0 && (
            <span className="ml-2 bg-gold-600 text-navy-700 text-[9px] font-medium px-1.5 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </button>
        {Object.keys(INQUIRY_LABELS).map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={cn(
              "font-body text-label-xs uppercase-track px-4 py-2 border border-half transition-colors duration-150",
              filter === type ? "border-gold-600 text-gold-600 bg-navy-800" : "border-navy-600 text-navy-400 hover:text-cream-600"
            )}
          >
            {INQUIRY_LABELS[type]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-0.5 min-h-[500px]">

        {/* Message list */}
        <div className="bg-navy-900 border border-half border-navy-600 divide-y divide-navy-600 overflow-y-auto" style={{ maxHeight: "70vh" }}>
          {filtered.length === 0 ? (
            <div className="py-16 text-center px-6">
              <p className="font-body text-body-sm text-navy-500">No messages here.</p>
            </div>
          ) : (
            filtered.map((msg) => (
              <button
                key={msg.id}
                onClick={() => handleSelect(msg)}
                className={cn(
                  "w-full text-left px-5 py-4 hover:bg-navy-800 transition-colors duration-150",
                  selected?.id === msg.id && "bg-navy-800 border-l-2 border-gold-600",
                  !msg.read && "border-l-2 border-gold-600"
                )}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className={cn(
                    "font-body text-body-sm truncate",
                    msg.read ? "text-navy-300 font-light" : "text-cream-600 font-medium"
                  )}>
                    {msg.name}
                  </span>
                  <span className="font-body text-label-xs text-navy-600 uppercase-track shrink-0">
                    {formatDate(msg.createdAt, "MMM d")}
                  </span>
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-body text-label-xs text-gold-600 uppercase-track">
                    {INQUIRY_LABELS[msg.inquiryType]}
                  </span>
                </div>
                <p className="font-body text-body-sm text-navy-500 truncate">
                  {msg.subject || msg.body.slice(0, 60)}
                </p>
              </button>
            ))
          )}
        </div>

        {/* Message detail */}
        {selected ? (
          <div className="bg-navy-900 border border-half border-navy-600 p-8 space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-6 border-b border-half border-navy-600">
              <div>
                <h2 className="font-display font-light text-cream-600 text-[22px] leading-tight mb-1">
                  {selected.subject || selected.name}
                </h2>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-body text-label-xs text-gold-600 uppercase-track">
                    {INQUIRY_LABELS[selected.inquiryType]}
                  </span>
                  <span className="font-body text-label-xs text-navy-500 uppercase-track">
                    {formatDate(selected.createdAt, "MMMM d, yyyy · h:mm a")}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => markRead(selected.id, !selected.read)}
                >
                  Mark {selected.read ? "unread" : "read"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => deleteMessage(selected.id)}
                  loading={deleting === selected.id}
                  className="border-red-800 text-red-500 hover:border-red-600"
                >
                  Delete
                </Button>
              </div>
            </div>

            {/* Sender info */}
            <div className="grid grid-cols-2 gap-4 pb-6 border-b border-half border-navy-600">
              <div>
                <p className="font-body text-label-xs text-navy-500 uppercase-track mb-1">From</p>
                <p className="font-body text-body-sm text-cream-600">{selected.name}</p>
              </div>
              <div>
                <p className="font-body text-label-xs text-navy-500 uppercase-track mb-1">Email</p>
                <a
                  href={`mailto:${selected.email}`}
                  className="font-body text-body-sm text-gold-600 hover:text-gold-500 transition-colors"
                >
                  {selected.email}
                </a>
              </div>
            </div>

            {/* Body */}
            <div>
              <p className="font-body text-label-xs text-navy-500 uppercase-track mb-3">Message</p>
              <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed whitespace-pre-wrap">
                {selected.body}
              </p>
            </div>

            {/* Reply button */}
            <div className="pt-2">
              <a
                href={`mailto:${selected.email}?subject=Re: ${selected.subject || "Your message"}`}
                className="inline-flex items-center gap-3 font-body text-label-xs text-gold-600 uppercase-track border border-half border-gold-600 px-5 py-3 hover:bg-navy-800 transition-colors duration-150"
              >
                Reply via email
                <span className="h-px w-4 bg-gold-600 inline-block" aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : (
          <div className="bg-navy-900 border border-half border-navy-600 flex items-center justify-center">
            <p className="font-body text-body-sm text-navy-500">Select a message to read it</p>
          </div>
        )}
      </div>
    </div>
  );
}
```

---

## STEP 6 — BOOKS ADMIN PAGE

Update `src/app/admin/books/page.tsx`:

```tsx
import { prisma }       from "@/lib/prisma";
import { BooksManager } from "@/components/admin/BooksManager";

export const dynamic = "force-dynamic";

export default async function AdminBooksPage() {
  const books = await prisma.book.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { orders: { where: { paymentStatus: "COMPLETED" } } } } },
  });

  return <BooksManager books={books} />;
}
```

Create `src/components/admin/BooksManager.tsx`:

```tsx
"use client";

import { useState }   from "react";
import Image          from "next/image";
import { Button }     from "@/components/ui/Button";
import { formatPriceNGN, formatPriceUSD } from "@/lib/utils";
import { cn }         from "@/lib/utils";

interface Book {
  id:          string;
  title:       string;
  slug:        string;
  description: string;
  excerpt:     string | null;
  coverImage:  string | null;
  fileUrl:     string;
  priceNgn:    number;
  priceUsd:    number;
  published:   boolean;
  featured:    boolean;
  totalSales:  number;
  _count:      { orders: number };
}

type ViewMode = "list" | "new" | "edit";

const inputClass = "w-full bg-navy-950 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500";

export function BooksManager({ books: initialBooks }: { books: Book[] }) {
  const [books,    setBooks]    = useState(initialBooks);
  const [view,     setView]     = useState<ViewMode>("list");
  const [editing,  setEditing]  = useState<Book | null>(null);
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState("");
  const [uploading, setUploading] = useState<"cover" | "pdf" | null>(null);

  // Form state
  const emptyForm = {
    title: "", description: "", excerpt: "", coverImage: "",
    fileUrl: "", priceNgn: "", priceUsd: "",
    published: false, featured: false,
  };
  const [form, setForm] = useState(emptyForm);

  function openNew() {
    setForm(emptyForm);
    setEditing(null);
    setView("new");
    setError("");
  }

  function openEdit(book: Book) {
    setForm({
      title:       book.title,
      description: book.description,
      excerpt:     book.excerpt ?? "",
      coverImage:  book.coverImage ?? "",
      fileUrl:     book.fileUrl,
      priceNgn:    String(book.priceNgn),
      priceUsd:    String(book.priceUsd),
      published:   book.published,
      featured:    book.featured,
    });
    setEditing(book);
    setView("edit");
    setError("");
  }

  async function uploadFile(file: File, type: "cover" | "pdf") {
    setUploading(type);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("type", type === "pdf" ? "BOOK_FILE" : "IMAGE");

    const res  = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(null);

    if (!res.ok) { setError(data.error || "Upload failed"); return; }

    if (type === "cover") setForm((f) => ({ ...f, coverImage: data.url }));
    if (type === "pdf")   setForm((f) => ({ ...f, fileUrl: data.relPath }));
  }

  async function handleSave() {
    setError("");
    setSaving(true);

    const payload = {
      title:       form.title,
      description: form.description,
      excerpt:     form.excerpt || undefined,
      coverImage:  form.coverImage || undefined,
      fileUrl:     form.fileUrl,
      priceNgn:    parseFloat(form.priceNgn),
      priceUsd:    parseFloat(form.priceUsd),
      published:   form.published,
      featured:    form.featured,
    };

    try {
      if (view === "new") {
        const res  = await fetch("/api/books", {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to create book");
        setBooks((prev) => [data, ...prev]);
        setView("list");
      } else if (editing) {
        const res  = await fetch(`/api/books/${editing.id}`, {
          method:  "PATCH",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to update book");
        setBooks((prev) => prev.map((b) => b.id === editing.id ? { ...b, ...data } : b));
        setView("list");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(book: Book) {
    const res = await fetch(`/api/books/${book.id}`, {
      method:  "PATCH",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ published: !book.published }),
    });
    if (res.ok) {
      setBooks((prev) => prev.map((b) => b.id === book.id ? { ...b, published: !book.published } : b));
    }
  }

  async function deleteBook(book: Book) {
    if (!confirm(`Delete "${book.title}"? This cannot be undone.`)) return;
    const res  = await fetch(`/api/books/${book.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) { alert(data.error); return; }
    setBooks((prev) => prev.filter((b) => b.id !== book.id));
  }

  // FORM VIEW
  if (view === "new" || view === "edit") {
    return (
      <div className="max-w-[760px] space-y-6">
        <div className="flex items-center justify-between pb-5 border-b border-half border-navy-600">
          <h2 className="font-body text-body-lg font-medium text-cream-600">
            {view === "new" ? "Add new book" : `Edit: ${editing?.title}`}
          </h2>
          <Button variant="outline" size="sm" onClick={() => setView("list")}>
            Cancel
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">Title</label>
            <input type="text" value={form.title} onChange={(e) => setForm(f => ({...f, title: e.target.value}))} placeholder="Book title" className={inputClass} />
          </div>

          <div className="md:col-span-2">
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">Description</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm(f => ({...f, description: e.target.value}))} placeholder="Full description" className={cn(inputClass, "resize-none")} />
          </div>

          <div className="md:col-span-2">
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">Excerpt <span className="text-navy-600">(optional)</span></label>
            <textarea rows={2} value={form.excerpt} onChange={(e) => setForm(f => ({...f, excerpt: e.target.value}))} placeholder="Short excerpt for listings" className={cn(inputClass, "resize-none")} />
          </div>

          <div>
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">Price (NGN)</label>
            <input type="number" value={form.priceNgn} onChange={(e) => setForm(f => ({...f, priceNgn: e.target.value}))} placeholder="5000" className={inputClass} />
          </div>

          <div>
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">Price (USD)</label>
            <input type="number" value={form.priceUsd} onChange={(e) => setForm(f => ({...f, priceUsd: e.target.value}))} placeholder="4" className={inputClass} />
          </div>

          {/* Cover image upload */}
          <div>
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">Cover image</label>
            <div className="space-y-2">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0], "cover")}
                className="hidden"
                id="cover-upload"
              />
              <label
                htmlFor="cover-upload"
                className={cn("block font-body text-label-xs uppercase-track px-4 py-3 border border-half border-navy-600 text-navy-400 hover:border-navy-400 cursor-pointer text-center transition-colors",
                  uploading === "cover" && "opacity-50")}
              >
                {uploading === "cover" ? "Uploading…" : "Upload cover image"}
              </label>
              {form.coverImage && (
                <p className="font-body text-label-xs text-green-400 uppercase-track truncate">✓ {form.coverImage.split("/").pop()}</p>
              )}
            </div>
          </div>

          {/* PDF upload */}
          <div>
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">PDF file <span className="text-red-500">*</span></label>
            <div className="space-y-2">
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0], "pdf")}
                className="hidden"
                id="pdf-upload"
              />
              <label
                htmlFor="pdf-upload"
                className={cn("block font-body text-label-xs uppercase-track px-4 py-3 border border-half border-navy-600 text-navy-400 hover:border-navy-400 cursor-pointer text-center transition-colors",
                  uploading === "pdf" && "opacity-50")}
              >
                {uploading === "pdf" ? "Uploading…" : "Upload PDF"}
              </label>
              {form.fileUrl && (
                <p className="font-body text-label-xs text-green-400 uppercase-track truncate">✓ {form.fileUrl.split("/").pop()}</p>
              )}
            </div>
          </div>

          {/* Toggles */}
          <div className="md:col-span-2 flex items-center gap-8">
            {[
              { label: "Published",     key: "published" as const },
              { label: "Featured",      key: "featured"  as const },
            ].map((toggle) => (
              <label key={toggle.key} className="flex items-center gap-3 cursor-pointer">
                <button
                  type="button"
                  role="switch"
                  aria-checked={form[toggle.key] as boolean}
                  onClick={() => setForm((f) => ({ ...f, [toggle.key]: !f[toggle.key] }))}
                  className={cn(
                    "relative w-10 h-5 rounded-full transition-colors duration-200",
                    (form[toggle.key] as boolean) ? "bg-gold-600" : "bg-navy-600"
                  )}
                >
                  <span className={cn("absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200",
                    (form[toggle.key] as boolean) ? "translate-x-5" : "translate-x-0")} />
                </button>
                <span className="font-body text-body-sm text-navy-300">{toggle.label}</span>
              </label>
            ))}
          </div>
        </div>

        {error && <p className="font-body text-body-sm text-red-400">{error}</p>}

        <div className="pt-2">
          <Button variant="primary" size="md" loading={saving} onClick={handleSave}>
            {view === "new" ? "Add book" : "Save changes"}
          </Button>
        </div>
      </div>
    );
  }

  // LIST VIEW
  return (
    <div className="max-w-screen-lg space-y-6">
      <div className="flex items-center justify-between">
        <p className="font-body text-label-xs text-navy-500 uppercase-track">
          {books.length} {books.length === 1 ? "book" : "books"}
        </p>
        <Button variant="primary" size="sm" onClick={openNew}>Add book</Button>
      </div>

      {books.length === 0 ? (
        <div className="bg-navy-900 border border-half border-navy-600 py-16 text-center">
          <p className="font-body text-body-sm text-navy-500 mb-4">No books yet.</p>
          <Button variant="outline" size="sm" onClick={openNew}>Add your first book</Button>
        </div>
      ) : (
        <div className="bg-navy-900 border border-half border-navy-600 divide-y divide-navy-600">
          {/* Header */}
          <div className="grid grid-cols-[60px_1fr_120px_120px_80px_140px] gap-4 px-6 py-3">
            {["Cover", "Title", "NGN", "USD", "Sales", "Actions"].map((h) => (
              <span key={h} className="font-body text-label-xs text-navy-500 uppercase-track">{h}</span>
            ))}
          </div>
          {books.map((book) => (
            <div key={book.id} className="grid grid-cols-[60px_1fr_120px_120px_80px_140px] gap-4 px-6 py-4 items-center hover:bg-navy-800 transition-colors duration-150">
              {/* Cover thumbnail */}
              <div className="w-12 h-16 bg-navy-800 border border-half border-navy-600 relative overflow-hidden">
                {book.coverImage && (
                  <Image src={book.coverImage} alt={book.title} fill className="object-cover" sizes="48px" />
                )}
              </div>

              {/* Title */}
              <div>
                <p className="font-body text-body-sm text-cream-600 truncate">{book.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={cn("font-body text-label-xs uppercase-track", book.published ? "text-green-400" : "text-navy-500")}>
                    {book.published ? "Live" : "Draft"}
                  </span>
                  {book.featured && <span className="font-body text-label-xs text-gold-600 uppercase-track">· Featured</span>}
                </div>
              </div>

              <span className="font-body text-body-sm text-cream-600">{formatPriceNGN(book.priceNgn)}</span>
              <span className="font-body text-body-sm text-cream-600">{formatPriceUSD(book.priceUsd)}</span>
              <span className="font-body text-body-sm text-navy-400">{book._count.orders}</span>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-wrap">
                <button onClick={() => openEdit(book)} className="font-body text-label-xs text-navy-400 uppercase-track hover:text-gold-600 transition-colors">Edit</button>
                <span className="text-navy-600">·</span>
                <button onClick={() => togglePublish(book)} className="font-body text-label-xs text-navy-400 uppercase-track hover:text-cream-600 transition-colors">
                  {book.published ? "Unpublish" : "Publish"}
                </button>
                <span className="text-navy-600">·</span>
                <button onClick={() => deleteBook(book)} className="font-body text-label-xs text-red-600 uppercase-track hover:text-red-400 transition-colors">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
```

---

## STEP 7 — VERIFICATION

1. Run `npm run dev`
2. Sign in to `/admin`

**Test orders:**
- Go to `/admin/orders`
- If no orders exist: create a test order via Prisma Studio
- Select a PENDING order → click "Verify & send download link"
- Verify status changes to COMPLETED
- If SMTP configured: verify download email arrives

**Test messages:**
- Go to `/admin/messages`
- Submit a test message via `/connect`
- Reload messages — new message appears with unread indicator
- Select message — body appears in detail panel, marked as read
- Test reply link opens mail client
- Test delete

**Test books:**
- Go to `/admin/books`
- Click "Add book" — form opens
- Fill in title, description, prices
- Upload a test PDF (any PDF file)
- Upload a test cover image
- Toggle "Published" on
- Click "Add book" — book appears in list
- Visit `/books` on public site — book appears
- Visit `/books/[slug]` — purchase form renders with correct price

3. Run `npm run build` — must pass clean

---

## PHASE 9 COMPLETE WHEN:

- [ ] `/admin/orders` — order list with filter tabs, detail panel, verify/resend actions
- [ ] `/admin/messages` — message inbox with unread indicators, detail view, reply link, delete
- [ ] `/admin/books` — book list with add/edit/delete, file upload for cover and PDF
- [ ] All API routes auth-protected
- [ ] Bank transfer verify action marks order COMPLETED and sends download email
- [ ] Resend action generates fresh download token and sends email
- [ ] Book publish/unpublish toggles correctly on public site
- [ ] `npm run build` passes clean

---

## NOTES

**Orders filter** — the tab counts update optimistically when you verify or mark failed. A full page refresh re-fetches from DB if counts seem off.

**Messages reply** — the "Reply via email" button opens the user's mail client with a pre-filled `mailto:` link. This is intentional — replies come from your personal email, not from the site. Direct and human.

**Book deletion guard** — the DELETE route refuses to delete a book that has completed orders referencing it, to protect order history. The error message tells you to unpublish instead. Deletion only works on books with zero completed orders.

**File uploads** — cover images land in `UPLOAD_DIR/images/`, PDFs in `UPLOAD_DIR/books/`. The `fileUrl` stored in the DB for books is the relative path (`books/filename.pdf`), not the full server path. The download route constructs the full path at runtime using `UPLOAD_DIR`.
