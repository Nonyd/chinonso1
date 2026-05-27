# chinonso.me — Phase 10 Audit: Settings Completeness + Workflow Loophole Fixes
> Cursor AI Prompt — paste this entire prompt into Cursor composer (Agent mode)

---

## CONTEXT

All 10 phases are implemented. This is a comprehensive audit pass. Read through the entire project before making any changes. The goal is to:

1. Verify every configurable value is wired to the admin Settings panel
2. Find and fix logical loopholes across all workflows
3. Harden edge cases that could break in production

Do not add features. Fix what exists.

---

## AUDIT TASK 1 — SETTINGS COMPLETENESS

### Currently in the Settings panel (5 tabs):
- SMTP: host, port, user, password
- Payment: Paystack public key, Paystack secret key, bank name, account name, account number
- Social: Twitter, Instagram, LinkedIn, Facebook
- SEO: site title, tagline, contact email
- Password: change admin password

### Missing settings — add these to the Settings panel:

**Tab: Email** — add these fields:
```
emailFrom         "From" name shown in email (default: "Chinonso Daniel")
emailReplyTo      Reply-to address for outgoing emails (default: hello@chinonso.me)
orderEmailSubject  Subject line prefix for order emails (default: "Your download:")
contactNotifyEmail  Where admin contact form notifications are sent (default: same as smtpUser)
```

**Tab: Payment** — add these fields:
```
downloadTokenExpiry   Hours before download link expires (default: "48")
downloadMaxAttempts   Max downloads per token (default: "3")
bankTransferInstructions  Custom instructions shown on bank transfer pending screen
```

**Tab: SEO** — add these fields:
```
siteDescription     Default meta description
ogImageUrl          Default Open Graph image URL
googleAnalyticsId   GA4 measurement ID (optional, injected into layout if set)
```

**New tab: Site** — general site controls:
```
maintenanceMode     "false" — if "true", show maintenance page to non-admins
welcomeImageSrc     Path to welcome screen image (default: /images/chinonso-welcome.jpg)
heroImageSrc        Path to hero section image (default: /images/chinonso-hero.jpg)
aboutImageSrc       Path to about page image (default: /images/chinonso-about.jpg)
footerTagline       Text shown in footer under logo
copyrightName       Name in footer copyright line (default: Okafor Chinonso Daniel)
```

### Implementation:

**Update `src/components/admin/SettingsPanel.tsx`** — add the new fields to their respective tabs and add the new "Site" tab.

**Update `prisma/seed.ts`** — add default values for all new settings keys:

```typescript
// Add to the defaultSettings array in seed.ts:
{ key: "emailFrom",                value: "Chinonso Daniel"                },
{ key: "emailReplyTo",             value: "hello@chinonso.me"              },
{ key: "orderEmailSubject",        value: "Your download:"                 },
{ key: "contactNotifyEmail",       value: ""                               },
{ key: "downloadTokenExpiry",      value: "48"                             },
{ key: "downloadMaxAttempts",      value: "3"                              },
{ key: "bankTransferInstructions", value: "Transfer the exact amount shown. Use your email address as the payment narration/reference to speed up verification." },
{ key: "siteDescription",         value: "Gospel music executive, founder of SonsHub Media, artist manager, web developer, and author. Based in Abuja, Nigeria." },
{ key: "ogImageUrl",              value: "/og-image.jpg"                   },
{ key: "googleAnalyticsId",       value: ""                               },
{ key: "maintenanceMode",         value: "false"                          },
{ key: "welcomeImageSrc",         value: "/images/chinonso-welcome.jpg"   },
{ key: "heroImageSrc",            value: "/images/chinonso-hero.jpg"      },
{ key: "aboutImageSrc",           value: "/images/chinonso-about.jpg"     },
{ key: "footerTagline",           value: "Gospel music executive, founder, author. Based in Abuja, Nigeria." },
{ key: "copyrightName",           value: "Okafor Chinonso Daniel"         },
```

