# chinonso.me — Phase 8: Admin Dashboard Foundation + CMS
> Cursor AI Prompt — paste this entire prompt into Cursor composer (Agent mode)

---

## CONTEXT

Phases 1–7 are complete. All public pages are built and functional. This phase begins the admin dashboard — the private control centre for the entire site.

**What this phase covers:**
1. Admin login page (`/admin/login`)
2. Admin layout — sidebar navigation, top bar, protected wrapper
3. Admin dashboard home (`/admin`) — overview stats
4. CMS module (`/admin/cms`) — edit all page content (hero, about snapshot, etc.)
5. Blog post editor (`/admin/writing`) — create/edit/delete posts with Tiptap rich text
6. Media upload — images to Webuzo server storage
7. All supporting admin API routes for CMS and writing

**Admin dashboard design:**
- Darker than the public site — uses `navy-950` and `navy-900` as primary surfaces
- Gold accent for active states, notifications, and CTAs
- Sidebar navigation with icons — clean, functional, no decoration
- All forms use the same input styling as the public site (consistency)
- The dashboard feels like a tool, not a website — density over atmosphere

---

## STEP 1 — ADMIN LOGIN PAGE

Create `src/app/admin/login/page.tsx`:

```tsx
import type { Metadata } from "next";
import { LoginForm }     from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title:  "Admin Login — chinonso.me",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-navy-950 flex items-center justify-center px-6">
      <div className="w-full max-w-[400px]">
        {/* Logo */}
        <div className="text-center mb-10">
          <p className="font-display text-[22px] font-light text-cream-600 tracking-wide">
            Chinonso<span className="text-gold-600">.</span>me
          </p>
          <p className="font-body text-label-xs text-navy-500 uppercase-track mt-2">
            Admin panel
          </p>
        </div>

        <div className="bg-navy-900 border border-half border-navy-600 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-px w-6 bg-gold-600" aria-hidden="true" />
            <span className="font-body text-label-xs text-gold-600 uppercase-track">Sign in</span>
          </div>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
```

Create `src/components/admin/LoginForm.tsx`:

```tsx
"use client";

import { useState }   from "react";
import { signIn }     from "next-auth/react";
import { useRouter }  from "next/navigation";
import { Button }     from "@/components/ui/Button";

export function LoginForm() {
  const router  = useRouter();
  const [email, setEmail]     = useState("");
  const [password, setPassword] = useState("");
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const inputClass = "w-full bg-navy-950 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Invalid email or password.");
      setLoading(false);
    } else {
      router.push("/admin");
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div>
        <label htmlFor="email" className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@chinonso.me"
          required
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="password" className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
          Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
          className={inputClass}
        />
      </div>
      {error && (
        <p className="font-body text-body-sm text-red-400">{error}</p>
      )}
      <Button type="submit" variant="primary" size="md" loading={loading} className="w-full">
        Sign in
      </Button>
    </form>
  );
}
```

---

## STEP 2 — ADMIN LAYOUT

Create `src/app/admin/layout.tsx`:

```tsx
import { auth }        from "@/lib/auth";
import { redirect }    from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminTopBar }  from "@/components/admin/AdminTopBar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) redirect("/admin/login");

  return (
    <div className="min-h-screen bg-navy-950 flex">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopBar />
        <main className="flex-1 p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
```

---

## STEP 3 — ADMIN SIDEBAR

Create `src/components/admin/AdminSidebar.tsx`:

```tsx
"use client";

import Link        from "next/link";
import { usePathname } from "next/navigation";
import { cn }      from "@/lib/utils";

const navItems = [
  {
    group: "Content",
    items: [
      { href: "/admin",          label: "Dashboard",  icon: "grid"    },
      { href: "/admin/cms",      label: "Pages",      icon: "layout"  },
      { href: "/admin/writing",  label: "Writing",    icon: "edit"    },
      { href: "/admin/books",    label: "Books",      icon: "book"    },
      { href: "/admin/media",    label: "Media",      icon: "image"   },
    ],
  },
  {
    group: "Commerce",
    items: [
      { href: "/admin/orders",   label: "Orders",     icon: "package" },
      { href: "/admin/messages", label: "Messages",   icon: "mail"    },
    ],
  },
  {
    group: "System",
    items: [
      { href: "/admin/analytics", label: "Analytics", icon: "bar-chart" },
      { href: "/admin/settings",  label: "Settings",  icon: "settings"  },
    ],
  },
];

function Icon({ name }: { name: string }) {
  const icons: Record<string, JSX.Element> = {
    grid: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
        <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
      </svg>
    ),
    layout: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="3" width="18" height="18" rx="2"/>
        <path d="M3 9h18M9 21V9"/>
      </svg>
    ),
    edit: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
      </svg>
    ),
    book: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>
      </svg>
    ),
    image: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="3" width="18" height="18" rx="2"/>
        <circle cx="8.5" cy="8.5" r="1.5"/>
        <path d="M21 15l-5-5L5 21"/>
      </svg>
    ),
    package: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 2l9 4.9V17L12 22 3 17V6.9L12 2z"/><path d="M12 22V12"/><path d="M21 7l-9 5-9-5"/>
      </svg>
    ),
    mail: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
        <path d="M22 6l-10 7L2 6"/>
      </svg>
    ),
    "bar-chart": (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M18 20V10M12 20V4M6 20v-6"/>
      </svg>
    ),
    settings: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="3"/>
        <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
      </svg>
    ),
  };
  return icons[name] ?? null;
}

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-[220px] shrink-0 bg-navy-900 border-r border-half border-navy-600 flex flex-col min-h-screen">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-half border-navy-600">
        <p className="font-display text-[17px] font-light text-cream-600">
          Chinonso<span className="text-gold-600">.</span>me
        </p>
        <p className="font-body text-label-xs text-navy-500 uppercase-track mt-1">
          Admin
        </p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto" aria-label="Admin navigation">
        {navItems.map((group) => (
          <div key={group.group} className="mb-5">
            <p className="font-body text-label-xs text-navy-600 uppercase-track px-3 mb-2">
              {group.group}
            </p>
            <ul role="list" className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 transition-colors duration-150",
                        isActive
                          ? "bg-navy-800 text-gold-600 border-l-2 border-gold-600"
                          : "text-navy-400 hover:text-cream-600 hover:bg-navy-800 border-l-2 border-transparent"
                      )}
                    >
                      <Icon name={item.icon} />
                      <span className="font-body text-body-sm">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom — view site link */}
      <div className="px-3 py-4 border-t border-half border-navy-600">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-3 py-2.5 text-navy-500 hover:text-cream-600 transition-colors duration-150"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/>
            <path d="M15 3h6v6"/><path d="M10 14L21 3"/>
          </svg>
          <span className="font-body text-body-sm">View site</span>
        </a>
      </div>
    </aside>
  );
}
```

