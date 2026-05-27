# chinonso.me — Phase 10: Settings, Media Library, CMS Wiring + Webuzo Deployment
> Cursor AI Prompt — paste this entire prompt into Cursor composer (Agent mode)

---

## CONTEXT

Phases 1–9 are complete. This is the final phase. It covers:

1. **Settings panel** (`/admin/settings`) — SMTP, Paystack keys, bank details, social links, SEO, password change
2. **Media library** (`/admin/media`) — view/delete all uploaded files
3. **Analytics** (`/admin/analytics`) — built-in page views and sales charts
4. **CMS wiring** — public pages read live content from `PageContent` DB table
5. **Home page dynamic data** — wire LatestWriting and BooksPreview to DB
6. **SEO** — sitemap, robots.txt, OG images
7. **Webuzo deployment** — complete production setup prompt

---

## STEP 1 — SETTINGS API

Create `src/app/api/settings/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { auth }   from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z }      from "zod";
import bcrypt     from "bcryptjs";

export async function GET(_req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const settings = await prisma.siteSetting.findMany({
    orderBy: { key: "asc" },
  });

  // Never expose SMTP password or Paystack secret key in GET response
  const safe = settings.map((s) => ({
    ...s,
    value: ["smtpPassword", "paystackSecretKey"].includes(s.key) ? "" : s.value,
  }));

  return NextResponse.json(safe);
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  if (!Array.isArray(body)) {
    return NextResponse.json({ error: "Expected array" }, { status: 400 });
  }

  const results = await Promise.all(
    body.map(async (item: { key: string; value: string }) => {
      if (!item.key) return null;
      // Don't overwrite sensitive values with empty strings
      if (["smtpPassword", "paystackSecretKey"].includes(item.key) && !item.value) {
        return null;
      }
      return prisma.siteSetting.upsert({
        where:  { key: item.key },
        update: { value: item.value },
        create: { key: item.key, value: item.value },
      });
    })
  );

  return NextResponse.json({ updated: results.filter(Boolean).length });
}
```

Create `src/app/api/settings/password/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { auth }   from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt     from "bcryptjs";
import { z }      from "zod";

const schema = z.object({
  currentPassword: z.string().min(6),
  newPassword:     z.string().min(8, "New password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: "Passwords do not match",
  path:    ["confirmPassword"],
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body   = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const valid = await bcrypt.compare(parsed.data.currentPassword, user.password);
  if (!valid) {
    return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
  }

  const hashed = await bcrypt.hash(parsed.data.newPassword, 12);
  await prisma.user.update({
    where: { id: user.id },
    data:  { password: hashed },
  });

  return NextResponse.json({ success: true });
}
```

---

## STEP 2 — SETTINGS ADMIN PAGE

Update `src/app/admin/settings/page.tsx`:

```tsx
import { prisma }        from "@/lib/prisma";
import { SettingsPanel } from "@/components/admin/SettingsPanel";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const settings = await prisma.siteSetting.findMany({
    orderBy: { key: "asc" },
  });

  const map: Record<string, string> = {};
  settings.forEach((s) => { map[s.key] = s.value; });

  return <SettingsPanel settings={map} />;
}
```

Create `src/components/admin/SettingsPanel.tsx`:

```tsx
"use client";

import { useState }  from "react";
import { Button }    from "@/components/ui/Button";
import { cn }        from "@/lib/utils";

type Tab = "smtp" | "payment" | "social" | "seo" | "password";

interface SettingsPanelProps {
  settings: Record<string, string>;
}

const inputClass = "w-full bg-navy-950 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500";

export function SettingsPanel({ settings: initial }: SettingsPanelProps) {
  const [tab,     setTab]     = useState<Tab>("smtp");
  const [values,  setValues]  = useState<Record<string, string>>(initial);
  const [saving,  setSaving]  = useState(false);
  const [saved,   setSaved]   = useState(false);
  const [error,   setError]   = useState("");

  // Password change state
  const [pwForm,   setPwForm]   = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg,    setPwMsg]    = useState("");

  function set(key: string, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    setError("");

    const payload = Object.entries(values).map(([key, value]) => ({ key, value }));

    try {
      const res = await fetch("/api/settings", {
        method:  "PUT",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Save failed");
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordChange() {
    setPwSaving(true);
    setPwMsg("");

    try {
      const res  = await fetch("/api/settings/password", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(pwForm),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = typeof data.error === "object"
          ? Object.values(data.error).flat().join(", ")
          : data.error;
        throw new Error(msg);
      }
      setPwMsg("Password changed successfully.");
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err: any) {
      setPwMsg(err.message);
    } finally {
      setPwSaving(false);
    }
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "smtp",     label: "Email (SMTP)" },
    { key: "payment",  label: "Payment"      },
    { key: "social",   label: "Social links" },
    { key: "seo",      label: "SEO"          },
    { key: "password", label: "Password"     },
  ];

  return (
    <div className="max-w-[720px] space-y-6">

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-half border-navy-600 pb-4">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "font-body text-label-xs uppercase-track px-4 py-2 border border-half transition-colors duration-150",
              tab === t.key
                ? "border-gold-600 text-gold-600 bg-navy-800"
                : "border-navy-600 text-navy-400 hover:text-cream-600"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* SMTP */}
      {tab === "smtp" && (
        <div className="space-y-5">
          <p className="font-body text-body-sm text-navy-400 leading-relaxed">
            Configure your Webuzo SMTP settings for outgoing email (order confirmations, download links, contact notifications).
          </p>
          {[
            { key: "smtpHost",     label: "SMTP host",     placeholder: "mail.chinonso.me",     type: "text"     },
            { key: "smtpPort",     label: "SMTP port",     placeholder: "587",                  type: "text"     },
            { key: "smtpUser",     label: "SMTP username", placeholder: "noreply@chinonso.me",  type: "email"    },
            { key: "smtpPassword", label: "SMTP password", placeholder: "Leave blank to keep current", type: "password" },
          ].map((field) => (
            <div key={field.key}>
              <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">{field.label}</label>
              <input
                type={field.type}
                value={values[field.key] ?? ""}
                onChange={(e) => set(field.key, e.target.value)}
                placeholder={field.placeholder}
                className={inputClass}
                autoComplete="off"
              />
            </div>
          ))}
        </div>
      )}

      {/* Payment */}
      {tab === "payment" && (
        <div className="space-y-5">
          <p className="font-body text-body-sm text-navy-400 leading-relaxed">
            Paystack API keys and bank transfer details. Changes take effect immediately.
          </p>
          {[
            { key: "paystackPublicKey",  label: "Paystack public key",  placeholder: "pk_live_…",  type: "text"     },
            { key: "paystackSecretKey",  label: "Paystack secret key",  placeholder: "Leave blank to keep current", type: "password" },
            { key: "bankName",           label: "Bank name",            placeholder: "e.g. Zenith Bank", type: "text" },
            { key: "bankAccountName",    label: "Account name",         placeholder: "Okafor Chinonso Daniel", type: "text" },
            { key: "bankAccountNumber",  label: "Account number",       placeholder: "0123456789",  type: "text"     },
          ].map((field) => (
            <div key={field.key}>
              <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">{field.label}</label>
              <input
                type={field.type}
                value={values[field.key] ?? ""}
                onChange={(e) => set(field.key, e.target.value)}
                placeholder={field.placeholder}
                className={inputClass}
                autoComplete="off"
              />
            </div>
          ))}
        </div>
      )}

      {/* Social */}
      {tab === "social" && (
        <div className="space-y-5">
          <p className="font-body text-body-sm text-navy-400 leading-relaxed">
            Social media links. Leave blank to hide from the connect page.
          </p>
          {[
            { key: "twitterUrl",   label: "Twitter / X URL",  placeholder: "https://twitter.com/yourhandle"   },
            { key: "instagramUrl", label: "Instagram URL",     placeholder: "https://instagram.com/yourhandle" },
            { key: "linkedinUrl",  label: "LinkedIn URL",      placeholder: "https://linkedin.com/in/yourprofile" },
            { key: "facebookUrl",  label: "Facebook URL",      placeholder: "https://facebook.com/yourpage"    },
          ].map((field) => (
            <div key={field.key}>
              <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">{field.label}</label>
              <input
                type="url"
                value={values[field.key] ?? ""}
                onChange={(e) => set(field.key, e.target.value)}
                placeholder={field.placeholder}
                className={inputClass}
              />
            </div>
          ))}
        </div>
      )}

      {/* SEO */}
      {tab === "seo" && (
        <div className="space-y-5">
          <p className="font-body text-body-sm text-navy-400 leading-relaxed">
            Default SEO metadata. Used as fallback when page-specific meta is not set.
          </p>
          {[
            { key: "siteTitle",    label: "Site title",       placeholder: "Chinonso Daniel",             type: "text"     },
            { key: "siteTagline",  label: "Tagline",          placeholder: "Faith. Industry. Legacy.",    type: "text"     },
            { key: "contactEmail", label: "Contact email",    placeholder: "hello@chinonso.me",           type: "email"    },
          ].map((field) => (
            <div key={field.key}>
              <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">{field.label}</label>
              <input
                type={field.type ?? "text"}
                value={values[field.key] ?? ""}
                onChange={(e) => set(field.key, e.target.value)}
                placeholder={field.placeholder}
                className={inputClass}
              />
            </div>
          ))}
        </div>
      )}

      {/* Password */}
      {tab === "password" && (
        <div className="space-y-5">
          <p className="font-body text-body-sm text-navy-400 leading-relaxed">
            Change your admin password. Use a strong password of at least 8 characters.
          </p>
          {[
            { key: "currentPassword", label: "Current password" },
            { key: "newPassword",     label: "New password"     },
            { key: "confirmPassword", label: "Confirm password" },
          ].map((field) => (
            <div key={field.key}>
              <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">{field.label}</label>
              <input
                type="password"
                value={pwForm[field.key as keyof typeof pwForm]}
                onChange={(e) => setPwForm((f) => ({ ...f, [field.key]: e.target.value }))}
                placeholder="••••••••"
                className={inputClass}
                autoComplete="new-password"
              />
            </div>
          ))}
          {pwMsg && (
            <p className={cn("font-body text-body-sm", pwMsg.includes("success") ? "text-green-400" : "text-red-400")}>
              {pwMsg}
            </p>
          )}
          <Button variant="primary" size="md" loading={pwSaving} onClick={handlePasswordChange}>
            Change password
          </Button>
        </div>
      )}

      {/* Save (not shown on password tab) */}
      {tab !== "password" && (
        <div className="flex items-center gap-4 pt-4 border-t border-half border-navy-600">
          <Button variant="primary" size="md" loading={saving} onClick={handleSave}>
            Save settings
          </Button>
          {saved && <p className="font-body text-body-sm text-green-400">Saved.</p>}
          {error && <p className="font-body text-body-sm text-red-400">{error}</p>}
        </div>
      )}
    </div>
  );
}
```