Run `npx prisma db seed` after updating (seed uses `upsert` so it won't overwrite existing values).

---

## AUDIT TASK 2 — WIRE DYNAMIC SETTINGS INTO APPLICATION CODE

These settings are now in the DB but not yet consumed by the application. Wire them:

### 2a. Email — use DB settings in Nodemailer

Update `src/lib/email.ts` — the `sendDownloadEmail` and `sendOrderConfirmationEmail` functions currently hardcode "Chinonso Daniel" as the from name and `noreply@chinonso.me` as the reply-to. Update to read from DB settings:

```typescript
// In createTransporter() — already done
// In sendDownloadEmail() — update:
async function getEmailConfig() {
  const keys = ["emailFrom", "emailReplyTo", "smtpUser"];
  const settings = await prisma.siteSetting.findMany({ where: { key: { in: keys } } });
  const s: Record<string, string> = {};
  settings.forEach((x) => (s[x.key] = x.value));
  return {
    from:    `"${s.emailFrom || "Chinonso Daniel"}" <${s.smtpUser || "noreply@chinonso.me"}>`,
    replyTo: s.emailReplyTo || s.smtpUser || "hello@chinonso.me",
  };
}

// Use in sendMail calls:
const emailConfig = await getEmailConfig();
await transporter.sendMail({
  from:    emailConfig.from,
  replyTo: emailConfig.replyTo,
  to,
  subject: ...,
  html:    ...,
});
```

### 2b. Download token — use DB settings

Update `src/lib/tokens.ts` — `getTokenExpiry` currently hardcodes 48 hours:

```typescript
export async function getTokenExpiryFromSettings(): Promise<number> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "downloadTokenExpiry" },
    });
    return parseInt(setting?.value || "48", 10) || 48;
  } catch {
    return 48;
  }
}

export async function getMaxDownloadsFromSettings(): Promise<number> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "downloadMaxAttempts" },
    });
    return parseInt(setting?.value || "3", 10) || 3;
  } catch {
    return 3;
  }
}
```

Update `src/app/api/download/[token]/route.ts` to use `getMaxDownloadsFromSettings()` instead of the hardcoded `MAX_DOWNLOADS = 3`.

Update `createDownloadToken()` in `src/lib/tokens.ts` to use `getTokenExpiryFromSettings()`.

### 2c. Bank transfer instructions — use DB setting

Update `src/components/sections/books/PurchaseForm.tsx` — the bank transfer pending screen currently shows hardcoded instructions. Update to accept and display `bankTransferInstructions` from settings.

Update `src/app/(public)/books/[slug]/page.tsx` — fetch `bankTransferInstructions` from settings and pass to `PurchaseForm`.

### 2d. Admin contact notification email

Update `src/app/api/contact/route.ts` — `sendAdminNotification` currently sends to `process.env.SMTP_USER`. Update to check `contactNotifyEmail` setting first:

```typescript
async function getAdminNotificationEmail(): Promise<string> {
  const setting = await prisma.siteSetting.findUnique({
    where: { key: "contactNotifyEmail" },
  });
  if (setting?.value) return setting.value;
  const smtpUser = await prisma.siteSetting.findUnique({ where: { key: "smtpUser" } });
  return smtpUser?.value || process.env.SMTP_USER || "noreply@chinonso.me";
}
```

### 2e. Image paths — use DB settings on home page

Update `src/app/(public)/page.tsx` to read image paths from settings:

```typescript
const [content, books, posts, siteSettings] = await Promise.all([
  getPageContent("home"),
  prisma.book.findMany({ where: { published: true }, orderBy: { createdAt: "asc" }, take: 2 }),
  prisma.post.findMany({ ... }),
  prisma.siteSetting.findMany({
    where: { key: { in: ["welcomeImageSrc", "heroImageSrc"] } },
  }),
]);

const settingsMap: Record<string, string> = {};
siteSettings.forEach((s) => (settingsMap[s.key] = s.value));

const welcomeImage = settingsMap.welcomeImageSrc || "/images/chinonso-welcome.jpg";
const heroImage    = settingsMap.heroImageSrc    || "/images/chinonso-hero.jpg";
```

### 2f. Footer — use DB settings

Update `src/components/layout/Footer.tsx` to accept and display `footerTagline` and `copyrightName` from settings. Since Footer is a Server Component, it can fetch directly:

```typescript
// In Footer.tsx — make it async:
export async function Footer() {
  let tagline   = "Gospel music executive, founder, author. Based in Abuja, Nigeria.";
  let copyright = "Okafor Chinonso Daniel";

  try {
    const settings = await prisma.siteSetting.findMany({
      where: { key: { in: ["footerTagline", "copyrightName"] } },
    });
    settings.forEach((s) => {
      if (s.key === "footerTagline")  tagline   = s.value || tagline;
      if (s.key === "copyrightName")  copyright = s.value || copyright;
    });
  } catch { /* use defaults if DB unavailable */ }

  // Use tagline and copyright in JSX
}
```

### 2g. Google Analytics — conditional injection

Update `src/app/layout.tsx` to inject GA4 script if `googleAnalyticsId` is set:

```typescript
// In the root layout, fetch the GA ID:
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let gaId = "";
  try {
    const setting = await prisma.siteSetting.findUnique({ where: { key: "googleAnalyticsId" } });
    gaId = setting?.value || "";
  } catch {}

  return (
    <html lang="en">
      <head>
        {gaId && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
            <script dangerouslySetInnerHTML={{ __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaId}');
            `}} />
          </>
        )}
      </head>
      <body>{children}</body>
    </html>
  );
}
```

### 2h. Maintenance mode

Create `src/middleware.ts` — update the existing middleware to check maintenance mode:

```typescript
import { auth }        from "@/lib/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default auth(async (req) => {
  const { nextUrl, auth: session } = req as any;
  const isAdminPath  = nextUrl.pathname.startsWith("/admin");
  const isLoginPage  = nextUrl.pathname === "/admin/login";
  const isApiPath    = nextUrl.pathname.startsWith("/api");

  // Protect admin routes
  if (isAdminPath && !isLoginPage && !session) {
    return NextResponse.redirect(new URL("/admin/login", req.url));
  }

  // Note: maintenance mode check is best done in the public layout
  // since middleware can't easily query Postgres. Handle in layout instead.

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*"],
};
```

Add maintenance mode check to `src/app/(public)/layout.tsx`:

```typescript
import { prisma } from "@/lib/prisma";
import { auth }   from "@/lib/auth";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  // Check maintenance mode
  let maintenance = false;
  try {
    const setting = await prisma.siteSetting.findUnique({ where: { key: "maintenanceMode" } });
    maintenance = setting?.value === "true";
  } catch {}

  // If maintenance mode is on, only admins can see the site
  if (maintenance) {
    const session = await auth();
    if (!session) {
      return (
        <div className="min-h-screen bg-navy-950 flex items-center justify-center px-10">
          <div className="max-w-[480px] text-center">
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="h-px w-8 bg-gold-600" />
              <span className="font-body text-label-xs text-gold-600 uppercase-track">
                chinonso.me
              </span>
              <div className="h-px w-8 bg-gold-600" />
            </div>
            <h1 className="font-display font-light text-cream-600 text-[40px] leading-tight mb-4">
              Something is<br /><span className="italic text-gold-600">coming.</span>
            </h1>
            <p className="font-body font-light text-body-lg text-navy-300">
              The site is currently being updated. Check back soon.
            </p>
          </div>
        </div>
      );
    }
  }

  return (
    <>
      <Navbar />
      <PageViewTracker />
      <main>{children}</main>
      <Footer />
    </>
  );
}
```

---

## AUDIT TASK 3 — WORKFLOW LOOPHOLE FIXES

Read through each workflow carefully and apply all fixes below.

### LOOPHOLE 1 — Paystack webhook race condition

**Problem:** The Paystack callback (`/api/paystack/callback`) and webhook (`/api/paystack/webhook`) can both fire at nearly the same time after a successful payment. Both try to create an order or update it to COMPLETED and send the download email. This can result in the buyer receiving two download emails.

**Fix:** Add an `emailSent` guard that is set atomically. Update both the webhook and callback handlers:

```typescript
// In both /api/paystack/webhook and /api/paystack/callback
// Replace the email sending block with an atomic update:

const updated = await prisma.order.updateMany({
  where: { id: order.id, emailSent: false }, // Only update if NOT already sent
  data:  { paymentStatus: "COMPLETED", emailSent: true },
});

if (updated.count === 0) {
  // Another process already handled this order — skip email
  return NextResponse.json({ received: true });
}

// Safe to send email — this process won (atomic update)
const token       = await createDownloadToken(order.id);
const downloadUrl = buildDownloadUrl(token);
// ... rest of email sending
```

### LOOPHOLE 2 — Download token not reset on resend

**Problem:** When admin clicks "Resend download email" in the Orders panel, `createDownloadToken()` generates a new token but the previous token still exists in the DB and remains valid. A buyer who kept their original link can still download with it.

**Fix:** Update `createDownloadToken()` in `src/lib/tokens.ts` to also reset the download count:

```typescript
export async function createDownloadToken(orderId: string): Promise<string> {
  const token     = generateDownloadToken();
  const hoursFromNow = await getTokenExpiryFromSettings();
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + hoursFromNow);

  await prisma.order.update({
    where: { id: orderId },
    data:  {
      downloadToken:  token,
      tokenExpiresAt: expiresAt,
      downloadCount:  0, // Reset count on new token generation
    },
  });

  return token;
}
```

### LOOPHOLE 3 — Bank transfer order with no reference is unverifiable

**Problem:** The bank transfer flow in `PurchaseForm.tsx` makes `bankTransferRef` optional. An order can be created with no reference at all, making it very hard to match against your bank statement.

**Fix:** Make the reference field required with a clearer label. Update `PurchaseForm.tsx`:

```typescript
// In the Zod schema:
bankTransferRef: z.string().min(1, "Please enter your transfer reference or last 4 digits of your account number").optional(),
// Change to:
bankTransferRef: z.string().min(2, "Please enter at least 2 characters — e.g. last 4 digits of your account or your name"),
```

And update the form field to be required when payment method is BANK_TRANSFER:

```typescript
// In the form JSX, add required indicator and change placeholder:
{paymentMethod === "BANK_TRANSFER" && (
  <div>
    <label className="...">
      Transfer reference <span className="text-red-500">*</span>
    </label>
    <input
      {...form.register("bankTransferRef")}
      placeholder="Last 4 digits of your account number, or your name"
      required
    />
    <p className="...">
      This helps us match your transfer to your order quickly.
    </p>
  </div>
)}
```

### LOOPHOLE 4 — Expired download link has no self-service recovery

**Problem:** When a download link expires (after 48 hours), the buyer sees "Link expired. Contact support." but there is no automated way to request a new link. They have to email you manually, you have to find their order, click resend. For a $4 book this creates unnecessary friction.

**Fix:** Add a self-service link resend page. Create `src/app/(public)/order/resend/page.tsx`:

```tsx
import { ResendForm } from "@/components/sections/orders/ResendForm";