---

## STEP 4 — ADMIN TOP BAR

Create `src/components/admin/AdminTopBar.tsx`:

```tsx
"use client";

import { usePathname } from "next/navigation";
import { signOut }     from "next-auth/react";
import { Button }      from "@/components/ui/Button";

const pageTitles: Record<string, string> = {
  "/admin":            "Dashboard",
  "/admin/cms":        "Pages & Content",
  "/admin/writing":    "Writing",
  "/admin/books":      "Books",
  "/admin/orders":     "Orders",
  "/admin/messages":   "Messages",
  "/admin/media":      "Media Library",
  "/admin/analytics":  "Analytics",
  "/admin/settings":   "Settings",
};

export function AdminTopBar() {
  const pathname = usePathname();
  const title    = pageTitles[pathname] ?? "Admin";

  return (
    <header className="h-[64px] bg-navy-900 border-b border-half border-navy-600 flex items-center justify-between px-8 shrink-0">
      <h1 className="font-body text-body-lg font-medium text-cream-600">{title}</h1>
      <div className="flex items-center gap-4">
        <a
          href="/"
          target="_blank"
          className="font-body text-label-xs text-navy-400 uppercase-track hover:text-gold-600 transition-colors duration-150 hidden md:inline"
        >
          View site ↗
        </a>
        <Button
          variant="outline"
          size="sm"
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
        >
          Sign out
        </Button>
      </div>
    </header>
  );
}
```

---

## STEP 5 — DASHBOARD HOME

Update `src/app/admin/page.tsx`:

```tsx
import { prisma }      from "@/lib/prisma";
import { formatPriceNGN, formatPriceUSD } from "@/lib/utils";
import { AdminStatCard } from "@/components/admin/AdminStatCard";

export default async function AdminDashboard() {
  const [
    totalOrders,
    completedOrders,
    pendingOrders,
    totalPosts,
    publishedPosts,
    unreadMessages,
    totalBooks,
    recentOrders,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { paymentStatus: "COMPLETED" } }),
    prisma.order.count({ where: { paymentStatus: "PENDING" } }),
    prisma.post.count(),
    prisma.post.count({ where: { published: true } }),
    prisma.message.count({ where: { read: false } }),
    prisma.book.count({ where: { published: true } }),
    prisma.order.findMany({
      where:   { paymentStatus: "COMPLETED" },
      orderBy: { createdAt: "desc" },
      take:    5,
      include: { book: { select: { title: true } } },
    }),
  ]);

  // Revenue totals
  const ngnRevenue = await prisma.order.aggregate({
    where:  { paymentStatus: "COMPLETED", currency: "NGN" },
    _sum:   { amountPaid: true },
  });
  const usdRevenue = await prisma.order.aggregate({
    where:  { paymentStatus: "COMPLETED", currency: "USD" },
    _sum:   { amountPaid: true },
  });

  return (
    <div className="space-y-8 max-w-screen-xl">

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <AdminStatCard
          label="Total sales"
          value={String(completedOrders)}
          sub="Completed orders"
          accent
        />
        <AdminStatCard
          label="Revenue (NGN)"
          value={formatPriceNGN(ngnRevenue._sum.amountPaid ?? 0)}
          sub="All time"
        />
        <AdminStatCard
          label="Revenue (USD)"
          value={formatPriceUSD(usdRevenue._sum.amountPaid ?? 0)}
          sub="All time"
        />
        <AdminStatCard
          label="Pending orders"
          value={String(pendingOrders)}
          sub="Awaiting verification"
          alert={pendingOrders > 0}
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <AdminStatCard label="Published posts" value={String(publishedPosts)} sub={`${totalPosts} total`} />
        <AdminStatCard label="Unread messages" value={String(unreadMessages)} sub="In inbox" alert={unreadMessages > 0} />
        <AdminStatCard label="Published books"  value={String(totalBooks)}    sub="Available for sale" />
        <AdminStatCard label="Total orders"     value={String(totalOrders)}   sub="All time" />
      </div>

      {/* Recent orders */}
      <div className="bg-navy-900 border border-half border-navy-600">
        <div className="px-6 py-4 border-b border-half border-navy-600 flex items-center justify-between">
          <h2 className="font-body text-body-sm font-medium text-cream-600">Recent sales</h2>
          <a href="/admin/orders" className="font-body text-label-xs text-gold-600 uppercase-track hover:text-gold-500 transition-colors">
            View all
          </a>
        </div>
        {recentOrders.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="font-body text-body-sm text-navy-500">No sales yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-navy-600">
            {recentOrders.map((order) => (
              <div key={order.id} className="px-6 py-4 grid grid-cols-[1fr_auto_auto] gap-4 items-center">
                <div>
                  <p className="font-body text-body-sm text-cream-600">{order.buyerName}</p>
                  <p className="font-body text-label-xs text-navy-500 uppercase-track mt-0.5">{order.book.title}</p>
                </div>
                <span className="font-body text-label-xs text-navy-400 uppercase-track">
                  {order.currency} · {order.paymentMethod === "PAYSTACK" ? "Paystack" : "Transfer"}
                </span>
                <span className="font-display text-[18px] font-light text-gold-600">
                  {order.currency === "NGN"
                    ? formatPriceNGN(order.amountPaid)
                    : formatPriceUSD(order.amountPaid)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
```