---

## STEP 3 — MEDIA LIBRARY

Update `src/app/admin/media/page.tsx`:

```tsx
import { prisma }        from "@/lib/prisma";
import { MediaLibrary }  from "@/components/admin/MediaLibrary";

export const dynamic = "force-dynamic";

export default async function MediaPage() {
  const files = await prisma.mediaFile.findMany({
    orderBy: { createdAt: "desc" },
  });

  return <MediaLibrary files={files} />;
}
```

Create `src/app/api/media/[id]/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { auth }   from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import path       from "path";
import fs         from "fs";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const file = await prisma.mediaFile.findUnique({ where: { id: params.id } });
  if (!file) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Delete physical file
  try {
    const uploadDir = process.env.UPLOAD_DIR || "/home/chinonso/uploads";
    // Extract relative path from URL
    const baseUrl   = process.env.UPLOAD_BASE_URL || "https://chinonso.me/uploads";
    const relPath   = file.url.replace(baseUrl + "/", "");
    const filePath  = path.join(uploadDir, relPath);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (err) {
    console.error("File delete error:", err);
  }

  await prisma.mediaFile.delete({ where: { id: params.id } });
  return NextResponse.json({ deleted: true });
}
```

Create `src/components/admin/MediaLibrary.tsx`:

```tsx
"use client";

import { useState }  from "react";
import Image         from "next/image";
import { Button }    from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";
import { cn }        from "@/lib/utils";

interface MediaFile {
  id:           string;
  filename:     string;
  originalName: string;
  mimeType:     string;
  size:         number;
  url:          string;
  type:         string;
  createdAt:    Date;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024)        return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type Filter = "all" | "IMAGE" | "DOCUMENT" | "BOOK_FILE";

export function MediaLibrary({ files: initialFiles }: { files: MediaFile[] }) {
  const [files,    setFiles]    = useState(initialFiles);
  const [filter,   setFilter]   = useState<Filter>("all");
  const [copying,  setCopying]  = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const filtered = filter === "all" ? files : files.filter((f) => f.type === filter);

  async function copyUrl(url: string, id: string) {
    await navigator.clipboard.writeText(url);
    setCopying(id);
    setTimeout(() => setCopying(null), 2000);
  }

  async function deleteFile(id: string) {
    if (!confirm("Delete this file? It will be removed from the server.")) return;
    setDeleting(id);
    const res = await fetch(`/api/media/${id}`, { method: "DELETE" });
    if (res.ok) {
      setFiles((prev) => prev.filter((f) => f.id !== id));
    }
    setDeleting(null);
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);

    const fd = new FormData();
    fd.append("file", file);
    fd.append("type", file.type === "application/pdf" ? "DOCUMENT" : "IMAGE");

    const res  = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(false);

    if (res.ok) {
      // Reload to get the new file in the list
      window.location.reload();
    }
  }

  return (
    <div className="max-w-screen-xl space-y-6">

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          {(["all", "IMAGE", "DOCUMENT", "BOOK_FILE"] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "font-body text-label-xs uppercase-track px-4 py-2 border border-half transition-colors duration-150",
                filter === f ? "border-gold-600 text-gold-600 bg-navy-800" : "border-navy-600 text-navy-400 hover:text-cream-600"
              )}
            >
              {f === "all" ? `All (${files.length})` : f === "BOOK_FILE" ? "Book files" : f.charAt(0) + f.slice(1).toLowerCase() + "s"}
            </button>
          ))}
        </div>

        {/* Upload */}
        <div>
          <input type="file" id="media-upload" className="hidden" accept="image/*,.pdf" onChange={handleUpload} />
          <label htmlFor="media-upload">
            <Button variant="primary" size="sm" loading={uploading} asChild>
              <span className="cursor-pointer">{uploading ? "Uploading…" : "Upload file"}</span>
            </Button>
          </label>
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="bg-navy-900 border border-half border-navy-600 py-16 text-center">
          <p className="font-body text-body-sm text-navy-500">No files here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {filtered.map((file) => {
            const isImage = file.type === "IMAGE";
            return (
              <div
                key={file.id}
                className="group bg-navy-900 border border-half border-navy-600 hover:border-navy-400 transition-colors duration-150 overflow-hidden"
              >
                {/* Thumbnail */}
                <div className="aspect-square bg-navy-800 relative overflow-hidden">
                  {isImage ? (
                    <Image
                      src={file.url}
                      alt={file.originalName}
                      fill
                      className="object-cover object-center"
                      sizes="200px"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <span className="font-body text-label-xs text-navy-500 uppercase-track">PDF</span>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-3 space-y-2">
                  <p className="font-body text-label-xs text-navy-400 truncate" title={file.originalName}>
                    {file.originalName}
                  </p>
                  <p className="font-body text-label-xs text-navy-600 uppercase-track">
                    {formatBytes(file.size)} · {formatDate(file.createdAt, "MMM d")}
                  </p>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyUrl(file.url, file.id)}
                      className="font-body text-label-xs text-navy-400 uppercase-track hover:text-gold-600 transition-colors"
                    >
                      {copying === file.id ? "Copied!" : "Copy URL"}
                    </button>
                    <span className="text-navy-600">·</span>
                    <button
                      onClick={() => deleteFile(file.id)}
                      disabled={deleting === file.id}
                      className="font-body text-label-xs text-red-600 uppercase-track hover:text-red-400 transition-colors disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
```

