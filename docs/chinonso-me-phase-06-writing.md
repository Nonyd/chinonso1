# chinonso.me — Phase 6: Writing / Blog
> Cursor AI Prompt — paste this entire prompt into Cursor composer (Agent mode)

---

## CONTEXT

Phases 1–5 are complete. The home page, about page, and books/payment system are all built.

This phase builds the complete **Writing / Blog** section — the long-term content engine of the site. Every post Chinonso publishes lives here. The design should feel like a serious editorial publication, not a generic blog.

**What this phase covers:**
1. Writing index page (`/writing`) — all posts with category filter
2. Individual post page (`/writing/[slug]`) — full rich text rendering
3. Post card component — used on index and home page
4. Category filter — client-side filtering by category
5. Reading progress bar — appears on individual post pages
6. Related posts — shown at the bottom of each post
7. View count tracking — increments on each post visit

**Categories (from Prisma schema):**
- `FAITH`
- `MUSIC_INDUSTRY`
- `TECHNOLOGY`
- `LIFE`
- `ENTREPRENEURSHIP`

**Content storage:**
- Post content is stored as a JSON string (Tiptap format) in `Post.content`
- On the public side, content is rendered as HTML using Tiptap's `generateHTML`
- The Tiptap editor itself is built in Phase 8 (admin CMS)

---

## STEP 1 — TIPTAP HTML RENDERER

Install the Tiptap HTML generation package:

```bash
npm install @tiptap/html
```

Create `src/lib/tiptap.ts`:

```typescript
import { generateHTML } from "@tiptap/html";
import StarterKit        from "@tiptap/starter-kit";
import { Link }          from "@tiptap/extension-link";
import Image             from "@tiptap/extension-image";

export function renderPostContent(jsonContent: string): string {
  try {
    const parsed = JSON.parse(jsonContent);
    return generateHTML(parsed, [StarterKit, Link, Image]);
  } catch {
    // Fallback: treat as plain HTML string
    return jsonContent;
  }
}
```

---

## STEP 2 — VIEW COUNT API

Create `src/app/api/writing/[slug]/views/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const post = await prisma.post.update({
      where: { slug: params.slug, published: true },
      data:  { views: { increment: 1 } },
      select: { views: true },
    });
    return NextResponse.json({ views: post.views });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
```

---

## STEP 3 — CATEGORY UTILITIES

Create `src/lib/categories.ts`:

```typescript
export const CATEGORY_LABELS: Record<string, string> = {
  FAITH:             "Faith",
  MUSIC_INDUSTRY:    "Music Industry",
  TECHNOLOGY:        "Technology",
  LIFE:              "Life",
  ENTREPRENEURSHIP:  "Entrepreneurship",
};

export const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS);

export function formatCategory(cat: string): string {
  return CATEGORY_LABELS[cat] ?? cat;
}
```

---

## STEP 4 — POST CARD COMPONENT

Create `src/components/sections/writing/PostCard.tsx`:

```tsx
"use client";

import Link          from "next/link";
import { motion }    from "framer-motion";
import { formatDate } from "@/lib/utils";
import { formatCategory } from "@/lib/categories";
import type { PostWithMeta } from "@/types";

interface PostCardProps {
  post:    PostWithMeta;
  index:   number;
  variant?: "default" | "featured" | "compact";
}

export function PostCard({ post, index, variant = "default" }: PostCardProps) {
  if (variant === "compact") {
    return (
      <motion.article
        className="group py-8 border-b border-half border-navy-600 last:border-b-0"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: index * 0.08 }}
      >
        <Link href={`/writing/${post.slug}`} className="block">
          <div className="flex items-start justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-2">
                <span className="font-body text-label-xs text-gold-600 uppercase-track">
                  {formatCategory(post.category)}
                </span>
                {post.readingTime && (
                  <span className="font-body text-label-xs text-navy-500 uppercase-track">
                    {post.readingTime} min
                  </span>
                )}
              </div>
              <h3
                className="font-display font-light text-cream-600 leading-snug group-hover:text-gold-200 transition-colors duration-300"
                style={{ fontSize: "clamp(18px, 1.8vw, 22px)" }}
              >
                {post.title}
              </h3>
            </div>
            <span
              className="shrink-0 font-body text-label-xs text-navy-500 uppercase-track pt-1 whitespace-nowrap"
            >
              {post.publishedAt ? formatDate(post.publishedAt, "MMM yyyy") : ""}
            </span>
          </div>
        </Link>
      </motion.article>
    );
  }

  if (variant === "featured") {
    return (
      <motion.article
        className="group relative bg-navy-800 border border-half border-navy-600 hover:border-gold-600 transition-colors duration-500 p-10 col-span-2"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Large number */}
        <span
          className="absolute top-6 right-8 font-display text-[80px] font-light text-navy-700 leading-none select-none pointer-events-none"
          aria-hidden="true"
        >
          {String(index + 1).padStart(2, "0")}
        </span>

        <div className="flex items-center gap-4 mb-6">
          <div className="h-px w-6 bg-gold-600" aria-hidden="true" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">
            {formatCategory(post.category)}
          </span>
          {post.readingTime && (
            <span className="font-body text-label-xs text-navy-500 uppercase-track">
              {post.readingTime} min read
            </span>
          )}
        </div>

        <Link href={`/writing/${post.slug}`}>
          <h2
            className="font-display font-light text-cream-600 leading-tight mb-4 group-hover:text-gold-200 transition-colors duration-300"
            style={{ fontSize: "clamp(24px, 3vw, 36px)" }}
          >
            {post.title}
          </h2>
        </Link>

        {post.excerpt && (
          <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed max-w-[600px] mb-6">
            {post.excerpt}
          </p>
        )}

        <div className="flex items-center justify-between">
          <time
            dateTime={post.publishedAt?.toISOString()}
            className="font-body text-label-xs text-navy-500 uppercase-track"
          >
            {post.publishedAt ? formatDate(post.publishedAt, "MMMM d, yyyy") : ""}
          </time>
          <Link
            href={`/writing/${post.slug}`}
            className="font-body text-label-xs text-gold-600 uppercase-track flex items-center gap-2 hover:gap-3 transition-all duration-300"
          >
            Read
            <span className="h-px w-6 bg-gold-600 inline-block" aria-hidden="true" />
          </Link>
        </div>
      </motion.article>
    );
  }

  // Default variant
  return (
    <motion.article
      className="group bg-navy-800 border border-half border-navy-600 hover:border-gold-600 transition-colors duration-500 p-8 flex flex-col"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: index * 0.1 }}
    >
      <div className="flex items-center gap-4 mb-5">
        <span className="font-body text-label-xs text-gold-600 uppercase-track">
          {formatCategory(post.category)}
        </span>
        {post.readingTime && (
          <span className="font-body text-label-xs text-navy-500 uppercase-track">
            {post.readingTime} min read
          </span>
        )}
      </div>

      <Link href={`/writing/${post.slug}`} className="flex-1">
        <h2
          className="font-display font-light text-cream-600 leading-tight mb-3 group-hover:text-gold-200 transition-colors duration-300"
          style={{ fontSize: "clamp(18px, 1.8vw, 24px)" }}
        >
          {post.title}
        </h2>
        {post.excerpt && (
          <p className="font-body font-light text-body-sm text-navy-400 leading-relaxed line-clamp-3">
            {post.excerpt}
          </p>
        )}
      </Link>

      <div className="mt-6 pt-5 border-t border-half border-navy-600 flex items-center justify-between">
        <time
          dateTime={post.publishedAt?.toISOString()}
          className="font-body text-label-xs text-navy-500 uppercase-track"
        >
          {post.publishedAt ? formatDate(post.publishedAt, "MMM d, yyyy") : ""}
        </time>
        <Link
          href={`/writing/${post.slug}`}
          className="font-body text-label-xs text-gold-600 uppercase-track flex items-center gap-2 hover:gap-3 transition-all duration-300"
          aria-label={`Read: ${post.title}`}
        >
          Read
          <span className="h-px w-5 bg-gold-600 inline-block" aria-hidden="true" />
        </Link>
      </div>
    </motion.article>
  );
}
```