export default function ResendPage() {
  return (
    <section className="min-h-screen bg-navy-950 flex items-center justify-center px-10 py-20">
      <div className="max-w-[480px] w-full">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-px w-8 bg-gold-600" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">
            Resend download
          </span>
        </div>
        <h1 className="font-display font-light text-cream-600 text-[32px] leading-tight mb-4">
          Get a new link.
        </h1>
        <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed mb-8">
          Enter the email address you used to purchase. If an order is found, a new download
          link will be sent within a few minutes.
        </p>
        <ResendForm />
      </div>
    </section>
  );
}
```

Create `src/app/api/orders/resend/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createDownloadToken, buildDownloadUrl } from "@/lib/tokens";
import { sendDownloadEmail } from "@/lib/email";
import { z } from "zod";

// Rate limit resend requests — max 2 per email per hour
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

  // Always return success to prevent email enumeration
  // but only actually send if a completed order exists
  const orders = await prisma.order.findMany({
    where:   { buyerEmail: email, paymentStatus: "COMPLETED" },
    include: { book: true },
    orderBy: { createdAt: "desc" },
    take:    5, // In case they bought multiple books
  });

  if (orders.length > 0) {
    for (const order of orders) {
      try {
        const token       = await createDownloadToken(order.id);
        const downloadUrl = buildDownloadUrl(token);
        const expiresAt   = new Date(Date.now() + 48 * 60 * 60 * 1000);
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

  // Always return this message — prevents revealing whether email exists in DB
  return NextResponse.json({
    message: "If a purchase exists for this email, new download links have been sent.",
  });
}
```

Create `src/components/sections/orders/ResendForm.tsx` — a simple email form that POSTs to `/api/orders/resend` and shows the confirmation message.

Update the download page (`/order/download/[token]/page.tsx`) — add a link to the resend page when the token is expired or maxed:

```tsx
// In the expired and maxed states, replace "Contact support" button with:
<div className="flex flex-col gap-3">
  <Button variant="primary" size="md" asChild>
    <Link href="/order/resend">Request a new download link</Link>
  </Button>
  <Button variant="ghost" size="sm" asChild>
    <Link href="/connect">Contact support</Link>
  </Button>
</div>
```

### LOOPHOLE 5 — No CSRF protection on API routes

**Problem:** The contact form and order creation routes accept POST requests from any origin. A malicious site could submit your contact form or create spam orders using a victim's browser.

**Fix:** Add origin validation to sensitive mutation routes. Create `src/lib/csrf.ts`:

```typescript
import { NextRequest } from "next/server";

export function validateOrigin(req: NextRequest): boolean {
  const origin  = req.headers.get("origin")  || "";
  const referer = req.headers.get("referer") || "";
  const allowed = process.env.NEXT_PUBLIC_SITE_URL || "https://chinonso.me";

  return (
    origin.startsWith(allowed) ||
    referer.startsWith(allowed) ||
    // Allow in development
    origin.startsWith("http://localhost") ||
    referer.startsWith("http://localhost")
  );
}
```

Apply to `POST /api/contact` and `POST /api/orders` at the top of each handler:

```typescript
if (!validateOrigin(req)) {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
```

### LOOPHOLE 6 — Book PDF file path traversal vulnerability

**Problem:** In `src/app/api/download/[token]/route.ts`, the file path is constructed as:
```typescript
const filePath = path.join(uploadDir, order.book.fileUrl);
```
If `fileUrl` somehow contained `../../etc/passwd`, this would be a path traversal attack.

**Fix:** Sanitize the file path in the download route:

```typescript
import path from "path";

// After fetching the order:
const uploadDir     = process.env.UPLOAD_DIR || "/home/chinonso/uploads";
const rawPath       = order.book.fileUrl;

// Resolve the full path and verify it's inside uploadDir
const resolvedPath  = path.resolve(uploadDir, rawPath);
const resolvedBase  = path.resolve(uploadDir);

if (!resolvedPath.startsWith(resolvedBase + path.sep)) {
  console.error("Path traversal attempt detected:", rawPath);
  return NextResponse.json({ error: "Invalid file path" }, { status: 400 });
}

if (!fs.existsSync(resolvedPath)) {
  return NextResponse.json({ error: "File not found. Please contact support." }, { status: 404 });
}
```

### LOOPHOLE 7 — No email validation on Paystack webhook metadata

**Problem:** In `/api/paystack/webhook`, `metadata.buyerName` and `metadata.buyerEmail` come from the Paystack payload and are used directly to create an order. If these are missing or malformed, the order creation fails silently.

**Fix:** Add fallbacks and validation:

```typescript
// In the webhook handler, after verifying the signature:
const { reference, metadata, customer, amount, currency } = event.data;

const buyerEmail = customer?.email || metadata?.buyerEmail || "";
const buyerName  = metadata?.buyerName
  || `${customer?.first_name || ""} ${customer?.last_name || ""}`.trim()
  || "Unknown";

if (!buyerEmail) {
  console.error("Webhook: no buyer email in payload", event.data);
  return NextResponse.json({ received: true }); // Acknowledge but don't process
}
```

### LOOPHOLE 8 — Admin dashboard has no session expiry warning

**Problem:** NextAuth JWT sessions expire silently. The admin can be mid-edit on a post, session expires, they click save, and get a 401 with no clear message. The form state is lost.

**Fix:** Add a session expiry check to the admin layout client component. Create `src/components/admin/SessionGuard.tsx`:

```tsx
"use client";

import { useSession } from "next-auth/react";
import { useEffect }  from "react";
import { useRouter }  from "next/navigation";

export function SessionGuard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      // Session expired — redirect to login with a message
      router.push("/admin/login?expired=1");
    }
  }, [status, router]);

  return null;
}
```

Update `src/app/admin/login/page.tsx` to show a message when `?expired=1`:

```tsx
// In LoginPage, read searchParams:
export default function LoginPage({
  searchParams,
}: {
  searchParams: { expired?: string };
}) {
  return (
    <div className="min-h-screen bg-navy-950 flex items-center justify-center px-6">
      <div className="w-full max-w-[400px]">
        {/* ... existing logo ... */}

        {searchParams.expired && (
          <div className="bg-navy-800 border border-half border-gold-600 px-4 py-3 mb-4">
            <p className="font-body text-body-sm text-gold-200">
              Your session expired. Please sign in again.
            </p>
          </div>
        )}

        {/* ... existing form ... */}
      </div>
    </div>
  );
}
```

Add `SessionGuard` to the admin layout:

```tsx
// In src/app/admin/(dashboard)/layout.tsx:
import { SessionGuard } from "@/components/admin/SessionGuard";

