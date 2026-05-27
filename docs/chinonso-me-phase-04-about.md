# chinonso.me — Phase 4: About Page
> Cursor AI Prompt — paste this entire prompt into Cursor composer (Agent mode)

---

## CONTEXT

Phases 1–3 are complete. The home page is fully built. Design system, components, and layout are all in place.

This phase builds the **About page** at `/about` — the most personal, narrative-driven page on the site. It must feel like reading a well-written long-form profile, not a CV. The goal is to make a visitor feel they know Chinonso before they finish the page.

**Page sections (in order):**
1. **Page Hero** — full-width cinematic opener, not as tall as the home hero, but atmospheric
2. **The Story** — long-form narrative in editorial layout with pull quotes
3. **Career Timeline** — animated milestone timeline
4. **What I Do** — the three verticals (music executive, web development, publishing) treated as distinct disciplines
5. **By the Numbers** — key stats in a striking display layout
6. **Books CTA** — transition into the books section

**Design rules:**
- Same navy/gold/cream palette and typography as established
- This page feels more like a magazine editorial than the home page
- More text-heavy but never dense — generous whitespace, large typography, deliberate pacing
- The timeline is the most visually complex element — animated, precise
- No page header image required — the hero handles atmosphere

---

## STEP 1 — ABOUT PAGE HERO

Create `src/components/sections/about/AboutHero.tsx`:

```tsx
"use client";

import Image from "next/image";
import { motion } from "framer-motion";

export function AboutHero() {
  return (
    <section
      className="relative w-full bg-navy-950 overflow-hidden"
      style={{ minHeight: "70vh" }}
      aria-labelledby="about-hero-heading"
    >
      {/* Background image — atmospheric, not dominant */}
      <div className="absolute inset-0">
        <Image
          src="/images/chinonso-about.jpg"
          alt=""
          fill
          priority
          className="object-cover object-center opacity-30"
          sizes="100vw"
          aria-hidden="true"
        />
        {/* Deep overlay — image is texture, not subject */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, #0d1726 0%, #0d172660 40%, #0d1726 100%)",
          }}
          aria-hidden="true"
        />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-screen-2xl mx-auto px-10 md:px-16 flex flex-col justify-end"
        style={{ minHeight: "70vh", paddingBottom: "80px" }}>

        {/* Breadcrumb */}
        <motion.div
          className="flex items-center gap-3 mb-10"
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        >
          <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">
            The story
          </span>
        </motion.div>

        {/* Heading */}
        <motion.h1
          id="about-hero-heading"
          className="font-display font-light text-cream-600 leading-none mb-8"
          style={{ fontSize: "clamp(48px, 7vw, 88px)" }}
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
        >
          A decade in<br />
          <span className="italic text-gold-600">the Mindustry.</span>
        </motion.h1>

        {/* Subtext */}
        <motion.p
          className="font-body font-light text-body-xl text-navy-300 max-w-[560px] leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
        >
          Gospel executive, artist manager, web developer, author. Based in Abuja, Nigeria.
          Building the infrastructure the gospel music world deserves.
        </motion.p>

        {/* Decorative corner — bottom right */}
        <div
          className="absolute bottom-10 right-16 w-16 h-16 border-b border-r border-half border-gold-600 opacity-20"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
```

---

## STEP 2 — THE STORY (NARRATIVE)

Create `src/components/sections/about/AboutStory.tsx`:

```tsx
"use client";

import { motion } from "framer-motion";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1], delay },
});

export function AboutStory() {
  return (
    <section
      className="bg-navy-700 py-section border-t border-half border-navy-600"
      aria-labelledby="about-story-heading"
    >
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-16 lg:gap-24">

          {/* Left — sticky label */}
          <div className="lg:sticky lg:top-32 lg:self-start">
            <motion.div {...fadeUp(0)}>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px w-6 bg-gold-600" aria-hidden="true" />
                <span className="font-body text-label-xs text-gold-600 uppercase-track">Background</span>
              </div>
              <h2
                id="about-story-heading"
                className="font-display font-light text-cream-600 leading-tight"
                style={{ fontSize: "clamp(24px, 2.5vw, 32px)" }}
              >
                The story<br />
                <span className="italic text-gold-600">so far.</span>
              </h2>
              <div className="mt-8 pt-8 border-t border-half border-navy-600">
                <p className="font-body text-label-xs text-navy-500 uppercase-track mb-2">Based</p>
                <p className="font-body font-light text-body-sm text-navy-300">Abuja, Nigeria</p>
              </div>
              <div className="mt-5">
                <p className="font-body text-label-xs text-navy-500 uppercase-track mb-2">Company</p>
                <p className="font-body font-light text-body-sm text-navy-300">SonsHub Media Ltd</p>
              </div>
              <div className="mt-5">
                <p className="font-body text-label-xs text-navy-500 uppercase-track mb-2">Education</p>
                <p className="font-body font-light text-body-sm text-navy-300">
                  Building Technology<br />
                  Nnamdi Azikiwe University
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right — narrative */}
          <div className="space-y-10">

            <motion.p
              className="font-body font-light text-body-xl text-navy-300 leading-relaxed"
              {...fadeUp(0.1)}
            >
              Okafor Chinonso Daniel didn't set out to build a music company. He set out to serve.
              What began as a commitment to the gospel — to the message and the ministry behind it —
              gradually revealed that the music carrying that message needed more than talent to
              reach the world. It needed infrastructure.
            </motion.p>

            {/* Pull quote 1 */}
            <motion.blockquote
              className="border-l-2 border-gold-600 pl-8 py-2"
              {...fadeUp(0.15)}
            >
              <p className="font-display italic font-light text-gold-200 leading-snug"
                style={{ fontSize: "clamp(22px, 2.5vw, 30px)" }}>
                "Gospel music in Nigeria has the anointing. What it often lacks is the architecture."
              </p>
            </motion.blockquote>

            <motion.p
              className="font-body font-light text-body-xl text-navy-300 leading-relaxed"
              {...fadeUp(0.2)}
            >
              He founded SonsHub Media Ltd in Abuja — a gospel music label and media company built
              to provide exactly that architecture. From artist development to digital distribution,
              from web platforms to brand strategy, SonsHub became the environment in which
              international gospel music minister Yadah found her global footing.
            </motion.p>

            <motion.p
              className="font-body font-light text-body-xl text-navy-300 leading-relaxed"
              {...fadeUp(0.25)}
            >
              As Yadah's manager and the label's founder, Chinonso has spent close to a decade
              navigating the intersection of faith, art, and commerce — stewarding an artist
              from local stages in Abuja to over 100 million streams globally, across Spotify,
              YouTube, and Audiomack.
            </motion.p>

            {/* Pull quote 2 */}
            <motion.blockquote
              className="border-l-2 border-gold-600 pl-8 py-2"
              {...fadeUp(0.3)}
            >
              <p className="font-display italic font-light text-gold-200 leading-snug"
                style={{ fontSize: "clamp(22px, 2.5vw, 30px)" }}>
                "I don't just manage artists. I build the world they need to exist in."
              </p>
            </motion.blockquote>

            <motion.p
              className="font-body font-light text-body-xl text-navy-300 leading-relaxed"
              {...fadeUp(0.35)}
            >
              Alongside his executive work, Chinonso is a self-taught web developer — building
              the digital platforms that SonsHub and its artists depend on, from artist websites
              to ticketing systems to full-scale web applications. His background in Building
              Technology from Nnamdi Azikiwe University informs a builder's instinct: every
              system needs a strong foundation.
            </motion.p>

            <motion.p
              className="font-body font-light text-body-xl text-navy-300 leading-relaxed"
              {...fadeUp(0.4)}
            >
              His two published books — <em className="text-gold-200">Dear Artist Manager</em> and{" "}
              <em className="text-gold-200">The Starting Christian Creative & the "No Funds" Pit</em> —
              are the written crystallisation of that decade: direct, practical, and addressed
              specifically to the Nigerian gospel music world he knows from the inside.
            </motion.p>

            <motion.p
              className="font-body font-light text-body-xl text-navy-300 leading-relaxed"
              {...fadeUp(0.45)}
            >
              This website is a personal space — not a company page. It is where he writes, shares
              his books, and engages with the conversations that matter: faith, industry, creativity,
              and the long work of building something that lasts.
            </motion.p>
          </div>
        </div>
      </div>
    </section>
  );
}
```

---

## STEP 3 — CAREER TIMELINE

Create `src/components/sections/about/CareerTimeline.tsx`:

```tsx
"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";

const milestones = [
  {
    year:  "2015",
    title: "The beginning",
    body:  "Entered the Nigerian gospel music space. First steps in artist management and music ministry support in Abuja.",
    type:  "foundation",
  },
  {
    year:  "2017",
    title: "SonsHub Media founded",
    body:  "Established SonsHub Media Ltd in Abuja — a gospel music label and media company built to give Nigerian gospel music world-class infrastructure.",
    type:  "milestone",
  },
  {
    year:  "2018",
    title: "Yadah partnership begins",
    body:  "Began formally managing gospel music minister Yadah. Built the artistic and commercial framework that would carry her music globally.",
    type:  "milestone",
  },
  {
    year:  "2020",
    title: "Digital expansion",
    body:  "Launched SonsHub's digital distribution and web development arm. Began building platforms and web properties for the label and its artists.",
    type:  "growth",
  },
  {
    year:  "2022",
    title: "100 million streams",
    body:  "Yadah crosses 100 million streams across global platforms — a landmark for Nigerian gospel music and a validation of the SonsHub model.",
    type:  "milestone",
  },
  {
    year:  "2023",
    title: "Dear Artist Manager published",
    body:  "Released the first book — a practical guide for Nigerian Christian artist managers, drawn from eight years in the room where decisions are made.",
    type:  "growth",
  },
  {
    year:  "2024",
    title: "The No Funds Pit published",
    body:  "Second book released — addressing the starting Christian creative with no resources, bridging faith and the practical realities of creative work.",
    type:  "growth",
  },
  {
    year:  "Now",
    title: "Building forward",
    body:  "Continuing to build SonsHub Media, manage Yadah's global ministry, develop web platforms, write, and invest in the gospel music ecosystem.",
    type:  "present",
  },
];

const typeStyles: Record<string, string> = {
  foundation: "border-navy-500",
  milestone:  "border-gold-600",
  growth:     "border-navy-400",
  present:    "border-gold-600",
};

const dotStyles: Record<string, string> = {
  foundation: "bg-navy-500",
  milestone:  "bg-gold-600",
  growth:     "bg-navy-400",
  present:    "bg-gold-600 ring-2 ring-gold-600 ring-offset-2 ring-offset-navy-800",
};

interface TimelineItemProps {
  item: (typeof milestones)[0];
  index: number;
  isLast: boolean;
}

function TimelineItem({ item, index, isLast }: TimelineItemProps) {
  const ref    = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <div ref={ref} className="relative grid grid-cols-[80px_1fr] md:grid-cols-[120px_1fr] gap-6 md:gap-10">

      {/* Year column */}
      <div className="flex flex-col items-end pt-1">
        <motion.span
          className={cn(
            "font-display font-light leading-none",
            item.type === "present" || item.type === "milestone"
              ? "text-gold-600"
              : "text-navy-400",
            item.year === "Now" ? "text-[18px]" : "text-[16px] md:text-[18px]"
          )}
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          {item.year}
        </motion.span>
      </div>

      {/* Line + dot */}
      <div className="relative">
        {/* Vertical line */}
        {!isLast && (
          <motion.div
            className="absolute left-[-17px] md:left-[-21px] top-3 bottom-0 w-px bg-navy-600"
            initial={{ scaleY: 0, originY: 0 }}
            animate={inView ? { scaleY: 1 } : { scaleY: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
            style={{ transformOrigin: "top" }}
            aria-hidden="true"
          />
        )}

        {/* Dot */}
        <motion.div
          className={cn(
            "absolute left-[-21px] md:left-[-25px] top-[6px] w-2 h-2 rounded-full",
            dotStyles[item.type]
          )}
          initial={{ scale: 0 }}
          animate={inView ? { scale: 1 } : { scale: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          aria-hidden="true"
        />

        {/* Content */}
        <motion.div
          className={cn(
            "pb-12 border-l border-half pl-8",
            typeStyles[item.type],
            isLast && "pb-0"
          )}
          initial={{ opacity: 0, x: 16 }}
          animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 16 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
        >
          <h3
            className={cn(
              "font-display font-light leading-snug mb-2",
              item.type === "milestone" || item.type === "present"
                ? "text-cream-600"
                : "text-navy-200"
            )}
            style={{ fontSize: "clamp(18px, 1.8vw, 22px)" }}
          >
            {item.title}
          </h3>
          <p className="font-body font-light text-body-md text-navy-400 leading-relaxed max-w-[480px]">
            {item.body}
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export function CareerTimeline() {
  return (
    <section
      className="bg-navy-800 py-section border-t border-half border-navy-600"
      aria-labelledby="timeline-heading"
    >
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">

        {/* Header */}
        <div className="mb-16">
          <motion.div
            className="flex items-center gap-3 mb-4"
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
            <span className="font-body text-label-xs text-gold-600 uppercase-track">
              Timeline
            </span>
          </motion.div>
          <motion.h2
            id="timeline-heading"
            className="font-display font-light text-cream-600 leading-none"
            style={{ fontSize: "clamp(32px, 4vw, 48px)" }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          >
            The journey.
          </motion.h2>
        </div>

        {/* Timeline */}
        <div className="max-w-[680px]">
          {milestones.map((item, i) => (
            <TimelineItem
              key={item.year + item.title}
              item={item}
              index={i}
              isLast={i === milestones.length - 1}
            />
          ))}
        </div>

      </div>
    </section>
  );
}
```

