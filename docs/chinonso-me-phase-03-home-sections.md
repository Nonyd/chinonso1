# chinonso.me — Phase 3: Home Page Remaining Sections
> Cursor AI Prompt — paste this entire prompt into Cursor composer (Agent mode)

---

## CONTEXT

Phases 1 and 2 are complete. The welcome → hero scroll sequence is running. The design system, Prisma schema, Navbar, and Footer are all in place.

This phase builds the **five remaining sections of the home page**, below the hero:

1. **About Snapshot** — A brief cinematic introduction with pull quote and image
2. **Books Preview** — The two books, priced in NGN + USD, with purchase CTAs
3. **Latest Writing** — 3 most recent published posts from the blog
4. **Press / Features** — Logos or text references of notable features/mentions
5. **Contact CTA Strip** — A full-width invitation to connect

All sections scroll in using GSAP ScrollTrigger or Framer Motion `whileInView`. All content is currently hardcoded — it will be wired to the database in Phase 8 (CMS). For now, use realistic placeholder content that matches the actual site copy.

**Design rules (non-negotiable):**
- Background: `#22314c` (navy-700) as default section bg
- Alternating surface: `#1c2840` (navy-800) for recessed sections
- All borders: `0.5px solid #2d3f60`
- Gold accent `#c9a163` used sparingly — headlines, numbers, hover states
- Cormorant Garamond for all display text
- Outfit for all body, labels, UI
- Sections separated by `py-section` (120px vertical padding)
- No gradients on backgrounds — flat surfaces only
- Animations: subtle, purposeful, never decorative

---

## STEP 1 — SECTION WRAPPER COMPONENT

Create `src/components/ui/SectionWrapper.tsx` — a reusable scroll-reveal wrapper used by every home section:

```tsx
"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { cn } from "@/lib/utils";

interface SectionWrapperProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  delay?: number;
  once?: boolean;
}

export function SectionWrapper({
  children,
  className,
  id,
  delay = 0,
  once = true,
}: SectionWrapperProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once, margin: "-80px" });

  return (
    <section
      ref={ref}
      id={id}
      className={cn("relative overflow-hidden", className)}
    >
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
        transition={{
          duration: 0.9,
          ease: [0.16, 1, 0.3, 1],
          delay,
        }}
      >
        {children}
      </motion.div>
    </section>
  );
}
```

---

## STEP 2 — ABOUT SNAPSHOT SECTION

Create `src/components/sections/AboutSnapshot.tsx`:

```tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1], delay },
});

export function AboutSnapshot() {
  return (
    <section
      className="bg-navy-800 border-t border-b border-half border-navy-600"
      aria-labelledby="about-snapshot-heading"
    >
      <div className="max-w-screen-2xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_480px]">

          {/* LEFT — Copy */}
          <div className="px-10 py-section md:px-16 border-r border-half border-navy-600">

            {/* Eyebrow */}
            <motion.div className="flex items-center gap-3 mb-10" {...fadeUp(0)}>
              <div className="h-px w-8 bg-gold-600 shrink-0" aria-hidden="true" />
              <span className="font-body text-label-xs text-gold-600 uppercase-track">
                The man behind the work
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h2
              id="about-snapshot-heading"
              className="font-display font-light text-cream-600 leading-none mb-8"
              style={{ fontSize: "clamp(36px, 4.5vw, 56px)" }}
              {...fadeUp(0.1)}
            >
              Built on faith,<br />
              <span className="italic text-gold-600">moved by purpose.</span>
            </motion.h2>

            {/* Body */}
            <motion.div className="space-y-5 mb-10" {...fadeUp(0.2)}>
              <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed max-w-[500px]">
                Okafor Chinonso Daniel is the founder of SonsHub Media Ltd — a gospel music label
                and media company based in Abuja, Nigeria, and home to international gospel music
                minister Yadah.
              </p>
              <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed max-w-[500px]">
                With close to a decade in the industry, his work spans artist management, web
                development, music executive roles, and publishing — each rooted in a singular
                conviction: that gospel music deserves world-class infrastructure.
              </p>
            </motion.div>

            {/* Pull quote */}
            <motion.blockquote
              className="border-l-2 border-gold-600 pl-6 my-10"
              {...fadeUp(0.3)}
            >
              <p className="font-display italic font-light text-gold-200 leading-snug"
                style={{ fontSize: "clamp(20px, 2.2vw, 26px)" }}>
                "I don't just manage artists — I build the world they need to exist in."
              </p>
            </motion.blockquote>

            {/* Credential chips */}
            <motion.div className="flex flex-wrap gap-3 mb-10" {...fadeUp(0.4)}>
              {[
                "Founder, SonsHub Media Ltd",
                "Artist Manager — Yadah",
                "Gospel Music Executive",
                "Web Developer",
                "Author",
                "Abuja, Nigeria",
              ].map((chip) => (
                <span
                  key={chip}
                  className="font-body text-label-xs text-navy-300 border border-half border-navy-600 px-4 py-2 uppercase-track"
                >
                  {chip}
                </span>
              ))}
            </motion.div>

            <motion.div {...fadeUp(0.5)}>
              <Button variant="outline" size="md" asChild>
                <Link href="/about">Read the full story</Link>
              </Button>
            </motion.div>
          </div>

          {/* RIGHT — Image */}
          <motion.div
            className="relative hidden lg:block bg-navy-900 overflow-hidden"
            style={{ minHeight: "560px" }}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <Image
              src="/images/chinonso-about.jpg"
              alt="Chinonso Daniel"
              fill
              className="object-cover object-center"
              sizes="480px"
            />
            {/* Overlay */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to right, #1c2840 0%, transparent 30%), linear-gradient(to top, #1c2840 0%, transparent 25%)",
              }}
              aria-hidden="true"
            />
            {/* Decorative corner */}
            <div
              className="absolute bottom-8 right-8 w-12 h-12 border-b border-r border-half border-gold-600 opacity-30"
              aria-hidden="true"
            />
          </motion.div>

        </div>
      </div>
    </section>
  );
}
```

> Add `chinonso-about.jpg` to `public/images/` — can be the same as hero image for now.

---

## STEP 3 — BOOKS PREVIEW SECTION

Create `src/components/sections/BooksPreview.tsx`:

```tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

// Static content — will be replaced with DB data in Phase 8
const books = [
  {
    id:          "01",
    slug:        "dear-artist-manager",
    title:       "Dear Artist Manager",
    subtitle:    "A Practical Exposition for Nigerian Christian Artist Managers and Artists",
    description:
      "Everything the Nigerian gospel music industry never taught you about managing an artist — written by someone who learned it the hard way, in the room where it happens.",
    priceNgn:    "₦5,000",
    priceUsd:    "$4",
    cover:       "/images/book-dear-artist-manager.jpg",
    tag:         "Artist Management",
    available:   true,
  },
  {
    id:          "02",
    slug:        "no-funds-pit",
    title:       "The Starting Christian Creative & the \"No Funds\" Pit",
    subtitle:    "Practical wisdom for the faith-driven creative with no resources",
    description:
      "A direct, honest guide for the Christian creative who has the vision, the calling, and the conviction — but not yet the money. Written for the pit, not the peak.",
    priceNgn:    "₦3,500",
    priceUsd:    "$3",
    cover:       "/images/book-no-funds-pit.jpg",
    tag:         "Creativity & Faith",
    available:   true,
  },
];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1], delay },
});

export function BooksPreview() {
  return (
    <section
      className="bg-navy-700 py-section"
      aria-labelledby="books-preview-heading"
    >
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">

        {/* Section header */}
        <div className="flex items-end justify-between mb-16 border-b border-half border-navy-600 pb-8">
          <div>
            <motion.div className="flex items-center gap-3 mb-4" {...fadeUp(0)}>
              <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
              <span className="font-body text-label-xs text-gold-600 uppercase-track">Published works</span>
            </motion.div>
            <motion.h2
              id="books-preview-heading"
              className="font-display font-light text-cream-600 leading-tight"
              style={{ fontSize: "clamp(32px, 4vw, 48px)" }}
              {...fadeUp(0.1)}
            >
              The books.
            </motion.h2>
          </div>
          <motion.div {...fadeUp(0.2)}>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/books">View all books</Link>
            </Button>
          </motion.div>
        </div>

        {/* Books grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0.5">
          {books.map((book, i) => (
            <motion.div
              key={book.id}
              className={cn(
                "group relative bg-navy-800 border border-half border-navy-600",
                "hover:border-gold-600 transition-colors duration-500",
                "grid grid-cols-[160px_1fr] md:grid-cols-[200px_1fr]",
              )}
              {...fadeUp(0.1 + i * 0.15)}
            >
              {/* Book number */}
              <div
                className="absolute top-6 left-6 font-display text-[80px] font-light text-navy-600 leading-none select-none pointer-events-none z-0 transition-colors duration-500 group-hover:text-navy-500"
                aria-hidden="true"
              >
                {book.id}
              </div>

              {/* Cover image */}
              <div className="relative bg-navy-900 overflow-hidden" style={{ minHeight: "280px" }}>
                <Image
                  src={book.cover}
                  alt={`Cover of ${book.title}`}
                  fill
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  sizes="200px"
                />
                {/* Fallback — visible when no cover image */}
                <div className="absolute inset-0 flex items-end justify-start p-5 bg-navy-900">
                  <span className="font-body text-label-xs text-navy-500 uppercase-track">Cover</span>
                </div>
              </div>

              {/* Content */}
              <div className="relative z-10 p-8 flex flex-col justify-between">
                <div>
                  {/* Tag */}
                  <span className="font-body text-label-xs text-gold-600 uppercase-track">
                    {book.tag}
                  </span>

                  {/* Title */}
                  <h3
                    className="font-display font-light text-cream-600 mt-3 mb-2 leading-tight"
                    style={{ fontSize: "clamp(20px, 2vw, 26px)" }}
                  >
                    {book.title}
                  </h3>

                  {/* Subtitle */}
                  <p className="font-body text-label-sm text-navy-400 mb-5 leading-relaxed">
                    {book.subtitle}
                  </p>

                  {/* Description */}
                  <p className="font-body font-light text-body-sm text-navy-300 leading-relaxed">
                    {book.description}
                  </p>
                </div>

                {/* Pricing + CTA */}
                <div className="mt-8 pt-6 border-t border-half border-navy-600">
                  <div className="flex items-center justify-between">
                    {/* Prices */}
                    <div className="flex items-baseline gap-3">
                      <span className="font-display text-[24px] font-light text-gold-600 leading-none">
                        {book.priceNgn}
                      </span>
                      <span className="font-body text-label-xs text-navy-500 uppercase-track">
                        / {book.priceUsd}
                      </span>
                    </div>
                    {/* CTA */}
                    <Button variant="primary" size="sm" asChild>
                      <Link href={`/books/${book.slug}`}>
                        Get this book
                      </Link>
                    </Button>
                  </div>
                  <p className="font-body text-label-xs text-navy-500 uppercase-track mt-3">
                    Digital · Instant delivery
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
```

> Add placeholder cover images to `public/images/`:
> - `book-dear-artist-manager.jpg`
> - `book-no-funds-pit.jpg`
> These can be solid navy JPGs for now. Replace before launch.

---

## STEP 4 — LATEST WRITING SECTION

Create `src/components/sections/LatestWriting.tsx`:

```tsx
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";

// Static placeholder posts — replaced with DB data in Phase 8
const posts = [
  {
    slug:        "building-gospel-music-infrastructure-nigeria",
    category:    "Music Industry",
    title:       "Why Nigerian Gospel Music Needs Infrastructure, Not Just Anointing",
    excerpt:     "We celebrate the voice, the gift, the anointing — but we rarely talk about the contracts, the royalties, the release strategy. This is that conversation.",
    publishedAt: new Date("2024-10-15"),
    readingTime: 7,
  },
  {
    slug:        "what-i-learned-managing-yadah",
    category:    "Artist Management",
    title:       "Ten Things a Decade of Managing an International Gospel Artist Taught Me",
    excerpt:     "From the first unsigned meeting in a small Abuja office to 100 million streams — here's what the journey actually looked like, stripped of the highlights.",
    publishedAt: new Date("2024-09-02"),
    readingTime: 9,
  },
  {
    slug:        "faith-and-the-creative-process",
    category:    "Faith",
    title:       "What Happens When Your Faith and Your Craft Are the Same Thing",
    excerpt:     "For the Christian creative, faith isn't a context for your work. It's the method. Here's what that actually means in practice.",
    publishedAt: new Date("2024-08-20"),
    readingTime: 5,
  },
];

const categoryColors: Record<string, string> = {
  "Music Industry":   "text-gold-600",
  "Artist Management":"text-gold-600",
  "Faith":            "text-gold-600",
  "Technology":       "text-gold-600",
  "Entrepreneurship": "text-gold-600",
};

export function LatestWriting() {
  return (
    <section
      className="bg-navy-800 border-t border-half border-navy-600 py-section"
      aria-labelledby="writing-heading"
    >
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">

        {/* Header */}
        <div className="flex items-end justify-between mb-16 border-b border-half border-navy-600 pb-8">
          <div>
            <motion.div
              className="flex items-center gap-3 mb-4"
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
              <span className="font-body text-label-xs text-gold-600 uppercase-track">
                Thoughts & writing
              </span>
            </motion.div>
            <motion.h2
              id="writing-heading"
              className="font-display font-light text-cream-600"
              style={{ fontSize: "clamp(32px, 4vw, 48px)" }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
            >
              On the record.
            </motion.h2>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/writing">All writing</Link>
          </Button>
        </div>

        {/* Posts */}
        <div className="divide-y divide-navy-600">
          {posts.map((post, i) => (
            <motion.article
              key={post.slug}
              className="group py-10 grid grid-cols-1 md:grid-cols-[120px_1fr_200px] gap-6 md:gap-10 items-start"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1], delay: i * 0.1 }}
            >
              {/* Number */}
              <div className="hidden md:block">
                <span
                  className="font-display text-[48px] font-light leading-none text-navy-600 group-hover:text-navy-500 transition-colors duration-300"
                  aria-hidden="true"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>

              {/* Content */}
              <div>
                <div className="flex items-center gap-4 mb-3">
                  <span className={`font-body text-label-xs uppercase-track ${categoryColors[post.category] ?? "text-gold-600"}`}>
                    {post.category}
                  </span>
                  <span className="font-body text-label-xs text-navy-500 uppercase-track">
                    {post.readingTime} min read
                  </span>
                </div>
                <h3 className="font-display font-light text-cream-600 leading-snug mb-3 group-hover:text-gold-200 transition-colors duration-300"
                  style={{ fontSize: "clamp(18px, 2vw, 24px)" }}>
                  <Link href={`/writing/${post.slug}`} className="hover:text-gold-200 transition-colors duration-300">
                    {post.title}
                  </Link>
                </h3>
                <p className="font-body font-light text-body-sm text-navy-400 leading-relaxed max-w-[560px]">
                  {post.excerpt}
                </p>
              </div>

              {/* Meta + CTA */}
              <div className="flex md:flex-col items-start md:items-end justify-between md:justify-start gap-4 md:gap-6 pt-1">
                <time
                  dateTime={post.publishedAt.toISOString()}
                  className="font-body text-label-xs text-navy-500 uppercase-track"
                >
                  {formatDate(post.publishedAt, "MMM d, yyyy")}
                </time>
                <Link
                  href={`/writing/${post.slug}`}
                  className="font-body text-label-xs text-gold-600 uppercase-track flex items-center gap-2 hover:gap-3 transition-all duration-300"
                  aria-label={`Read: ${post.title}`}
                >
                  Read
                  <span className="h-px w-6 bg-gold-600 inline-block" aria-hidden="true" />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>

      </div>
    </section>
  );
}
```