// Inside the layout JSX, add:
<SessionGuard />
```

### LOOPHOLE 9 — Contact form has no honeypot field (bot spam)

**Problem:** The rate limiter (3/hour per IP) helps but bots can rotate IPs. A basic honeypot field stops most automated spam without adding friction for real users.

**Fix:** Add a hidden honeypot field to `ContactForm.tsx`:

```tsx
// In the form, add a hidden input that real users won't fill:
<input
  type="text"
  name="_honeypot"
  tabIndex={-1}
  autoComplete="off"
  aria-hidden="true"
  style={{ display: "none" }}
  {...form.register("_honeypot")}
/>
```

Add `_honeypot` to the Zod schema as optional:
```typescript
_honeypot: z.string().max(0, "").optional(), // Must be empty
```

In `POST /api/contact`, check the honeypot before processing:
```typescript
if (parsed.data._honeypot) {
  // Bot filled the honeypot — silently succeed without saving
  return NextResponse.json({ success: true });
}
```

### LOOPHOLE 10 — No confirmation before unpublishing a book with active orders

**Problem:** Unpublishing a book from the admin makes its `/books/[slug]` page return 404. If someone is mid-checkout (or has an unprocessed bank transfer), they can't complete the purchase.

**Fix:** In `BooksManager.tsx`, update the `togglePublish` function to warn when unpublishing:

```typescript
async function togglePublish(book: Book) {
  if (book.published) {
    // Warn before unpublishing
    const confirmed = confirm(
      `Unpublish "${book.title}"?\n\nThis will hide the book from the public site and its purchase page will return 404.\n\nPending bank transfer orders will still be visible in your Orders panel.\n\nContinue?`
    );
    if (!confirmed) return;
  }
  // ... rest of toggle logic
}
```

### LOOPHOLE 11 — Writing post editor loses content on accidental navigation

**Problem:** The Tiptap editor in `PostEditor.tsx` has no "unsaved changes" guard. If the admin accidentally clicks the browser back button or closes the tab mid-edit, all content is lost.

**Fix:** Add a `beforeunload` guard to `PostEditor.tsx`:

```typescript
// Add to PostEditor component:
const [isDirty, setIsDirty] = useState(false);