---

## STEP 5 — CATEGORY FILTER (CLIENT COMPONENT)

Create `src/components/sections/writing/CategoryFilter.tsx`:

```tsx
"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { CATEGORY_LABELS } from "@/lib/categories";
import { cn } from "@/lib/utils";

export function CategoryFilter({ active }: { active: string }) {
  const router     = useRouter();
  const pathname   = usePathname();
  const [isPending, startTransition] = useTransition();

  const categories = [
    { value: "all",              label: "All writing"       },
    { value: "FAITH",            label: "Faith"             },
    { value: "MUSIC_INDUSTRY",   label: "Music Industry"    },
    { value: "TECHNOLOGY",       label: "Technology"        },
    { value: "LIFE",             label: "Life"              },
    { value: "ENTREPRENEURSHIP", label: "Entrepreneurship"  },
  ];

  function handleFilter(value: string) {
    startTransition(() => {
      const params = new URLSearchParams();
      if (value !== "all") params.set("category", value);
      router.push(value === "all" ? pathname : `${pathname}?${params.toString()}`);
    });
  }

  return (
    <div
      className="flex flex-wrap gap-2"
      role="group"
      aria-label="Filter posts by category"
    >
      {categories.map((cat) => (
        <button
          key={cat.value}
          onClick={() => handleFilter(cat.value)}
          disabled={isPending}
          className={cn(
            "font-body text-label-xs uppercase-track px-4 py-2.5 border border-half transition-colors duration-200",
            active === cat.value || (cat.value === "all" && !active)
              ? "bg-gold-600 text-navy-700 border-gold-600"
              : "text-navy-300 border-navy-600 hover:border-navy-400 hover:text-cream-600"
          )}
          aria-pressed={active === cat.value || (cat.value === "all" && !active)}
        >
          {cat.label}
        </button>
      ))}
    </div>
  );
}
```

---

## STEP 6 — WRITING INDEX PAGE

Update `src/app/(public)/writing/page.tsx`:

```tsx
import type { Metadata }     from "next";
import { prisma }            from "@/lib/prisma";
import { PostCard }          from "@/components/sections/writing/PostCard";
import { CategoryFilter }    from "@/components/sections/writing/CategoryFilter";
import { WritingHero }       from "@/components/sections/writing/WritingHero";
import { ContactCTA }        from "@/components/sections/ContactCTA";
import type { PostCategory } from "@prisma/client";

export const metadata: Metadata = {
  title:       "Writing",
  description: "Essays and long-form writing by Chinonso Daniel on gospel music, faith, entrepreneurship, and technology.",
  openGraph: {
    title:       "Writing — Chinonso Daniel",
    description: "Essays on gospel music, faith, entrepreneurship, and technology.",
  },
};

interface Props {
  searchParams: { category?: string };
}

export default async function WritingPage({ searchParams }: Props) {
  const categoryParam = searchParams.category?.toUpperCase() as PostCategory | undefined;

  const validCategories: PostCategory[] = [
    "FAITH", "MUSIC_INDUSTRY", "TECHNOLOGY", "LIFE", "ENTREPRENEURSHIP",
  ];
  const activeCategory = categoryParam && validCategories.includes(categoryParam)
    ? categoryParam
    : undefined;

  const posts = await prisma.post.findMany({
    where: {
      published: true,
      ...(activeCategory ? { category: activeCategory } : {}),
    },
    orderBy: [
      { featured: "desc" },
      { publishedAt: "desc" },
    ],
    select: {
      id: true, title: true, slug: true, excerpt: true,
      coverImage: true, category: true, published: true,
      featured: true, readingTime: true, views: true, publishedAt: true,
    },
  });

  const featuredPost = posts.find((p) => p.featured);
  const regularPosts = posts.filter((p) => !p.featured || activeCategory);

  return (
    <>
      <WritingHero />

      <section
        className="bg-navy-700 py-section border-t border-half border-navy-600"
        aria-labelledby="writing-index-heading"
      >
        <div className="max-w-screen-2xl mx-auto px-10 md:px-16">

          {/* Filter + count */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-14 pb-10 border-b border-half border-navy-600">
            <CategoryFilter active={activeCategory ?? "all"} />
            <span className="font-body text-label-xs text-navy-500 uppercase-track shrink-0">
              {posts.length} {posts.length === 1 ? "post" : "posts"}
            </span>
          </div>

          {posts.length === 0 ? (
            <div className="py-24 text-center">
              <p className="font-body font-light text-body-lg text-navy-400">
                No posts in this category yet.
              </p>
            </div>
          ) : (
            <div className="space-y-0">
              {/* Featured post — full width, only on unfiltered view */}
              {featuredPost && !activeCategory && (
                <div className="grid grid-cols-1 md:grid-cols-2 mb-0.5">
                  <PostCard post={featuredPost} index={0} variant="featured" />
                </div>
              )}

              {/* Regular posts grid */}
              {regularPosts.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0.5">
                  {regularPosts.map((post, i) => (
                    <PostCard key={post.id} post={post} index={i} />
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </section>

      <ContactCTA />
    </>
  );
}
```

Create `src/components/sections/writing/WritingHero.tsx`:

```tsx
"use client";

import { motion } from "framer-motion";

export function WritingHero() {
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
          <span className="font-body text-label-xs text-gold-600 uppercase-track">
            Thoughts & writing
          </span>
        </motion.div>

        <motion.h1
          className="font-display font-light text-cream-600 leading-none mb-6"
          style={{ fontSize: "clamp(44px, 6vw, 72px)" }}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        >
          On the record.
        </motion.h1>

        <motion.p
          className="font-body font-light text-body-xl text-navy-300 max-w-[520px] leading-relaxed"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
        >
          Essays on gospel music, faith, entrepreneurship, and technology.
          Written from a decade in the room where decisions are made.
        </motion.p>
      </div>
    </section>
  );
}
```

---

## STEP 7 — READING PROGRESS BAR

Create `src/components/ui/ReadingProgress.tsx`:

```tsx
"use client";

import { useEffect, useState } from "react";

export function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const scrollTop    = window.scrollY;
      const docHeight    = document.documentElement.scrollHeight;
      const winHeight    = window.innerHeight;
      const scrollable   = docHeight - winHeight;
      const scrolled     = scrollable > 0 ? (scrollTop / scrollable) * 100 : 0;
      setProgress(Math.min(100, Math.max(0, scrolled)));
    };

    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
    return () => window.removeEventListener("scroll", updateProgress);
  }, []);

  return (
    <div
      className="fixed top-[72px] left-0 right-0 z-40 h-px bg-navy-600"
      aria-hidden="true"
    >
      <div
        className="h-full bg-gold-600 transition-none"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
```

---

## STEP 8 — VIEW TRACKER (CLIENT)

Create `src/components/sections/writing/ViewTracker.tsx`:

```tsx
"use client";

import { useEffect } from "react";

export function ViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    // Fire and forget — don't await, don't show errors to user
    fetch(`/api/writing/${slug}/views`, { method: "POST" }).catch(() => {});
  }, [slug]);

  return null;
}
```

---

## STEP 9 — RICH TEXT STYLES

Add post content styles to `src/app/globals.css`:

```css
/* ─── Rich text / post content ─────────────────────────── */
.post-content {
  color: #b4c4d8;
  font-family: 'Outfit', system-ui, sans-serif;
  font-weight: 300;
  line-height: 1.85;
  font-size: 17px;
}

.post-content h1,
.post-content h2,
.post-content h3,
.post-content h4 {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-weight: 400;
  color: #efe7d5;
  line-height: 1.15;
  margin-top: 2.5em;
  margin-bottom: 0.6em;
}

.post-content h2 { font-size: clamp(26px, 3vw, 34px); }
.post-content h3 { font-size: clamp(20px, 2.2vw, 26px); }
.post-content h4 { font-size: clamp(17px, 1.8vw, 20px); }

.post-content p {
  margin-bottom: 1.5em;
}

.post-content p:last-child {
  margin-bottom: 0;
}

.post-content a {
  color: #c9a163;
  border-bottom: 0.5px solid #c9a163;
  text-decoration: none;
  transition: color 0.2s, border-color 0.2s;
}

.post-content a:hover {
  color: #d4b07a;
  border-color: #d4b07a;
}

.post-content blockquote {
  border-left: 2px solid #c9a163;
  margin: 2em 0;
  padding: 0.5em 0 0.5em 1.5em;
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-style: italic;
  font-size: clamp(20px, 2.2vw, 26px);
  font-weight: 300;
  color: #f3e3b9;
  line-height: 1.4;
}

.post-content blockquote p {
  margin-bottom: 0;
}

.post-content ul,
.post-content ol {
  padding-left: 1.5em;
  margin-bottom: 1.5em;
  space-y: 0.5em;
}

.post-content ul { list-style-type: none; }
.post-content ul li { position: relative; padding-left: 1.2em; margin-bottom: 0.5em; }
.post-content ul li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.7em;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #c9a163;
}

.post-content ol { list-style-type: decimal; }
.post-content ol li { margin-bottom: 0.5em; padding-left: 0.3em; }

.post-content strong {
  font-weight: 500;
  color: #efe7d5;
}

.post-content em {
  font-style: italic;
  color: #f3e3b9;
}

.post-content code {
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
  background: #141e2e;
  color: #c9a163;
  padding: 2px 6px;
  border-radius: 2px;
}

.post-content pre {
  background: #141e2e;
  border: 0.5px solid #2d3f60;
  padding: 1.5em;
  overflow-x: auto;
  margin-bottom: 1.5em;
  border-radius: 2px;
}

.post-content pre code {
  background: none;
  padding: 0;
  color: #efe7d5;
  font-size: 13px;
}

.post-content img {
  width: 100%;
  height: auto;
  margin: 2em 0;
  display: block;
}

.post-content hr {
  border: none;
  border-top: 0.5px solid #2d3f60;
  margin: 3em 0;
}
```

---

## STEP 10 — INDIVIDUAL POST PAGE

Update `src/app/(public)/writing/[slug]/page.tsx`:

```tsx
import type { Metadata }   from "next";
import { notFound }        from "next/navigation";
import Link                from "next/link";
import { prisma }          from "@/lib/prisma";
import { renderPostContent } from "@/lib/tiptap";
import { formatDate }      from "@/lib/utils";
import { formatCategory }  from "@/lib/categories";
import { ReadingProgress } from "@/components/ui/ReadingProgress";
import { ViewTracker }     from "@/components/sections/writing/ViewTracker";
import { PostCard }        from "@/components/sections/writing/PostCard";
import { ContactCTA }      from "@/components/sections/ContactCTA";

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await prisma.post.findUnique({
    where: { slug: params.slug, published: true },
  });
  if (!post) return { title: "Post not found" };
  return {
    title:       post.title,
    description: post.excerpt || post.title,
    openGraph: {
      title:       post.title,
      description: post.excerpt || post.title,
      type:        "article",
      publishedTime: post.publishedAt?.toISOString(),
    },
  };
}

export async function generateStaticParams() {
  const posts = await prisma.post.findMany({
    where:  { published: true },
    select: { slug: true },
  });
  return posts.map((p) => ({ slug: p.slug }));
}

export default async function PostPage({ params }: Props) {
  const post = await prisma.post.findUnique({
    where: { slug: params.slug, published: true },
  });

  if (!post) notFound();

  // Fetch related posts (same category, not this post)
  const relatedPosts = await prisma.post.findMany({
    where: {
      published: true,
      category:  post.category,
      NOT: { id: post.id },
    },
    orderBy: { publishedAt: "desc" },
    take:    3,
    select: {
      id: true, title: true, slug: true, excerpt: true,
      coverImage: true, category: true, published: true,
      featured: true, readingTime: true, views: true, publishedAt: true,
    },
  });

  const htmlContent = renderPostContent(post.content);

  return (
    <>
      <ReadingProgress />
      <ViewTracker slug={post.slug} />

      {/* Post header */}
      <header className="bg-navy-950 border-b border-half border-navy-600 py-section-sm">
        <div className="max-w-[800px] mx-auto px-10 md:px-16">

          {/* Breadcrumb */}
          <nav
            className="flex items-center gap-3 mb-10"
            aria-label="Breadcrumb"
          >
            <Link
              href="/writing"
              className="font-body text-label-xs text-navy-500 uppercase-track hover:text-gold-600 transition-colors duration-200"
            >
              Writing
            </Link>
            <span className="h-px w-4 bg-navy-600 inline-block" aria-hidden="true" />
            <span className="font-body text-label-xs text-gold-600 uppercase-track">
              {formatCategory(post.category)}
            </span>
          </nav>

          {/* Title */}
          <h1
            className="font-display font-light text-cream-600 leading-tight mb-6"
            style={{ fontSize: "clamp(32px, 5vw, 56px)" }}
          >
            {post.title}
          </h1>

          {/* Excerpt */}
          {post.excerpt && (
            <p className="font-body font-light text-body-xl text-navy-300 leading-relaxed mb-8 max-w-[620px]">
              {post.excerpt}
            </p>
          )}

          {/* Meta strip */}
          <div className="flex flex-wrap items-center gap-6 pt-8 border-t border-half border-navy-600">
            <div className="flex items-center gap-3">
              <div className="h-px w-6 bg-gold-600" aria-hidden="true" />
              <span className="font-body text-label-xs text-gold-600 uppercase-track">
                Chinonso Daniel
              </span>
            </div>
            {post.publishedAt && (
              <time
                dateTime={post.publishedAt.toISOString()}
                className="font-body text-label-xs text-navy-500 uppercase-track"
              >
                {formatDate(post.publishedAt, "MMMM d, yyyy")}
              </time>
            )}
            {post.readingTime && (
              <span className="font-body text-label-xs text-navy-500 uppercase-track">
                {post.readingTime} min read
              </span>
            )}
            <span className="font-body text-label-xs text-navy-500 uppercase-track">
              {post.views.toLocaleString()} views
            </span>
          </div>
        </div>
      </header>

      {/* Post content */}
      <main className="bg-navy-700 py-section border-t border-half border-navy-600">
        <div className="max-w-[720px] mx-auto px-10 md:px-16">
          <div
            className="post-content"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />

          {/* End of post */}
          <div className="mt-16 pt-10 border-t border-half border-navy-600">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-6 bg-gold-600" aria-hidden="true" />
              <span className="font-body text-label-xs text-gold-600 uppercase-track">
                Chinonso Daniel
              </span>
            </div>
            <p className="font-body font-light text-body-md text-navy-400 leading-relaxed max-w-[480px]">
              Founder of SonsHub Media. Gospel music executive, artist manager, web developer,
              and author. Based in Abuja, Nigeria.
            </p>
            <div className="flex items-center gap-4 mt-6">
              <Link
                href="/about"
                className="font-body text-label-xs text-navy-400 uppercase-track hover:text-gold-600 transition-colors duration-200 flex items-center gap-2"
              >
                About the author
                <span className="h-px w-4 bg-current inline-block" aria-hidden="true" />
              </Link>
              <Link
                href="/books"
                className="font-body text-label-xs text-navy-400 uppercase-track hover:text-gold-600 transition-colors duration-200 flex items-center gap-2"
              >
                Get the books
                <span className="h-px w-4 bg-current inline-block" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Related posts */}
      {relatedPosts.length > 0 && (
        <section
          className="bg-navy-800 py-section border-t border-half border-navy-600"
          aria-labelledby="related-heading"
        >
          <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
            <div className="flex items-center gap-3 mb-12">
              <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
              <h2
                id="related-heading"
                className="font-body text-label-xs text-gold-600 uppercase-track"
              >
                More from {formatCategory(post.category)}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0.5">
              {relatedPosts.map((related, i) => (
                <PostCard key={related.id} post={related} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      <ContactCTA />
    </>
  );
}
```