---

## STEP 5 — PRESS / FEATURES SECTION

Create `src/components/sections/PressFeatures.tsx`:

```tsx
"use client";

import { motion } from "framer-motion";

// Update with real press mentions / features as they come
const pressItems = [
  { name: "SonsHub Media",        role: "Founded & leads"            },
  { name: "Yadah",                role: "Artist manager — 100M+ streams" },
  { name: "Gospel Music Mindustry", role: "10+ years"                },
  { name: "Nnamdi Azikiwe University", role: "Building Technology"   },
  { name: "Abuja, Nigeria",       role: "Based"                      },
];

export function PressFeatures() {
  return (
    <section
      className="bg-navy-900 border-t border-half border-navy-600 py-section-xs"
      aria-label="Credentials and affiliations"
    >
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">

        <motion.div
          className="flex items-center gap-3 mb-12"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div className="h-px w-8 bg-navy-500" aria-hidden="true" />
          <span className="font-body text-label-xs text-navy-500 uppercase-track">
            Credentials & affiliations
          </span>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-0.5">
          {pressItems.map((item, i) => (
            <motion.div
              key={item.name}
              className="border border-half border-navy-600 p-6 hover:border-navy-500 transition-colors duration-300"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: i * 0.08 }}
            >
              <p className="font-display font-light text-cream-600 leading-snug mb-2"
                style={{ fontSize: "16px" }}>
                {item.name}
              </p>
              <p className="font-body text-label-xs text-navy-400 uppercase-track leading-relaxed">
                {item.role}
              </p>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
```

> **Note:** This section will evolve over time. When press mentions, podcast appearances, or media features are available, replace `pressItems` with real content and add logos. The grid layout supports both text-only and logo+text variants.

---

## STEP 6 — CONTACT CTA STRIP

Create `src/components/sections/ContactCTA.tsx`:

```tsx
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";

export function ContactCTA() {
  return (
    <section
      className="bg-navy-700 border-t border-half border-navy-600 py-section"
      aria-labelledby="contact-cta-heading"
    >
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-12 items-center">

          {/* Left */}
          <div>
            <motion.div
              className="flex items-center gap-3 mb-8"
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
              <span className="font-body text-label-xs text-gold-600 uppercase-track">
                Let's connect
              </span>
            </motion.div>

            <motion.h2
              id="contact-cta-heading"
              className="font-display font-light text-cream-600 leading-tight mb-6"
              style={{ fontSize: "clamp(32px, 4.5vw, 56px)" }}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
            >
              Have something to say?<br />
              <span className="italic text-gold-600">I'm listening.</span>
            </motion.h2>

            <motion.p
              className="font-body font-light text-body-lg text-navy-300 max-w-[480px] leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
            >
              Whether it's a speaking invitation, a collaboration, a consulting conversation,
              or simply a message — the door is open to the right conversation.
            </motion.p>
          </div>

          {/* Right — CTAs */}
          <motion.div
            className="flex flex-col gap-4 shrink-0"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
          >
            <Button variant="primary" size="lg" asChild>
              <Link href="/connect">Send a message</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/books">Get the books</Link>
            </Button>

            {/* Response note */}
            <p className="font-body text-label-xs text-navy-500 uppercase-track text-center mt-2">
              Typically responds within 48 hours
            </p>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
```

---

## STEP 7 — UPDATE HOME PAGE

Replace the Phase 3 placeholder in `src/app/(public)/page.tsx` with the complete home page:

```tsx
import { WelcomeScreen }   from "@/components/sections/WelcomeScreen";
import { HeroSection }     from "@/components/sections/HeroSection";
import { AboutSnapshot }   from "@/components/sections/AboutSnapshot";
import { BooksPreview }    from "@/components/sections/BooksPreview";
import { LatestWriting }   from "@/components/sections/LatestWriting";
import { PressFeatures }   from "@/components/sections/PressFeatures";
import { ContactCTA }      from "@/components/sections/ContactCTA";

const HERO_CONTENT = {
  headline:     "Faith. Industry. Legacy.",
  subtext:
    "Founder of SonsHub Media. A decade building the Nigerian gospel music industry — managing artists, writing books, and building platforms that outlast the moment.",
  welcomeImage: "/images/chinonso-welcome.jpg",
  heroImage:    "/images/chinonso-hero.jpg",
};

export default function HomePage() {
  return (
    <>
      <WelcomeScreen
        imageSrc={HERO_CONTENT.welcomeImage}
        imageAlt="Chinonso Daniel"
      />
      <HeroSection
        headline={HERO_CONTENT.headline}
        subtext={HERO_CONTENT.subtext}
        imageSrc={HERO_CONTENT.heroImage}
        imageAlt="Chinonso Daniel — Founder, SonsHub Media"
      />
      <AboutSnapshot />
      <BooksPreview />
      <LatestWriting />
      <PressFeatures />
      <ContactCTA />
    </>
  );
}
```

---

## STEP 8 — PLACEHOLDER IMAGES

Ensure these image paths exist in `public/images/`. Create solid-color JPG placeholders if the real photos are not yet available:

- `chinonso-about.jpg` — same as hero image is fine for now
- `book-dear-artist-manager.jpg` — book cover placeholder
- `book-no-funds-pit.jpg` — book cover placeholder

Create a simple placeholder script at `scripts/create-placeholders.js`:

```javascript
const fs   = require("fs");
const path = require("path");

// Creates minimal valid JPG placeholder files (solid color, 1×1px)
// Replace all files in public/images/ with real assets before launch

const placeholders = [
  "chinonso-about.jpg",
  "book-dear-artist-manager.jpg",
  "book-no-funds-pit.jpg",
];

const dir = path.join(__dirname, "../public/images");
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

// Minimal valid JPEG (1x1 navy pixel)
const jpegBytes = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
  0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0xff, 0xdb, 0x00, 0x43,
  0x00, 0x08, 0x06, 0x06, 0x07, 0x06, 0x05, 0x08, 0x07, 0x07, 0x07, 0x09,
  0x09, 0x08, 0x0a, 0x0c, 0x14, 0x0d, 0x0c, 0x0b, 0x0b, 0x0c, 0x19, 0x12,
  0x13, 0x0f, 0x14, 0x1d, 0x1a, 0x1f, 0x1e, 0x1d, 0x1a, 0x1c, 0x1c, 0x20,
  0x24, 0x2e, 0x27, 0x20, 0x22, 0x2c, 0x23, 0x1c, 0x1c, 0x28, 0x37, 0x29,
  0x2c, 0x30, 0x31, 0x34, 0x34, 0x34, 0x1f, 0x27, 0x39, 0x3d, 0x38, 0x32,
  0x3c, 0x2e, 0x33, 0x34, 0x32, 0xff, 0xc0, 0x00, 0x0b, 0x08, 0x00, 0x01,
  0x00, 0x01, 0x01, 0x01, 0x11, 0x00, 0xff, 0xc4, 0x00, 0x1f, 0x00, 0x00,
  0x01, 0x05, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01, 0x00, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08,
  0x09, 0x0a, 0x0b, 0xff, 0xc4, 0x00, 0xb5, 0x10, 0x00, 0x02, 0x01, 0x03,
  0x03, 0x02, 0x04, 0x03, 0x05, 0x05, 0x04, 0x04, 0x00, 0x00, 0x01, 0x7d,
  0x01, 0x02, 0x03, 0x00, 0x04, 0x11, 0x05, 0x12, 0x21, 0x31, 0x41, 0x06,
  0x13, 0x51, 0x61, 0x07, 0x22, 0x71, 0x14, 0x32, 0x81, 0x91, 0xa1, 0x08,
  0x23, 0x42, 0xb1, 0xc1, 0x15, 0x52, 0xd1, 0xf0, 0x24, 0x33, 0x62, 0x72,
  0x82, 0x09, 0x0a, 0x16, 0x17, 0x18, 0x19, 0x1a, 0x25, 0x26, 0x27, 0x28,
  0x29, 0x2a, 0x34, 0x35, 0x36, 0x37, 0x38, 0x39, 0x3a, 0x43, 0x44, 0x45,
  0x46, 0x47, 0x48, 0x49, 0x4a, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58, 0x59,
  0x5a, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69, 0x6a, 0x73, 0x74, 0x75,
  0x76, 0x77, 0x78, 0x79, 0x7a, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89,
  0x8a, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97, 0x98, 0x99, 0x9a, 0xa2, 0xa3,
  0xa4, 0xa5, 0xa6, 0xa7, 0xa8, 0xa9, 0xaa, 0xb2, 0xb3, 0xb4, 0xb5, 0xb6,
  0xb7, 0xb8, 0xb9, 0xba, 0xc2, 0xc3, 0xc4, 0xc5, 0xc6, 0xc7, 0xc8, 0xc9,
  0xca, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8, 0xd9, 0xda, 0xe1, 0xe2,
  0xe3, 0xe4, 0xe5, 0xe6, 0xe7, 0xe8, 0xe9, 0xea, 0xf1, 0xf2, 0xf3, 0xf4,
  0xf5, 0xf6, 0xf7, 0xf8, 0xf9, 0xfa, 0xff, 0xda, 0x00, 0x08, 0x01, 0x01,
  0x00, 0x00, 0x3f, 0x00, 0xfb, 0xd3, 0xff, 0xd9,
]);

placeholders.forEach((filename) => {
  const filepath = path.join(dir, filename);
  if (!fs.existsSync(filepath)) {
    fs.writeFileSync(filepath, jpegBytes);
    console.log(`Created placeholder: ${filename}`);
  } else {
    console.log(`Already exists, skipping: ${filename}`);
  }
});

console.log("Done. Replace all placeholder images with real assets before launch.");
```