// Mark dirty on any change:
// In the Tiptap editor onUpdate:
editor = useEditor({
  // ...
  onUpdate: () => setIsDirty(true),
});

// Also mark dirty when title/excerpt/etc change:
// onChange handlers: setTitle(v); setIsDirty(true);

useEffect(() => {
  if (!isDirty) return;

  const handler = (e: BeforeUnloadEvent) => {
    e.preventDefault();
    e.returnValue = "";
  };

  window.addEventListener("beforeunload", handler);
  return () => window.removeEventListener("beforeunload", handler);
}, [isDirty]);

// Clear dirty state after successful save:
// In handleSave(), after success: setIsDirty(false);
```

### LOOPHOLE 12 — No OG image = poor social sharing

**Problem:** No Open Graph image is set anywhere. When chinonso.me links are shared on WhatsApp, Twitter, or LinkedIn they will show a blank preview — a major missed opportunity for a personal brand site.

**Fix:** Create a default OG image at `public/og-image.jpg` (1200×630px). This is a design task, not a code task — but wire it in code now.

Update `src/app/layout.tsx` metadata:

```typescript
export const metadata: Metadata = {
  // ... existing ...
  openGraph: {
    // ... existing ...
    images: [
      {
        url:    "/og-image.jpg",
        width:  1200,
        height: 630,
        alt:    "Chinonso Daniel — Gospel Executive, Author & Founder",
      },
    ],
  },
  twitter: {
    card:        "summary_large_image",
    title:       "Chinonso Daniel",
    description: "Gospel Executive, Author & Founder",
    images:      ["/og-image.jpg"],
  },
};
```

Also update individual book and post page metadata to use their cover image as OG image:

```typescript
// In /books/[slug]/page.tsx generateMetadata:
openGraph: {
  title:       book.title,
  description: book.description,
  images:      book.coverImage ? [{ url: book.coverImage, width: 1200, height: 630 }] : undefined,
},