---

## STEP 4 — ANALYTICS PAGE

Update `src/app/admin/analytics/page.tsx`:

```tsx
import { prisma }         from "@/lib/prisma";
import { AnalyticsDash }  from "@/components/admin/AnalyticsDash";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalViews,
    recentViews,
    topPosts,
    salesByDay,
    totalRevNgn,
    totalRevUsd,
  ] = await Promise.all([
    prisma.pageView.count(),
    prisma.pageView.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    prisma.post.findMany({
      where:   { published: true },
      orderBy: { views: "desc" },
      take:    10,
      select:  { title: true, slug: true, views: true, category: true },
    }),
    prisma.order.groupBy({
      by:     ["createdAt"],
      where:  { paymentStatus: "COMPLETED", createdAt: { gte: thirtyDaysAgo } },
      _count: { id: true },
      _sum:   { amountPaid: true },
    }),
    prisma.order.aggregate({
      where: { paymentStatus: "COMPLETED", currency: "NGN" },
      _sum:  { amountPaid: true },
    }),
    prisma.order.aggregate({
      where: { paymentStatus: "COMPLETED", currency: "USD" },
      _sum:  { amountPaid: true },
    }),
  ]);

  return (
    <AnalyticsDash
      totalViews={totalViews}
      recentViews={recentViews}
      topPosts={topPosts}
      totalRevNgn={totalRevNgn._sum.amountPaid ?? 0}
      totalRevUsd={totalRevUsd._sum.amountPaid ?? 0}
    />
  );
}
```