Create `src/components/admin/AdminStatCard.tsx`:

```tsx
import { cn } from "@/lib/utils";

interface AdminStatCardProps {
  label:  string;
  value:  string;
  sub?:   string;
  accent?: boolean;
  alert?:  boolean;
}

export function AdminStatCard({ label, value, sub, accent, alert }: AdminStatCardProps) {
  return (
    <div className={cn(
      "bg-navy-900 border border-half p-5",
      accent ? "border-gold-600" : alert ? "border-red-800" : "border-navy-600"
    )}>
      <p className="font-body text-label-xs text-navy-500 uppercase-track mb-3">{label}</p>
      <p className={cn(
        "font-display font-light leading-none mb-1",
        accent ? "text-gold-600" : alert ? "text-red-400" : "text-cream-600",
        "text-[28px]"
      )}>
        {value}
      </p>
      {sub && (
        <p className="font-body text-label-xs text-navy-600 uppercase-track">{sub}</p>
      )}
    </div>
  );
}
```

---

## STEP 6 — CMS API ROUTES

Create `src/app/api/cms/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { auth }    from "@/lib/auth";
import { prisma }  from "@/lib/prisma";
import { z }       from "zod";

const updateSchema = z.object({
  page:    z.string(),
  section: z.string(),
  key:     z.string(),
  value:   z.string(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = req.nextUrl;
  const page = searchParams.get("page");

  const content = await prisma.pageContent.findMany({
    where: page ? { page } : undefined,
    orderBy: [{ page: "asc" }, { section: "asc" }],
  });

  return NextResponse.json(content);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body   = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  const { page, section, key, value } = parsed.data;

  const record = await prisma.pageContent.upsert({
    where:  { page_section_key: { page, section, key } },
    update: { value },
    create: { page, section, key, value },
  });

  return NextResponse.json(record);
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Bulk update — accepts array of { page, section, key, value }
  const body = await req.json();
  if (!Array.isArray(body)) {
    return NextResponse.json({ error: "Expected array" }, { status: 400 });
  }

  const results = await Promise.all(
    body.map(async (item: any) => {
      const parsed = updateSchema.safeParse(item);
      if (!parsed.success) return null;
      const { page, section, key, value } = parsed.data;
      return prisma.pageContent.upsert({
        where:  { page_section_key: { page, section, key } },
        update: { value },
        create: { page, section, key, value },
      });
    })
  );

  return NextResponse.json({ updated: results.filter(Boolean).length });
}
```

---

## STEP 7 — WRITING API ROUTES

Create `src/app/api/writing/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { auth }   from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z }      from "zod";
import slugify     from "slugify";
import { readingTime } from "@/lib/utils";

const postSchema = z.object({
  title:       z.string().min(3),
  excerpt:     z.string().optional(),
  content:     z.string(),
  category:    z.enum(["FAITH", "MUSIC_INDUSTRY", "TECHNOLOGY", "LIFE", "ENTREPRENEURSHIP"]),
  published:   z.boolean().default(false),
  featured:    z.boolean().default(false),
  coverImage:  z.string().optional(),
  publishedAt: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const posts = await prisma.post.findMany({
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    select: {
      id: true, title: true, slug: true, category: true,
      published: true, featured: true, views: true,
      publishedAt: true, createdAt: true, readingTime: true,
    },
  });

  return NextResponse.json(posts);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body   = await req.json();
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data", details: parsed.error.flatten() }, { status: 400 });
  }

  const { title, excerpt, content, category, published, featured, coverImage, publishedAt } = parsed.data;

  // Generate unique slug
  let slug    = slugify(title, { lower: true, strict: true });
  let exists  = await prisma.post.findUnique({ where: { slug } });
  let attempt = 0;
  while (exists) {
    attempt++;
    slug  = `${slugify(title, { lower: true, strict: true })}-${attempt}`;
    exists = await prisma.post.findUnique({ where: { slug } });
  }

  const rt   = readingTime(content);
  const post = await prisma.post.create({
    data: {
      title,
      slug,
      excerpt:     excerpt  || null,
      content,
      category:    category as any,
      published,
      featured,
      coverImage:  coverImage || null,
      readingTime: rt,
      publishedAt: published
        ? (publishedAt ? new Date(publishedAt) : new Date())
        : null,
    },
  });

  return NextResponse.json(post, { status: 201 });
}
```