---

## STEP 11 — WRITING COMPONENTS FOLDER

Create the subfolder structure:

```
src/components/sections/writing/
├── WritingHero.tsx
├── PostCard.tsx
├── CategoryFilter.tsx
└── ViewTracker.tsx
```

All four files are created in the steps above.

---

## STEP 12 — UPDATE TYPES

Update `src/types/index.ts` to ensure `PostWithMeta` covers all fields used in components:

```typescript
// Ensure PostWithMeta already has these fields — add any missing:
export type PostWithMeta = {
  id:          string;
  title:       string;
  slug:        string;
  excerpt?:    string | null;
  coverImage?: string | null;
  category:    string;
  published:   boolean;
  featured:    boolean;
  readingTime?: number | null;
  views:       number;
  publishedAt?: Date | null;
};
```

---

## STEP 13 — VERIFICATION

1. Run `npm run dev`
2. Open `http://localhost:3000/writing` — verify:
   - Writing hero renders
   - Category filter buttons render
   - Empty state shows if no posts in DB
3. Add a test post via Prisma Studio (`npx prisma studio`):
   - Set `published: true`
   - Set `publishedAt` to current date
   - Set `content` to a valid JSON string: `{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Hello world."}]}]}`
   - Set all other required fields
4. Reload `/writing` — post card should appear
5. Click post — verify individual post page renders with content
6. Scroll post page — reading progress bar should appear at top
7. Check view count increments on visit
8. Run `npm run build` — must pass clean

---

## PHASE 6 COMPLETE WHEN:

- [ ] `@tiptap/html` installed
- [ ] `src/lib/tiptap.ts` — HTML renderer
- [ ] `src/lib/categories.ts` — category labels
- [ ] View count API route created
- [ ] `WritingHero`, `PostCard`, `CategoryFilter`, `ViewTracker` components created
- [ ] `ReadingProgress` UI component created
- [ ] Rich text post styles added to `globals.css`
- [ ] `/writing` index page renders with category filter
- [ ] `/writing/[slug]` post page renders with reading progress, view tracker, related posts
- [ ] `npm run build` passes clean

---

## CONTENT NOTES

**PostCard variants** — three variants are built: `default` (grid card), `featured` (full-width lead), and `compact` (list row). The home page `LatestWriting` section uses the compact variant — update that component in Phase 8 when posts are wired to the DB.

**Content format** — Tiptap stores content as a JSON document. When you write posts in the admin (Phase 8), the editor saves this format automatically. The `renderPostContent` function handles the conversion to HTML for display.

**View counting** — the `ViewTracker` component fires a POST request on every post page visit. This is intentionally simple — no deduplication, no bot filtering. For a personal site at this scale it's accurate enough. A more sophisticated solution can be added later.

**Category URL params** — filtering uses URL search params (`?category=FAITH`), making filtered views shareable and bookmarkable.