Create `src/components/admin/AnalyticsDash.tsx`:

```tsx
"use client";

import { formatPriceNGN, formatPriceUSD } from "@/lib/utils";
import { formatCategory } from "@/lib/categories";
import { AdminStatCard }  from "@/components/admin/AdminStatCard";
import Link               from "next/link";

interface Props {
  totalViews:  number;
  recentViews: number;
  topPosts:    { title: string; slug: string; views: number; category: string }[];
  totalRevNgn: number;
  totalRevUsd: number;
}

export function AnalyticsDash({ totalViews, recentViews, topPosts, totalRevNgn, totalRevUsd }: Props) {
  return (
    <div className="max-w-screen-lg space-y-8">

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <AdminStatCard label="Total page views"  value={totalViews.toLocaleString()}  sub="All time"    />
        <AdminStatCard label="Views (30 days)"   value={recentViews.toLocaleString()} sub="Last 30 days" />
        <AdminStatCard label="Revenue NGN"       value={formatPriceNGN(totalRevNgn)}  sub="All time" accent />
        <AdminStatCard label="Revenue USD"       value={formatPriceUSD(totalRevUsd)}  sub="All time" accent />
      </div>

      {/* Top posts */}
      <div className="bg-navy-900 border border-half border-navy-600">
        <div className="px-6 py-4 border-b border-half border-navy-600">
          <h2 className="font-body text-body-sm font-medium text-cream-600">Top posts by views</h2>
        </div>
        {topPosts.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="font-body text-body-sm text-navy-500">No posts published yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-navy-600">
            {topPosts.map((post, i) => (
              <div key={post.slug} className="px-6 py-4 grid grid-cols-[32px_1fr_120px_100px] gap-4 items-center">
                <span className="font-display text-[18px] font-light text-navy-600">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <Link
                    href={`/writing/${post.slug}`}
                    target="_blank"
                    className="font-body text-body-sm text-cream-600 hover:text-gold-600 transition-colors truncate block"
                  >
                    {post.title}
                  </Link>
                </div>
                <span className="font-body text-label-xs text-navy-500 uppercase-track">
                  {formatCategory(post.category)}
                </span>
                <span className="font-body text-body-sm text-gold-600 text-right">
                  {post.views.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="font-body text-label-xs text-navy-600 uppercase-track">
        Page view data is collected from all public page visits. View counts on posts
        are tracked per visit via the ViewTracker component.
      </p>
    </div>
  );
}
```

---

## STEP 5 — CMS WIRING (PUBLIC PAGES READ FROM DB)

Create `src/lib/content.ts` — helper to fetch CMS content:

```typescript
import { prisma } from "@/lib/prisma";
import { cache }  from "react";

// React cache() ensures this is deduplicated within a single request
export const getPageContent = cache(async (page: string) => {
  const rows = await prisma.pageContent.findMany({
    where: { page },
  });

  const map: Record<string, Record<string, string>> = {};
  rows.forEach((r) => {
    if (!map[r.section]) map[r.section] = {};
    map[r.section][r.key] = r.value;
  });

  return map;
});

// Get a single value with a fallback default
export function getContent(
  content: Record<string, Record<string, string>>,
  section: string,
  key: string,
  fallback = ""
): string {
  return content[section]?.[key] || fallback;
}
```

Update `src/app/(public)/page.tsx` to read hero content from DB:

```tsx
import { WelcomeScreen }   from "@/components/sections/WelcomeScreen";
import { HeroSection }     from "@/components/sections/HeroSection";
import { AboutSnapshot }   from "@/components/sections/AboutSnapshot";
import { BooksPreview }    from "@/components/sections/BooksPreview";
import { LatestWriting }   from "@/components/sections/LatestWriting";
import { PressFeatures }   from "@/components/sections/PressFeatures";
import { ContactCTA }      from "@/components/sections/ContactCTA";
import { prisma }          from "@/lib/prisma";
import { getPageContent, getContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [content, books, posts] = await Promise.all([
    getPageContent("home"),
    prisma.book.findMany({
      where:   { published: true },
      orderBy: { createdAt: "asc" },
      take:    2,
    }),
    prisma.post.findMany({
      where:   { published: true },
      orderBy: { publishedAt: "desc" },
      take:    3,
      select: {
        id: true, title: true, slug: true, excerpt: true,
        coverImage: true, category: true, published: true,
        featured: true, readingTime: true, views: true, publishedAt: true,
      },
    }),
  ]);

  const heroHeadline = getContent(content, "hero", "headline", "Faith. Industry. Legacy.");
  const heroSubtext  = getContent(content, "hero", "subtext",
    "Founder of SonsHub Media. A decade building the Nigerian gospel music industry — managing artists, writing books, and building platforms that outlast the moment."
  );

  return (
    <>
      <WelcomeScreen
        imageSrc="/images/chinonso-welcome.jpg"
        imageAlt="Chinonso Daniel"
      />
      <HeroSection
        headline={heroHeadline}
        subtext={heroSubtext}
        imageSrc="/images/chinonso-hero.jpg"
        imageAlt="Chinonso Daniel — Founder, SonsHub Media"
      />
      <AboutSnapshot />
      <BooksPreview    books={books} />
      <LatestWriting   posts={posts} />
      <PressFeatures />
      <ContactCTA />
    </>
  );
}
```

Update `BooksPreview` to accept a `books` prop (replace hardcoded data):

```tsx
// src/components/sections/BooksPreview.tsx
// Change the component signature to:
interface BooksPreviewProps {
  books: {
    id: string; title: string; slug: string; description: string;
    excerpt: string | null; coverImage: string | null;
    priceNgn: number; priceUsd: number; featured: boolean;
  }[];
}

export function BooksPreview({ books }: BooksPreviewProps) {
  // Replace the static `books` array with the `books` prop
  // Map the same card structure — replace `book.priceNgn` etc. with the prop values
  // Replace book.tag with a static "Digital Book" label
  // Keep all the same JSX structure from Phase 3
}
```

Update `LatestWriting` to accept a `posts` prop (replace hardcoded data):

```tsx
// src/components/sections/LatestWriting.tsx
// Change the component signature to:
interface LatestWritingProps {
  posts: PostWithMeta[];
}

export function LatestWriting({ posts }: LatestWritingProps) {
  // Replace the static `posts` array with the `posts` prop
  // Use PostCard with variant="compact" for each post
  // Keep same section structure
}
```

---

## STEP 6 — PAGE VIEW TRACKING

Add a lightweight page view tracker to the public layout:

Create `src/components/layout/PageViewTracker.tsx`:

```tsx
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    // Fire and forget
    fetch("/api/pageviews", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ path: pathname }),
    }).catch(() => {});
  }, [pathname]);

  return null;
}
```

Create `src/app/api/pageviews/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { path } = await req.json();
    await prisma.pageView.create({
      data: {
        path:      path || "/",
        referrer:  req.headers.get("referer")   || null,
        userAgent: req.headers.get("user-agent") || null,
      },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false });
  }
}
```

Add `PageViewTracker` to the public layout:

```tsx
// src/app/(public)/layout.tsx
import { Navbar }           from "@/components/layout/Navbar";
import { Footer }           from "@/components/layout/Footer";
import { PageViewTracker }  from "@/components/layout/PageViewTracker";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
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

## STEP 7 — SITEMAP + ROBOTS

Create `src/app/sitemap.ts`:

```typescript
import { MetadataRoute } from "next";
import { prisma }        from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://chinonso.me";

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl,             lastModified: new Date(), changeFrequency: "weekly",  priority: 1.0 },
    { url: `${siteUrl}/about`,  lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/books`,  lastModified: new Date(), changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/writing`,lastModified: new Date(), changeFrequency: "weekly",  priority: 0.8 },
    { url: `${siteUrl}/connect`,lastModified: new Date(), changeFrequency: "yearly",  priority: 0.5 },
  ];

  const [books, posts] = await Promise.all([
    prisma.book.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    prisma.post.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
  ]);

  const bookRoutes: MetadataRoute.Sitemap = books.map((b) => ({
    url:          `${siteUrl}/books/${b.slug}`,
    lastModified: b.updatedAt,
    changeFrequency: "monthly",
    priority:     0.7,
  }));

  const postRoutes: MetadataRoute.Sitemap = posts.map((p) => ({
    url:          `${siteUrl}/writing/${p.slug}`,
    lastModified: p.updatedAt,
    changeFrequency: "monthly",
    priority:     0.7,
  }));

  return [...staticRoutes, ...bookRoutes, ...postRoutes];
}
```

Create `src/app/robots.ts`:

```typescript
import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://chinonso.me";

  return {
    rules: [
      {
        userAgent: "*",
        allow:     "/",
        disallow:  ["/admin/", "/api/", "/order/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
```

---

## STEP 8 — FINAL BUILD CHECK

Before deployment, run:

```bash
npm run build
```

Expected output:
- No TypeScript errors
- No ESLint errors
- All routes compile
- Sitemap and robots routes appear in output

---

## STEP 9 — WEBUZO DEPLOYMENT

Run each of these steps on your Webuzo VPS server. This assumes you have SSH access and Node.js 18+ installed.

### 9a. Server preparation

```bash
# SSH into your server
ssh user@your-server-ip

# Install Node.js 20 (if not already installed)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Install PostgreSQL (if not already running)
sudo apt-get install -y postgresql postgresql-contrib

# Create the database
sudo -u postgres psql
CREATE USER chinonso_user WITH PASSWORD 'your-strong-password';
CREATE DATABASE chinonso_me OWNER chinonso_user;
GRANT ALL PRIVILEGES ON DATABASE chinonso_me TO chinonso_user;
\q
```

### 9b. Project setup

```bash
# Create app directory
sudo mkdir -p /var/www/chinonso-me
sudo chown $USER:$USER /var/www/chinonso-me

# Clone your repository
git clone https://github.com/yourusername/chinonso-me.git /var/www/chinonso-me
cd /var/www/chinonso-me

# Install dependencies
npm install

# Create production .env
nano .env
```

### 9c. Production .env (paste and fill in values)

```env
# Database
DATABASE_URL="postgresql://chinonso_user:your-strong-password@localhost:5432/chinonso_me"

# NextAuth
NEXTAUTH_SECRET="generate-with: openssl rand -base64 32"
NEXTAUTH_URL="https://chinonso.me"

# Paystack
PAYSTACK_SECRET_KEY="sk_live_your_key"
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY="pk_live_your_key"

# Email (Webuzo SMTP)
SMTP_HOST="mail.chinonso.me"
SMTP_PORT="587"
SMTP_USER="noreply@chinonso.me"
SMTP_PASSWORD="your-email-password"
EMAIL_FROM="noreply@chinonso.me"

# File storage
UPLOAD_DIR="/var/www/chinonso-me/uploads"
UPLOAD_BASE_URL="https://chinonso.me/uploads"

# App
NEXT_PUBLIC_SITE_URL="https://chinonso.me"
NEXT_PUBLIC_SITE_NAME="Chinonso Daniel"
```

### 9d. Database setup

```bash
# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push

# Seed the database (creates admin user + default settings)
npx prisma db seed

# IMPORTANT: Change admin password immediately after first login
```

### 9e. Create upload directory

```bash
mkdir -p /var/www/chinonso-me/uploads/images
mkdir -p /var/www/chinonso-me/uploads/books
chmod 755 /var/www/chinonso-me/uploads
```

### 9f. Build and start

```bash
# Build the production app
npm run build

# Start with PM2
pm2 start npm --name "chinonso-me" -- start

# Save PM2 config (auto-restart on server reboot)
pm2 save
pm2 startup

# Check it's running
pm2 status
pm2 logs chinonso-me
```

### 9g. Nginx configuration

Create `/etc/nginx/sites-available/chinonso.me`:

```nginx
server {
    listen 80;
    server_name chinonso.me www.chinonso.me;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name chinonso.me www.chinonso.me;

    # SSL — managed by Certbot / Let's Encrypt
    ssl_certificate     /etc/letsencrypt/live/chinonso.me/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/chinonso.me/privkey.pem;
    include             /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam         /etc/letsencrypt/ssl-dhparams.pem;

    # Security headers
    add_header X-Frame-Options         "SAMEORIGIN"            always;
    add_header X-Content-Type-Options  "nosniff"               always;
    add_header Referrer-Policy         "strict-origin"         always;
    add_header X-XSS-Protection        "1; mode=block"         always;

    # Serve uploaded files directly (images/PDFs are served by Next.js download route, not nginx)
    # Only images are served as static files — PDFs go through the Next.js API
    location /uploads/images/ {
        alias /var/www/chinonso-me/uploads/images/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # Block direct access to book PDFs — must go through /api/download/[token]
    location /uploads/books/ {
        deny all;
        return 404;
    }

    # Proxy all other requests to Next.js
    location / {
        proxy_pass         http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade $http_upgrade;
        proxy_set_header   Connection 'upgrade';
        proxy_set_header   Host $host;
        proxy_set_header   X-Real-IP $remote_addr;
        proxy_set_header   X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable the site
sudo ln -s /etc/nginx/sites-available/chinonso.me /etc/nginx/sites-enabled/

# Test nginx config
sudo nginx -t

# Install Certbot and get SSL certificate
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d chinonso.me -d www.chinonso.me

# Reload nginx
sudo systemctl reload nginx
```

### 9h. GitHub webhook auto-deploy

Create `/var/www/chinonso-me/deploy.sh`:

```bash
#!/bin/bash
set -e

cd /var/www/chinonso-me

echo "Pulling latest code..."
git pull origin main

echo "Installing dependencies..."
npm install --production=false

echo "Generating Prisma client..."
npx prisma generate

echo "Running database migrations..."
npx prisma db push

echo "Building..."
npm run build

echo "Restarting app..."
pm2 restart chinonso-me

echo "Deploy complete: $(date)"
```

```bash
chmod +x /var/www/chinonso-me/deploy.sh
```

Install a simple webhook server:

```bash
npm install -g github-webhook-handler

# Create webhook handler script
cat > /var/www/webhook.js << 'EOF'
const http    = require("http");
const handler = require("github-webhook-handler")({
  path:   "/deploy",
  secret: "your-webhook-secret",
});

http.createServer((req, res) => {
  handler(req, res, () => { res.statusCode = 404; res.end("Not found"); });
}).listen(9000);

handler.on("push", (event) => {
  if (event.payload.ref === "refs/heads/main") {
    const { exec } = require("child_process");
    exec("/var/www/chinonso-me/deploy.sh", (err, stdout, stderr) => {
      console.log(stdout);
      if (err) console.error(stderr);
    });
  }
});

console.log("Webhook server listening on port 9000");
EOF

# Start webhook server with PM2
pm2 start /var/www/webhook.js --name "webhook"
pm2 save
```

In your GitHub repository:
- Settings → Webhooks → Add webhook
- Payload URL: `https://chinonso.me:9000/deploy` (or use nginx to proxy `/webhook`)
- Content type: `application/json`
- Secret: your webhook secret
- Events: Just the push event

---

## STEP 10 — POST-LAUNCH CHECKLIST

Run through this before announcing the site is live:

**Functional**
- [ ] Visit chinonso.me — welcome screen loads, scroll transition works
- [ ] All 5 public pages load without errors
- [ ] Purchase a book with Paystack test card — confirm download email arrives
- [ ] Purchase a book with bank transfer — verify manually in admin, confirm download email
- [ ] Submit a contact form — confirm admin notification + sender confirmation arrive
- [ ] Admin login works at chinonso.me/admin/login
- [ ] Change admin password immediately

**Content**
- [ ] Replace all placeholder photos with real professional photos
- [ ] Update book prices to final amounts
- [ ] Add real book cover images
- [ ] Upload actual book PDF files via admin
- [ ] Fill in all Settings (SMTP, Paystack live keys, bank details, social links)
- [ ] Update pull quotes in AboutStory.tsx to final wording
- [ ] Review and confirm all timeline dates in CareerTimeline.tsx
- [ ] Publish at least one real blog post

**Technical**
- [ ] SSL certificate active (https works, http redirects)
- [ ] Paystack webhook registered for production URL
- [ ] Paystack live keys in Settings panel
- [ ] SMTP tested with real email delivery
- [ ] PM2 auto-restart confirmed (reboot server, check PM2 status)
- [ ] GitHub webhook deploy tested (push to main, confirm auto-deploy)

**SEO**
- [ ] Visit chinonso.me/sitemap.xml — all pages listed
- [ ] Visit chinonso.me/robots.txt — /admin/ blocked
- [ ] Submit sitemap to Google Search Console
- [ ] Add OG image (1200×630) at public/og-image.jpg and reference in root layout metadata

---

## PHASE 10 COMPLETE WHEN:

- [ ] Settings panel saves SMTP, payment, social, SEO settings
- [ ] Password change works
- [ ] Media library renders all uploaded files with copy URL and delete
- [ ] Analytics page renders view and revenue data
- [ ] Home page hero reads content from DB (with hardcoded fallbacks)
- [ ] Home page books and writing sections render live DB data
- [ ] Sitemap and robots.txt routes return correct data
- [ ] Page view tracking fires on all public pages
- [ ] `npm run build` passes clean
- [ ] App runs on Webuzo server via PM2
- [ ] Nginx serving chinonso.me with SSL
- [ ] Auto-deploy webhook working
- [ ] Post-launch checklist complete