Create `src/app/api/writing/[slug]/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { auth }   from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z }      from "zod";
import { readingTime } from "@/lib/utils";

const updateSchema = z.object({
  title:       z.string().min(3).optional(),
  excerpt:     z.string().optional().nullable(),
  content:     z.string().optional(),
  category:    z.enum(["FAITH", "MUSIC_INDUSTRY", "TECHNOLOGY", "LIFE", "ENTREPRENEURSHIP"]).optional(),
  published:   z.boolean().optional(),
  featured:    z.boolean().optional(),
  coverImage:  z.string().optional().nullable(),
  publishedAt: z.string().optional().nullable(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const post = await prisma.post.findUnique({ where: { slug: params.slug } });
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(post);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body   = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  const data: any = { ...parsed.data };

  if (data.content)     data.readingTime = readingTime(data.content);
  if (data.publishedAt) data.publishedAt = new Date(data.publishedAt);
  if (data.published === true && !data.publishedAt) {
    const existing = await prisma.post.findUnique({ where: { slug: params.slug } });
    if (!existing?.publishedAt) data.publishedAt = new Date();
  }

  const post = await prisma.post.update({
    where: { slug: params.slug },
    data,
  });

  return NextResponse.json(post);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.post.delete({ where: { slug: params.slug } });
  return NextResponse.json({ deleted: true });
}
```

---

## STEP 8 — MEDIA UPLOAD API

Create `src/app/api/upload/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { auth }   from "@/lib/auth";
import path       from "path";
import fs         from "fs";
import { nanoid } from "nanoid";
import { prisma } from "@/lib/prisma";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const ALLOWED_DOC_TYPES   = ["application/pdf"];
const MAX_IMAGE_SIZE = 5  * 1024 * 1024; // 5 MB
const MAX_DOC_SIZE   = 50 * 1024 * 1024; // 50 MB

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await req.formData();
    const file     = formData.get("file") as File | null;
    const type     = (formData.get("type") as string) || "IMAGE"; // IMAGE | BOOK_FILE

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const isImage   = ALLOWED_IMAGE_TYPES.includes(file.type);
    const isDoc     = ALLOWED_DOC_TYPES.includes(file.type);
    const maxSize   = isDoc ? MAX_DOC_SIZE : MAX_IMAGE_SIZE;

    if (!isImage && !isDoc) {
      return NextResponse.json(
        { error: "File type not allowed. Accepted: JPG, PNG, WebP, GIF, PDF" },
        { status: 400 }
      );
    }

    if (file.size > maxSize) {
      return NextResponse.json(
        { error: `File too large. Max size: ${isDoc ? "50MB" : "5MB"}` },
        { status: 400 }
      );
    }

    const uploadDir = process.env.UPLOAD_DIR || "/home/chinonso/uploads";
    const subDir    = isDoc ? "books" : "images";
    const fullDir   = path.join(uploadDir, subDir);

    if (!fs.existsSync(fullDir)) {
      fs.mkdirSync(fullDir, { recursive: true });
    }

    const ext      = path.extname(file.name) || (isDoc ? ".pdf" : ".jpg");
    const filename = `${nanoid(12)}${ext}`;
    const filepath = path.join(fullDir, filename);

    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(filepath, buffer);

    // Store the relative path (subDir/filename) — not the full server path
    const relPath  = `${subDir}/${filename}`;
    const baseUrl  = process.env.UPLOAD_BASE_URL || "https://chinonso.me/uploads";
    const publicUrl = `${baseUrl}/${relPath}`;

    // Save to media library
    const media = await prisma.mediaFile.create({
      data: {
        filename:     filename,
        originalName: file.name,
        mimeType:     file.type,
        size:         file.size,
        url:          publicUrl,
        type:         (type as any) || (isDoc ? "DOCUMENT" : "IMAGE"),
      },
    });

    return NextResponse.json({
      id:          media.id,
      url:         publicUrl,
      relPath,     // use this as fileUrl for books
      filename,
      originalName: file.name,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
```

---

## STEP 9 — CMS ADMIN PAGE

Update `src/app/admin/cms/page.tsx`:

```tsx
import { prisma }    from "@/lib/prisma";
import { CmsEditor } from "@/components/admin/CmsEditor";

// Default CMS fields — these are the editable content blocks across the site
const DEFAULT_FIELDS = [
  { page: "home", section: "hero",     key: "headline",  label: "Hero headline",    type: "text"     },
  { page: "home", section: "hero",     key: "subtext",   label: "Hero subtext",     type: "textarea" },
  { page: "home", section: "about",    key: "headline",  label: "About headline",   type: "text"     },
  { page: "home", section: "about",    key: "body",      label: "About body text",  type: "textarea" },
  { page: "home", section: "about",    key: "quote",     label: "Pull quote",       type: "textarea" },
  { page: "home", section: "cta",      key: "headline",  label: "CTA headline",     type: "text"     },
  { page: "home", section: "cta",      key: "subtext",   label: "CTA subtext",      type: "textarea" },
  { page: "about", section: "hero",    key: "headline",  label: "About hero headline", type: "text"  },
  { page: "about", section: "hero",    key: "subtext",   label: "About hero subtext",  type: "textarea" },
  { page: "about", section: "story",   key: "quote1",    label: "Story pull quote 1",  type: "textarea" },
  { page: "about", section: "story",   key: "quote2",    label: "Story pull quote 2",  type: "textarea" },
  { page: "connect", section: "hero",  key: "headline",  label: "Connect headline",  type: "text"    },
  { page: "connect", section: "hero",  key: "subtext",   label: "Connect subtext",   type: "textarea"},
];

export default async function CmsPage() {
  // Fetch existing content
  const existing = await prisma.pageContent.findMany({
    orderBy: [{ page: "asc" }, { section: "asc" }],
  });

  const contentMap: Record<string, string> = {};
  existing.forEach((c) => {
    contentMap[`${c.page}::${c.section}::${c.key}`] = c.value;
  });

  const fields = DEFAULT_FIELDS.map((f) => ({
    ...f,
    currentValue: contentMap[`${f.page}::${f.section}::${f.key}`] || "",
  }));

  return <CmsEditor fields={fields} />;
}
```

Create `src/components/admin/CmsEditor.tsx`:

```tsx
"use client";

import { useState } from "react";
import { Button }   from "@/components/ui/Button";
import { cn }       from "@/lib/utils";

interface CmsField {
  page:         string;
  section:      string;
  key:          string;
  label:        string;
  type:         "text" | "textarea";
  currentValue: string;
}

interface CmsEditorProps {
  fields: CmsField[];
}

// Group fields by page
function groupByPage(fields: CmsField[]) {
  const groups: Record<string, CmsField[]> = {};
  fields.forEach((f) => {
    if (!groups[f.page]) groups[f.page] = [];
    groups[f.page].push(f);
  });
  return groups;
}

export function CmsEditor({ fields }: CmsEditorProps) {
  const [values,  setValues]  = useState<Record<string, string>>(
    Object.fromEntries(fields.map((f) => [`${f.page}::${f.section}::${f.key}`, f.currentValue]))
  );
  const [saving,  setSaving]  = useState(false);
  const [saved,   setSaved]   = useState(false);
  const [error,   setError]   = useState("");
  const [activePage, setActivePage] = useState("home");

  const groups = groupByPage(fields);
  const pages  = Object.keys(groups);

  const inputClass = "w-full bg-navy-950 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500";

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    setError("");

    const payload = fields.map((f) => ({
      page:    f.page,
      section: f.section,
      key:     f.key,
      value:   values[`${f.page}::${f.section}::${f.key}`] ?? "",
    }));

    try {
      const res = await fetch("/api/cms", {
        method:  "PUT",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Save failed");
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError("Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-[860px] space-y-6">

      {/* Page tabs */}
      <div className="flex gap-2 border-b border-half border-navy-600 pb-4">
        {pages.map((page) => (
          <button
            key={page}
            onClick={() => setActivePage(page)}
            className={cn(
              "font-body text-label-xs uppercase-track px-4 py-2 border border-half transition-colors duration-150",
              activePage === page
                ? "border-gold-600 text-gold-600 bg-navy-800"
                : "border-navy-600 text-navy-400 hover:text-cream-600"
            )}
          >
            {page.charAt(0).toUpperCase() + page.slice(1)}
          </button>
        ))}
      </div>

      {/* Fields */}
      <div className="space-y-6">
        {(groups[activePage] ?? []).map((field) => {
          const fieldKey = `${field.page}::${field.section}::${field.key}`;
          return (
            <div key={fieldKey}>
              <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-1">
                {field.label}
              </label>
              <p className="font-body text-label-xs text-navy-600 uppercase-track mb-2">
                {field.page} / {field.section} / {field.key}
              </p>
              {field.type === "textarea" ? (
                <textarea
                  rows={4}
                  value={values[fieldKey] ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, [fieldKey]: e.target.value }))}
                  className={cn(inputClass, "resize-y leading-relaxed")}
                />
              ) : (
                <input
                  type="text"
                  value={values[fieldKey] ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, [fieldKey]: e.target.value }))}
                  className={inputClass}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Save */}
      <div className="flex items-center gap-4 pt-4">
        <Button
          variant="primary"
          size="md"
          loading={saving}
          onClick={handleSave}
        >
          Save changes
        </Button>
        {saved  && <p className="font-body text-body-sm text-green-400">Saved.</p>}
        {error  && <p className="font-body text-body-sm text-red-400">{error}</p>}
      </div>
    </div>
  );
}
```

---