---

## STEP 4 — WHAT I DO

Create `src/components/sections/about/WhatIDo.tsx`:

```tsx
"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const disciplines = [
  {
    number:  "01",
    area:    "Gospel Music Executive",
    lead:    "Building the infrastructure gospel music needs to reach the world.",
    body:    "Through SonsHub Media Ltd, the work spans artist development, label operations, digital distribution strategy, royalty management, brand partnerships, and long-term career architecture for gospel artists. This is not talent scouting — it is world-building.",
    tags:    ["Artist Management", "Label Operations", "Distribution Strategy", "Brand Development", "Royalty Management"],
  },
  {
    number:  "02",
    area:    "Web Development",
    lead:    "Full-stack platforms for artists, labels, and creative organisations.",
    body:    "Building production-grade web applications using Next.js, TypeScript, and modern infrastructure. Specialising in artist websites, music platforms, ticketing systems, e-commerce, and admin dashboards — systems designed to be owned and operated by the people they serve.",
    tags:    ["Next.js", "TypeScript", "Tailwind CSS", "Prisma", "PostgreSQL", "System Architecture"],
  },
  {
    number:  "03",
    area:    "Publishing & Consulting",
    lead:    "Writing the things the gospel music industry never wrote down.",
    body:    "Two published books addressing the practical realities of Nigerian gospel music — for artist managers and for the starting Christian creative. Beyond books, this work includes music industry consulting for artists, managers, and organisations navigating the Mindustry.",
    tags:    ["Author", "Music Industry Consulting", "Artist Education", "Gospel Mindustry"],
  },
];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1], delay },
});

export function WhatIDo() {
  return (
    <section
      className="bg-navy-700 py-section border-t border-half border-navy-600"
      aria-labelledby="what-i-do-heading"
    >
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">

        {/* Header */}
        <div className="mb-16 border-b border-half border-navy-600 pb-10">
          <motion.div className="flex items-center gap-3 mb-4" {...fadeUp(0)}>
            <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
            <span className="font-body text-label-xs text-gold-600 uppercase-track">Disciplines</span>
          </motion.div>
          <motion.h2
            id="what-i-do-heading"
            className="font-display font-light text-cream-600 leading-none"
            style={{ fontSize: "clamp(32px, 4vw, 48px)" }}
            {...fadeUp(0.1)}
          >
            What I do.
          </motion.h2>
        </div>

        {/* Disciplines */}
        <div className="divide-y divide-navy-600">
          {disciplines.map((d, i) => (
            <motion.div
              key={d.number}
              className="grid grid-cols-1 lg:grid-cols-[80px_280px_1fr] gap-6 lg:gap-12 py-12 group"
              {...fadeUp(0.1 + i * 0.12)}
            >
              {/* Number */}
              <div className="hidden lg:flex items-start pt-1">
                <span
                  className="font-display text-[48px] font-light text-navy-600 leading-none group-hover:text-navy-500 transition-colors duration-300"
                  aria-hidden="true"
                >
                  {d.number}
                </span>
              </div>

              {/* Area + lead */}
              <div className="pt-1">
                <h3
                  className="font-display font-light text-gold-600 leading-tight mb-3"
                  style={{ fontSize: "clamp(18px, 1.8vw, 22px)" }}
                >
                  {d.area}
                </h3>
                <p className="font-body font-light text-body-sm text-navy-300 leading-relaxed italic">
                  {d.lead}
                </p>
              </div>

              {/* Body + tags */}
              <div>
                <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed mb-6">
                  {d.body}
                </p>
                <div className="flex flex-wrap gap-2">
                  {d.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-body text-label-xs text-navy-400 border border-half border-navy-600 px-3 py-1.5 uppercase-track"
                    >
                      {tag}
                    </span>
                  ))}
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

---

## STEP 5 — BY THE NUMBERS

Create `src/components/sections/about/ByTheNumbers.tsx`:

```tsx
"use client";