// In /writing/[slug]/page.tsx generateMetadata:
openGraph: {
  title:       post.title,
  description: post.excerpt || post.title,
  type:        "article",
  images:      post.coverImage ? [{ url: post.coverImage, width: 1200, height: 630 }] : undefined,
},
```

---

## AUDIT TASK 4 — ADMIN SETTINGS: COMPLETE REFERENCE TABLE

After applying all changes above, the Settings panel should cover every configurable value in the application. Here is the complete reference:

| Tab | Key | Default | Used in |
|-----|-----|---------|---------|
| Email | smtpHost | — | Nodemailer transporter |
| Email | smtpPort | 587 | Nodemailer transporter |
| Email | smtpUser | — | Nodemailer auth + From address |
| Email | smtpPassword | — | Nodemailer auth |
| Email | emailFrom | Chinonso Daniel | Email "From" name |
| Email | emailReplyTo | hello@chinonso.me | Email Reply-To header |
| Email | orderEmailSubject | Your download: | Order email subject prefix |
| Email | contactNotifyEmail | — | Admin notification destination |
| Payment | paystackPublicKey | — | Frontend Paystack inline |
| Payment | paystackSecretKey | — | Backend Paystack API calls |
| Payment | bankName | — | Bank transfer UI |
| Payment | bankAccountName | — | Bank transfer UI |
| Payment | bankAccountNumber | — | Bank transfer UI |
| Payment | downloadTokenExpiry | 48 | Token generation |
| Payment | downloadMaxAttempts | 3 | Download route guard |
| Payment | bankTransferInstructions | — | Bank transfer pending screen |
| Social | twitterUrl | — | Connect page social links |
| Social | instagramUrl | — | Connect page social links |
| Social | linkedinUrl | — | Connect page social links |
| Social | facebookUrl | — | Connect page social links |
| SEO | siteTitle | Chinonso Daniel | Root metadata |
| SEO | siteTagline | Faith. Industry. Legacy. | Root metadata |
| SEO | siteDescription | — | Root metadata description |
| SEO | contactEmail | hello@chinonso.me | Footer + contact |
| SEO | ogImageUrl | /og-image.jpg | OG image fallback |
| SEO | googleAnalyticsId | — | GA4 script injection |
| Site | maintenanceMode | false | Public layout gate |
| Site | welcomeImageSrc | /images/chinonso-welcome.jpg | Home page |
| Site | heroImageSrc | /images/chinonso-hero.jpg | Home page |
| Site | aboutImageSrc | /images/chinonso-about.jpg | About page |
| Site | footerTagline | — | Footer |
| Site | copyrightName | Okafor Chinonso Daniel | Footer |

---

## VERIFICATION

After all changes:

1. `npx prisma db seed` — adds all new setting keys with defaults
2. `npm run dev`
3. Visit `/admin/settings` — verify all 5 tabs render with all new fields
4. Save settings — verify changes persist
5. Test download link expiry — change `downloadTokenExpiry` to `0.01` (about 36 seconds), purchase a book, wait, verify link expires
6. Test self-service resend at `/order/resend` with a real buyer email
7. Test maintenance mode — set to `true`, open incognito window, verify maintenance screen
8. Test honeypot — manually set `_honeypot` field value in browser console before submitting contact form, verify it succeeds silently without creating a DB record
9. `npm run build` — must pass clean

---

## PHASE COMPLETE WHEN:

- [ ] All 28+ settings keys exist in DB (via seed)
- [ ] All 5 settings tabs render correctly with new fields
- [ ] Dynamic settings consumed by application code (email, tokens, images, footer)
- [ ] All 12 workflow loopholes fixed
- [ ] Self-service resend at `/order/resend` working
- [ ] Maintenance mode functional
- [ ] Session expiry redirects to login with message
- [ ] `npm run build` passes clean