## STEP 10 — WRITING ADMIN PAGE (POST MANAGER)

Update `src/app/admin/writing/page.tsx`:

```tsx
import { prisma }       from "@/lib/prisma";
import { PostManager }  from "@/components/admin/PostManager";
import { formatDate }   from "@/lib/utils";
import { formatCategory } from "@/lib/categories";

export default async function AdminWritingPage() {
  const posts = await prisma.post.findMany({
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    select: {
      id: true, title: true, slug: true, category: true,
      published: true, featured: true, views: true,
      publishedAt: true, createdAt: true, readingTime: true,
    },
  });

  return <PostManager posts={posts} />;
}
```

Create `src/components/admin/PostManager.tsx` — the full post list + new/edit flow:

```tsx
"use client";

import { useState }   from "react";
import Link           from "next/link";
import { useRouter }  from "next/navigation";
import { Button }     from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";
import { formatCategory } from "@/lib/categories";
import { cn }         from "@/lib/utils";

interface Post {
  id:          string;
  title:       string;
  slug:        string;
  category:    string;
  published:   boolean;
  featured:    boolean;
  views:       number;
  publishedAt: Date | null;
  createdAt:   Date;
  readingTime: number | null;
}

export function PostManager({ posts: initialPosts }: { posts: Post[] }) {
  const [posts,   setPosts]   = useState(initialPosts);
  const [view,    setView]    = useState<"list" | "new">("list");
  const router                = useRouter();

  async function togglePublish(slug: string, current: boolean) {
    await fetch(`/api/writing/${slug}`, {
      method:  "PATCH",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ published: !current }),
    });
    setPosts((p) => p.map((post) =>
      post.slug === slug ? { ...post, published: !current } : post
    ));
  }

  async function deletePost(slug: string) {
    if (!confirm("Delete this post? This cannot be undone.")) return;
    await fetch(`/api/writing/${slug}`, { method: "DELETE" });
    setPosts((p) => p.filter((post) => post.slug !== slug));
  }

  return (
    <div className="max-w-screen-lg space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="font-body text-label-xs text-navy-500 uppercase-track mb-1">
            {posts.length} posts · {posts.filter((p) => p.published).length} published
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => router.push("/admin/writing/new")}>
          New post
        </Button>
      </div>

      {/* Posts table */}
      <div className="bg-navy-900 border border-half border-navy-600">
        {posts.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-body text-body-sm text-navy-500">No posts yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-navy-600">
            {/* Table header */}
            <div className="grid grid-cols-[1fr_140px_100px_100px_120px] gap-4 px-6 py-3 border-b border-navy-600">
              {["Title", "Category", "Status", "Views", "Actions"].map((h) => (
                <span key={h} className="font-body text-label-xs text-navy-500 uppercase-track">{h}</span>
              ))}
            </div>

            {posts.map((post) => (
              <div
                key={post.id}
                className="grid grid-cols-[1fr_140px_100px_100px_120px] gap-4 px-6 py-4 items-center hover:bg-navy-800 transition-colors duration-150"
              >
                {/* Title */}
                <div>
                  <p className="font-body text-body-sm text-cream-600 truncate">{post.title}</p>
                  <p className="font-body text-label-xs text-navy-500 uppercase-track mt-0.5">
                    {post.publishedAt ? formatDate(post.publishedAt, "MMM d, yyyy") : "Draft"}
                    {post.readingTime ? ` · ${post.readingTime} min` : ""}
                  </p>
                </div>

                {/* Category */}
                <span className="font-body text-label-xs text-navy-400 uppercase-track">
                  {formatCategory(post.category)}
                </span>

                {/* Status */}
                <span className={cn(
                  "font-body text-label-xs uppercase-track inline-flex items-center gap-1.5",
                  post.published ? "text-green-400" : "text-navy-500"
                )}>
                  <span className={cn("w-1.5 h-1.5 rounded-full", post.published ? "bg-green-400" : "bg-navy-500")} />
                  {post.published ? "Live" : "Draft"}
                </span>

                {/* Views */}
                <span className="font-body text-label-xs text-navy-400 uppercase-track">
                  {post.views.toLocaleString()}
                </span>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/writing/${post.slug}`}
                    className="font-body text-label-xs text-navy-400 uppercase-track hover:text-gold-600 transition-colors"
                  >
                    Edit
                  </Link>
                  <span className="text-navy-600">·</span>
                  <button
                    onClick={() => togglePublish(post.slug, post.published)}
                    className="font-body text-label-xs text-navy-400 uppercase-track hover:text-cream-600 transition-colors"
                  >
                    {post.published ? "Unpublish" : "Publish"}
                  </button>
                  <span className="text-navy-600">·</span>
                  <button
                    onClick={() => deletePost(post.slug)}
                    className="font-body text-label-xs text-red-600 uppercase-track hover:text-red-400 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
```

---

## STEP 11 — POST EDITOR PAGE

Create `src/app/admin/writing/new/page.tsx` and `src/app/admin/writing/[slug]/page.tsx`:

### New post page
```tsx
// src/app/admin/writing/new/page.tsx
import { PostEditor } from "@/components/admin/PostEditor";