import { motion, useInView, useMotionValue, useSpring, animate } from "framer-motion";
import { useRef, useEffect } from "react";

const stats = [
  { value: 10,    suffix: "+",  label: "Years in gospel music",    sublabel: "The Mindustry"          },
  { value: 100,   suffix: "M+", label: "Artist streams globally",   sublabel: "Yadah — across platforms" },
  { value: 2,     suffix: "",   label: "Published books",           sublabel: "Digital, available now" },
  { value: 1,     suffix: "",   label: "Label founded",             sublabel: "SonsHub Media Ltd"      },
];

function CountUp({ value, suffix }: { value: number; suffix: string }) {
  const ref    = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const count  = useMotionValue(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(count, value, {
      duration: 1.8,
      ease: "easeOut",
      onUpdate: (v) => {
        if (ref.current) {
          ref.current.textContent = Math.round(v) + suffix;
        }
      },
    });
    return controls.stop;
  }, [inView, value, suffix, count]);

  return (
    <span ref={ref} aria-label={`${value}${suffix}`}>
      0{suffix}
    </span>
  );
}

export function ByTheNumbers() {
  return (
    <section
      className="bg-navy-900 py-section border-t border-half border-navy-600"
      aria-labelledby="numbers-heading"
    >
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">

        {/* Header */}
        <motion.div
          className="flex items-center gap-3 mb-16"
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
          <h2
            id="numbers-heading"
            className="font-body text-label-xs text-gold-600 uppercase-track"
          >
            By the numbers
          </h2>
        </motion.div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-0.5">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              className="border border-half border-navy-600 p-8 lg:p-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: i * 0.1 }}
            >
              {/* Big number */}
              <p
                className="font-display font-light text-gold-600 leading-none mb-4"
                style={{ fontSize: "clamp(48px, 5vw, 72px)" }}
              >
                <CountUp value={stat.value} suffix={stat.suffix} />
              </p>
              {/* Label */}
              <p className="font-body font-light text-body-md text-cream-600 mb-1">
                {stat.label}
              </p>
              {/* Sublabel */}
              <p className="font-body text-label-xs text-navy-500 uppercase-track">
                {stat.sublabel}
              </p>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
```

---

## STEP 6 — BOOKS CTA (ABOUT PAGE VERSION)

Create `src/components/sections/about/AboutBooksCTA.tsx`:

```tsx
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";