Run it once:
```bash
node scripts/create-placeholders.js
```

---

## STEP 9 — NEXT.JS IMAGE DOMAINS CONFIG

Update `next.config.ts` to allow local images and future CDN if needed:

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  experimental: {
    optimizePackageImports: ["framer-motion", "lucide-react"],
  },
};

export default nextConfig;
```

---

## STEP 10 — VERIFICATION

After all steps:

1. Run `node scripts/create-placeholders.js` to create any missing placeholder images
2. Run `npm run dev`
3. Open `http://localhost:3000`
4. Scroll through the full home page — verify all 7 sections render:
   - Welcome screen (full viewport)
   - Hero (name, tagline, stats)
   - About Snapshot (bio, pull quote, credential chips)
   - Books Preview (2 book cards, prices in NGN + USD)
   - Latest Writing (3 post rows)
   - Press / Features (credential grid)
   - Contact CTA (headline + two buttons)
5. Verify all scroll animations trigger correctly — no elements permanently hidden
6. Run `npm run build` — must pass clean with no TypeScript errors

---

## PHASE 3 COMPLETE WHEN:

- [ ] All 5 new section components created in `src/components/sections/`
- [ ] `SectionWrapper` utility component created
- [ ] Home page imports and renders all 7 sections (welcome + hero + 5 new)
- [ ] Placeholder images exist for all image paths referenced
- [ ] All animations work on scroll
- [ ] No TypeScript errors
- [ ] `npm run build` passes clean

---

## CONTENT NOTES (for your reference)

**AboutSnapshot pull quote** — `"I don't just manage artists — I build the world they need to exist in."` — update this to your actual preferred quote before launch. It should be something you've actually said or believe deeply.

**LatestWriting** — the three placeholder posts use realistic titles and excerpts based on your actual expertise. When you start publishing real posts in Phase 6 (Writing/Blog), these will be replaced dynamically by Phase 8 (CMS wiring).

**PressFeatures** — currently shows credentials. When you accumulate real press mentions (interviews, podcast appearances, media features), replace the `pressItems` array with real items and add logo images.

**BooksPreview prices** — ₦5,000 / $4 and ₦3,500 / $3 are placeholders. Update with your actual pricing in this file now, and they will later be pulled from the database when Phase 8 is complete.