export default function NewPostPage() {
  return <PostEditor mode="new" />;
}
```

### Edit post page
```tsx
// src/app/admin/writing/[slug]/page.tsx
import { notFound } from "next/navigation";
import { prisma }   from "@/lib/prisma";
import { PostEditor } from "@/components/admin/PostEditor";

export default async function EditPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const post = await prisma.post.findUnique({ where: { slug: params.slug } });
  if (!post) notFound();

  return (
    <PostEditor
      mode="edit"
      post={{
        id:          post.id,
        title:       post.title,
        slug:        post.slug,
        excerpt:     post.excerpt ?? "",
        content:     post.content,
        category:    post.category,
        published:   post.published,
        featured:    post.featured,
        coverImage:  post.coverImage ?? "",
        publishedAt: post.publishedAt?.toISOString().split("T")[0] ?? "",
      }}
    />
  );
}
```

Create `src/components/admin/PostEditor.tsx`:

```tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter }  from "next/navigation";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit     from "@tiptap/starter-kit";
import { Link }       from "@tiptap/extension-link";
import Image          from "@tiptap/extension-image";
import { Button }     from "@/components/ui/Button";
import { cn }         from "@/lib/utils";

interface PostData {
  id?:         string;
  title:       string;
  slug?:       string;
  excerpt:     string;
  content:     string;
  category:    string;
  published:   boolean;
  featured:    boolean;
  coverImage:  string;
  publishedAt: string;
}

interface PostEditorProps {
  mode: "new" | "edit";
  post?: PostData;
}

const CATEGORIES = [
  { value: "FAITH",            label: "Faith"            },
  { value: "MUSIC_INDUSTRY",   label: "Music Industry"   },
  { value: "TECHNOLOGY",       label: "Technology"       },
  { value: "LIFE",             label: "Life"             },
  { value: "ENTREPRENEURSHIP", label: "Entrepreneurship" },
];

const inputClass = "w-full bg-navy-950 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500";