export function AboutBooksCTA() {
  return (
    <section
      className="bg-navy-800 py-section border-t border-half border-navy-600"
      aria-labelledby="about-books-cta-heading"
    >
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* Left */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
              <span className="font-body text-label-xs text-gold-600 uppercase-track">
                Published works
              </span>
            </div>
            <h2
              id="about-books-cta-heading"
              className="font-display font-light text-cream-600 leading-tight mb-6"
              style={{ fontSize: "clamp(32px, 4vw, 48px)" }}
            >
              The decade,<br />
              <span className="italic text-gold-600">written down.</span>
            </h2>
            <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed max-w-[440px]">
              Two books. Both rooted in direct experience. Both written for the specific world
              of Nigerian gospel music — for the manager in the room, and for the creative
              who hasn't yet found the door.
            </p>
          </motion.div>

          {/* Right — book titles */}
          <motion.div
            className="space-y-0"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          >
            {[
              {
                num:   "01",
                title: "Dear Artist Manager",
                href:  "/books/dear-artist-manager",
              },
              {
                num:   "02",
                title: "The Starting Christian Creative & the \"No Funds\" Pit",
                href:  "/books/no-funds-pit",
              },
            ].map((book) => (
              <Link
                key={book.num}
                href={book.href}
                className="group flex items-start gap-6 py-7 border-b border-half border-navy-600 hover:border-gold-600 transition-colors duration-300 last:border-b-0"
              >
                <span
                  className="font-display text-[32px] font-light text-navy-600 leading-none group-hover:text-navy-500 transition-colors duration-300 shrink-0 pt-1"
                  aria-hidden="true"
                >
                  {book.num}
                </span>
                <div className="flex-1">
                  <h3
                    className="font-display font-light text-cream-600 group-hover:text-gold-200 transition-colors duration-300 leading-tight"
                    style={{ fontSize: "clamp(18px, 1.8vw, 22px)" }}
                  >
                    {book.title}
                  </h3>
                  <p className="font-body text-label-xs text-navy-500 uppercase-track mt-2">
                    Digital · Get your copy
                  </p>
                </div>
                <span
                  className="shrink-0 mt-2 font-body text-label-xs text-gold-600 uppercase-track flex items-center gap-2 group-hover:gap-3 transition-all duration-300"
                  aria-hidden="true"
                >
                  <span className="h-px w-6 bg-gold-600 inline-block" />
                </span>
              </Link>
            ))}

            <div className="pt-8">
              <Button variant="primary" size="md" asChild>
                <Link href="/books">Browse all books</Link>
              </Button>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
```

---

## STEP 7 — ABOUT PAGE ROUTE

Update `src/app/(public)/about/page.tsx`:

```tsx
import type { Metadata } from "next";
import { AboutHero }      from "@/components/sections/about/AboutHero";
import { AboutStory }     from "@/components/sections/about/AboutStory";
import { CareerTimeline } from "@/components/sections/about/CareerTimeline";
import { WhatIDo }        from "@/components/sections/about/WhatIDo";
import { ByTheNumbers }   from "@/components/sections/about/ByTheNumbers";
import { AboutBooksCTA }  from "@/components/sections/about/AboutBooksCTA";
import { ContactCTA }     from "@/components/sections/ContactCTA";

export const metadata: Metadata = {
  title: "About",
  description:
    "The story of Okafor Chinonso Daniel — gospel music executive, founder of SonsHub Media, artist manager, web developer, and author. Based in Abuja, Nigeria.",
  openGraph: {
    title: "About — Chinonso Daniel",
    description:
      "A decade in the gospel music industry. Founder of SonsHub Media, manager of Yadah, author of two books.",
  },
};

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <AboutStory />
      <CareerTimeline />
      <WhatIDo />
      <ByTheNumbers />
      <AboutBooksCTA />
      <ContactCTA />
    </>
  );
}
```

---

## STEP 8 — ABOUT COMPONENTS FOLDER

Create the subfolder structure:

```
src/components/sections/about/
├── AboutHero.tsx
├── AboutStory.tsx
├── CareerTimeline.tsx
├── WhatIDo.tsx
├── ByTheNumbers.tsx
└── AboutBooksCTA.tsx
```

All six files are created in Steps 1–6. Confirm the folder exists before running.

---

## STEP 9 — VERIFICATION

1. Run `npm run dev`
2. Open `http://localhost:3000/about`
3. Verify all 7 sections render in order:
   - Page hero (atmospheric, image as texture)
   - Story (narrative, pull quotes, two-column layout with sticky label)
   - Timeline (animated dots, lines, staggered entries)
   - What I Do (three discipline rows)
   - By the Numbers (count-up animation on scroll into view)
   - Books CTA (two book links + button)
   - Contact CTA (shared component from home page)
4. Verify count-up animation fires when stats section enters viewport
5. Verify timeline dots and lines animate in sequence
6. Run `npm run build` — must pass clean

---

## PHASE 4 COMPLETE WHEN:

- [ ] `/about` page renders all 7 sections cleanly
- [ ] All section components created in `src/components/sections/about/`
- [ ] Timeline animation works (dots scale in, lines grow, content slides in)
- [ ] Count-up numbers animate when scrolled into view
- [ ] No TypeScript errors
- [ ] `npm run build` passes clean

---

## CONTENT NOTES

**Pull quotes** — two quotes are embedded in `AboutStory.tsx`. Review both and update them to reflect your actual voice before launch. These are the most visible text on the page after the headline.

**Timeline** — dates are approximations based on context. Correct any years that don't match your actual history before launch.

**WhatIDo body copy** — written to accurately represent your work. Review and adjust any phrasing that doesn't feel authentically yours.

**ByTheNumbers** — the `1` stat for "Label founded" is intentionally minimal. Add more stats as they become relevant (e.g. number of artists managed, events produced, etc.).