export function PostEditor({ mode, post }: PostEditorProps) {
  const router  = useRouter();
  const [title,       setTitle]       = useState(post?.title       ?? "");
  const [excerpt,     setExcerpt]     = useState(post?.excerpt     ?? "");
  const [category,    setCategory]    = useState(post?.category    ?? "FAITH");
  const [published,   setPublished]   = useState(post?.published   ?? false);
  const [featured,    setFeatured]    = useState(post?.featured    ?? false);
  const [coverImage,  setCoverImage]  = useState(post?.coverImage  ?? "");
  const [publishedAt, setPublishedAt] = useState(post?.publishedAt ?? "");
  const [saving,      setSaving]      = useState(false);
  const [error,       setError]       = useState("");
  const [lastSaved,   setLastSaved]   = useState<Date | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false }),
      Image,
    ],
    content:     post?.content ? JSON.parse(post.content) : "",
    editorProps: {
      attributes: {
        class: "post-content min-h-[400px] focus:outline-none px-0",
      },
    },
  });

  async function handleSave(publishOverride?: boolean) {
    if (!title.trim()) { setError("Title is required"); return; }
    setSaving(true);
    setError("");

    const content    = JSON.stringify(editor?.getJSON() ?? {});
    const isPublished = publishOverride !== undefined ? publishOverride : published;

    try {
      if (mode === "new") {
        const res = await fetch("/api/writing", {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({
            title, excerpt, content, category,
            published: isPublished, featured, coverImage, publishedAt,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to create post");
        router.push(`/admin/writing/${data.slug}`);
        router.refresh();
      } else {
        const res = await fetch(`/api/writing/${post!.slug}`, {
          method:  "PATCH",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({
            title, excerpt, content, category,
            published: isPublished, featured, coverImage, publishedAt,
          }),
        });
        if (!res.ok) throw new Error("Failed to update post");
        setLastSaved(new Date());
        if (publishOverride !== undefined) setPublished(isPublished);
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-screen-lg">

      {/* Toolbar */}
      <div className="flex items-center justify-between mb-6 pb-6 border-b border-half border-navy-600">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/admin/writing")}
            className="font-body text-label-xs text-navy-400 uppercase-track hover:text-cream-600 transition-colors flex items-center gap-2"
          >
            ← Back
          </button>
          {lastSaved && (
            <span className="font-body text-label-xs text-navy-600 uppercase-track">
              Saved {lastSaved.toLocaleTimeString()}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {error && <p className="font-body text-body-sm text-red-400">{error}</p>}
          <Button variant="outline" size="sm" loading={saving} onClick={() => handleSave(false)}>
            Save draft
          </Button>
          <Button variant="primary" size="sm" loading={saving} onClick={() => handleSave(true)}>
            {published ? "Update" : "Publish"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-8">

        {/* Main editor */}
        <div className="space-y-5">
          {/* Title */}
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Post title"
            className="w-full bg-transparent border-none text-cream-600 font-display font-light focus:outline-none placeholder:text-navy-600"
            style={{ fontSize: "clamp(24px, 3vw, 36px)" }}
          />

          {/* Excerpt */}
          <textarea
            rows={2}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Brief excerpt (shown on index and SEO)"
            className={cn(inputClass, "resize-none")}
          />

          {/* Tiptap editor toolbar */}
          {editor && (
            <div className="flex flex-wrap gap-1 border border-half border-navy-600 p-2 bg-navy-900">
              {[
                { label: "B",   action: () => editor.chain().focus().toggleBold().run(),          active: editor.isActive("bold")        },
                { label: "I",   action: () => editor.chain().focus().toggleItalic().run(),        active: editor.isActive("italic")      },
                { label: "H2",  action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive("heading", { level: 2 }) },
                { label: "H3",  action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), active: editor.isActive("heading", { level: 3 }) },
                { label: "UL",  action: () => editor.chain().focus().toggleBulletList().run(),    active: editor.isActive("bulletList")  },
                { label: "OL",  action: () => editor.chain().focus().toggleOrderedList().run(),   active: editor.isActive("orderedList") },
                { label: "\"",  action: () => editor.chain().focus().toggleBlockquote().run(),    active: editor.isActive("blockquote")  },
                { label: "—",   action: () => editor.chain().focus().setHorizontalRule().run(),   active: false                          },
              ].map((btn) => (
                <button
                  key={btn.label}
                  onClick={btn.action}
                  className={cn(
                    "px-3 py-1.5 font-body text-body-sm transition-colors duration-150",
                    btn.active
                      ? "bg-gold-600 text-navy-700"
                      : "text-navy-400 hover:text-cream-600 hover:bg-navy-800"
                  )}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          )}

          {/* Editor content */}
          <div className="bg-navy-900 border border-half border-navy-600 p-6 min-h-[500px]">
            <EditorContent editor={editor} />
          </div>
        </div>

        {/* Sidebar — post settings */}
        <div className="space-y-5">

          {/* Category */}
          <div>
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={cn(inputClass, "cursor-pointer")}
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* Published date */}
          <div>
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
              Published date
            </label>
            <input
              type="date"
              value={publishedAt}
              onChange={(e) => setPublishedAt(e.target.value)}
              className={inputClass}
            />
          </div>

          {/* Cover image */}
          <div>
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
              Cover image URL
            </label>
            <input
              type="text"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="/uploads/images/filename.jpg"
              className={inputClass}
            />
          </div>

          {/* Toggles */}
          <div className="space-y-3 pt-2">
            {[
              { label: "Published",     value: published, setter: setPublished  },
              { label: "Featured post", value: featured,  setter: setFeatured   },
            ].map((toggle) => (
              <label
                key={toggle.label}
                className="flex items-center justify-between cursor-pointer"
              >
                <span className="font-body text-body-sm text-navy-300">{toggle.label}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={toggle.value}
                  onClick={() => toggle.setter(!toggle.value)}
                  className={cn(
                    "relative w-10 h-5 rounded-full transition-colors duration-200",
                    toggle.value ? "bg-gold-600" : "bg-navy-600"
                  )}
                >
                  <span className={cn(
                    "absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200",
                    toggle.value ? "translate-x-5" : "translate-x-0"
                  )} />
                </button>
              </label>
            ))}
          </div>

          {/* View on site */}
          {mode === "edit" && post?.slug && (
            <a
              href={`/writing/${post.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-body text-label-xs text-navy-400 uppercase-track hover:text-gold-600 transition-colors flex items-center gap-2"
            >
              View on site ↗
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
```

---

## STEP 12 — VERIFICATION

1. Run `npm run dev`
2. Visit `http://localhost:3000/admin/login`
   - Login with `admin@chinonso.me` / `admin123` (must run `npx prisma db seed` first)
3. Verify sidebar and top bar render correctly
4. Visit `/admin` — stats dashboard should show zeros (empty DB)
5. Visit `/admin/cms` — CMS fields should render with page tabs
6. Visit `/admin/writing` — post list renders, "New post" button present
7. Click "New post" — editor opens with Tiptap
8. Write a test post, click "Publish" — redirects to edit page
9. Visit `/writing` on the public site — post appears
10. Visit `/admin/cms` — update hero headline, save, check `/` reflects change (requires Phase 8 CMS wiring to public pages — partial in this phase)
11. Run `npm run build` — must pass clean

---

## PHASE 8 COMPLETE WHEN:

- [ ] `/admin/login` renders and authenticates correctly
- [ ] Admin layout (sidebar + top bar) renders on all `/admin/*` routes
- [ ] `/admin` dashboard shows stats
- [ ] `/admin/cms` — CMS fields render, save to DB via API
- [ ] `/admin/writing` — post list with publish/delete actions
- [ ] `/admin/writing/new` — Tiptap editor, save creates post
- [ ] `/admin/writing/[slug]` — edit existing post
- [ ] Upload API route working
- [ ] All admin API routes auth-protected
- [ ] `npm run build` passes clean

---

## NOTES

**Tiptap editor** — the editor in Phase 8 is intentionally minimal: bold, italic, headings, lists, blockquote, divider. More extensions (tables, code blocks, embeds) can be added later by extending the `extensions` array in `PostEditor`.

**CMS wiring** — the CMS in Phase 8 saves content to `PageContent` in the DB. The public pages currently use hardcoded content. Wiring the public pages to read from `PageContent` happens in Phase 10 (Settings) when all admin modules are in place and you can do a focused pass on the whole site.

**Change admin password** — after first login, go to `/admin/settings` (Phase 10) and change the password immediately. The seed password `admin123` is for development only.
