# chinonso.me — Phase 2: Welcome Screen → Hero Scroll Sequence
> Cursor AI Prompt — paste this entire prompt into Cursor composer (Agent mode)

---

## CONTEXT

Phase 1 is complete. The design system, Prisma schema, auth, and folder structure are all in place.

This phase builds the **cinematic opening experience** of chinonso.me — the single most important UI on the entire site. It must feel like a luxury film opening, not a web template.

**The sequence:**
1. **Welcome Screen** — full viewport, image dominant, name only, stillness
2. **On scroll** — the welcome image scales up (zoom in), dissolves/clips into the right panel of the hero layout as the hero copy animates in line by line
3. **Hero Section** — full layout locks in with nav visible, tagline, subtext, CTAs, and image in right panel

**Animation engine:** GSAP + ScrollTrigger for the scroll-driven sequence. Framer Motion for component-level stagger animations once the hero is revealed.

**Design reference:**
- Primary bg: `#22314c` (navy-700)
- Accent: `#c9a163` (gold-600)
- Text: `#efe7d5` (cream-600)
- Display font: Cormorant Garamond (serif)
- Body font: Outfit (sans)
- All borders: 0.5px `#2d3f60`

---

## TASK

Build the complete home page opening sequence. This replaces the placeholder `src/app/(public)/page.tsx`. Do not touch any other pages.

---

## STEP 1 — GSAP SETUP

Create `src/lib/gsap.ts` to register GSAP plugins safely in Next.js:

```typescript
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };
```

---

## STEP 2 — IMAGE COMPONENT WRAPPER

Create `src/components/ui/ParallaxImage.tsx`:

```tsx
"use client";

import { useRef, useEffect } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface ParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  priority?: boolean;
  parallaxAmount?: number; // 0–1, how much vertical parallax
}

export function ParallaxImage({
  src,
  alt,
  className,
  containerClassName,
  priority = false,
  parallaxAmount = 0.2,
}: ParallaxImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const image = imageRef.current;
    if (!container || !image) return;

    const tl = gsap.fromTo(
      image,
      { yPercent: -parallaxAmount * 50 },
      {
        yPercent: parallaxAmount * 50,
        ease: "none",
        scrollTrigger: {
          trigger: container,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );

    return () => {
      tl.kill();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [parallaxAmount]);

  return (
    <div
      ref={containerRef}
      className={cn("overflow-hidden", containerClassName)}
    >
      <div ref={imageRef} className={cn("w-full h-full scale-110", className)}>
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          className="object-cover object-center"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
      </div>
    </div>
  );
}
```

---

## STEP 3 — WELCOME SCREEN COMPONENT

Create `src/components/sections/WelcomeScreen.tsx`:

```tsx
"use client";

import { useRef, useEffect } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface WelcomeScreenProps {
  imageSrc: string;
  imageAlt?: string;
}

export function WelcomeScreen({
  imageSrc,
  imageAlt = "Chinonso Daniel",
}: WelcomeScreenProps) {
  const sectionRef   = useRef<HTMLElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const imageRef     = useRef<HTMLDivElement>(null);
  const overlayRef   = useRef<HTMLDivElement>(null);
  const contentRef   = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  // Entry animation — on mount
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.3 });

      // Image scales in from slightly smaller
      tl.fromTo(
        imageRef.current,
        { scale: 1.08, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.6, ease: "power3.out" }
      )
      // Name fades up
      .fromTo(
        ".welcome-name-char",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.0, ease: "power3.out", stagger: 0.06 },
        "-=1.0"
      )
      // Eyebrow line fades in
      .fromTo(
        ".welcome-eyebrow",
        { opacity: 0, x: -16 },
        { opacity: 1, x: 0, duration: 0.7, ease: "power2.out" },
        "-=0.6"
      )
      // Scroll hint pulses in
      .fromTo(
        scrollHintRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
        "-=0.2"
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Scroll-driven transition: image zooms and content fades out
  useEffect(() => {
    const section  = sectionRef.current;
    const imageWrap = imageWrapRef.current;
    const overlay  = overlayRef.current;
    const content  = contentRef.current;

    if (!section || !imageWrap || !overlay || !content) return;

    const ctx = gsap.context(() => {
      // As user scrolls down through the welcome section,
      // image slowly zooms in (scale up) and content fades out
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: 1.2,
          pin: true,
          anticipatePin: 1,
        },
      });

      tl
        // Image zooms in as scroll begins
        .to(imageRef.current, {
          scale: 1.18,
          ease: "none",
        }, 0)
        // Overlay deepens slightly
        .to(overlay, {
          opacity: 0.75,
          ease: "none",
        }, 0)
        // Content fades and lifts slightly
        .to(content, {
          opacity: 0,
          y: -30,
          ease: "power1.in",
        }, 0)
        // Scroll hint fades first
        .to(scrollHintRef.current, {
          opacity: 0,
          ease: "none",
        }, 0);
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-screen overflow-hidden bg-navy-950"
      aria-label="Welcome"
    >
      {/* Background image */}
      <div ref={imageWrapRef} className="absolute inset-0 w-full h-full">
        <div ref={imageRef} className="absolute inset-0 w-full h-full">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
        </div>
      </div>

      {/* Gradient overlay — bottom heavy, reveals name */}
      <div
        ref={overlayRef}
        className="absolute inset-0 z-10"
        style={{
          background:
            "linear-gradient(to top, #0d1726 0%, #0d172680 40%, transparent 70%), linear-gradient(to right, #0d172640 0%, transparent 60%)",
          opacity: 0.65,
        }}
      />

      {/* Top corners — context labels */}
      <div className="absolute top-8 left-10 z-20 welcome-eyebrow">
        <p
          className="font-body text-label-xs text-navy-400 uppercase-track"
          aria-hidden="true"
        >
          Founder · Author · Executive
        </p>
      </div>
      <div className="absolute top-8 right-10 z-20 welcome-eyebrow">
        <p
          className="font-body text-label-xs text-navy-400 uppercase-track"
          aria-hidden="true"
        >
          Abuja, Nigeria
        </p>
      </div>

      {/* Main content — bottom left */}
      <div
        ref={contentRef}
        className="absolute bottom-0 left-0 right-0 z-20 px-10 pb-12 md:px-16 md:pb-16"
      >
        {/* Gold accent line */}
        <div className="flex items-center gap-3 mb-6 welcome-eyebrow">
          <div className="h-px w-10 bg-gold-600" aria-hidden="true" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">
            chinonso.me
          </span>
        </div>

        {/* Name — split into chars for stagger animation */}
        <h1 className="font-display font-light leading-none text-cream-600 overflow-hidden">
          {"Chinonso".split("").map((char, i) => (
            <span
              key={i}
              className="welcome-name-char inline-block"
              style={{ fontSize: "clamp(52px, 8vw, 96px)" }}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
          <br />
          <span
            className="welcome-name-char inline-block font-display italic text-gold-600"
            style={{ fontSize: "clamp(52px, 8vw, 96px)" }}
          >
            Daniel.
          </span>
        </h1>

        {/* Scroll hint */}
        <div
          ref={scrollHintRef}
          className="flex items-center gap-4 mt-8"
          aria-hidden="true"
        >
          <div className="h-px w-10 bg-navy-500" />
          <span className="font-body text-label-xs text-navy-500 uppercase-track">
            Scroll to enter
          </span>
          {/* Animated scroll indicator */}
          <div className="w-px h-8 bg-navy-600 relative overflow-hidden">
            <div
              className="absolute top-0 left-0 w-full bg-gold-600"
              style={{
                height: "40%",
                animation: "scrollDrop 1.8s ease-in-out infinite",
              }}
            />
          </div>
        </div>
      </div>

      {/* Inline keyframe for scroll drop */}
      <style>{`
        @keyframes scrollDrop {
          0%   { top: -40%; opacity: 0; }
          20%  { opacity: 1; }
          80%  { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </section>
  );
}
```

---

## STEP 4 — HERO SECTION COMPONENT

Create `src/components/sections/HeroSection.tsx`:

```tsx
"use client";

import { useRef, useEffect } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { Button } from "@/components/ui/Button";
import { GoldAccent } from "@/components/ui/Divider";
import { cn } from "@/lib/utils";

interface HeroSectionProps {
  headline: string;
  subtext: string;
  imageSrc: string;
  imageAlt?: string;
}

const fadeUpVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.85,
      ease: [0.16, 1, 0.3, 1],
      delay,
    },
  }),
};

const lineVariants = {
  hidden: { scaleX: 0 },
  visible: {
    scaleX: 1,
    transition: { duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 0.2 },
  },
};

export function HeroSection({
  headline,
  subtext,
  imageSrc,
  imageAlt = "Chinonso Daniel",
}: HeroSectionProps) {
  const sectionRef  = useRef<HTMLElement>(null);
  const imageRef    = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useInView();

  // Split headline into lines for stagger
  const headlineLines = headline.split(".").filter(Boolean).map((s) => s.trim());

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-screen bg-navy-700 overflow-hidden"
      aria-label="Hero"
    >
      {/* Top nav spacer — nav is sticky/fixed from Navbar component */}
      <div className="h-[72px]" aria-hidden="true" />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] xl:grid-cols-[1fr_480px] min-h-[calc(100vh-72px)]">

        {/* LEFT — Copy */}
        <div className="flex flex-col justify-center px-10 py-16 md:px-16 md:py-20 border-r border-half border-navy-600">

          {/* Eyebrow */}
          <motion.div
            className="flex items-center gap-3 mb-10"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariants}
            custom={0}
          >
            <motion.div
              className="h-px bg-gold-600 origin-left"
              style={{ width: "36px" }}
              variants={lineVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            />
            <span className="font-body text-label-sm text-gold-600 uppercase-track">
              Gospel Executive · Author · Founder
            </span>
          </motion.div>

          {/* Headline — line by line stagger */}
          <h2 className="font-display font-light text-cream-600 mb-8" aria-label={headline}>
            {headlineLines.map((line, i) => (
              <motion.span
                key={i}
                className={cn(
                  "block leading-none",
                  i === headlineLines.length - 1
                    ? "italic text-gold-200 font-light"
                    : "text-cream-600",
                  i === 1 ? "italic text-gold-600" : ""
                )}
                style={{ fontSize: "clamp(52px, 6.5vw, 80px)" }}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUpVariants}
                custom={0.1 + i * 0.12}
              >
                {line}.
              </motion.span>
            ))}
          </h2>

          {/* Subtext */}
          <motion.p
            className="font-body font-light text-body-lg text-navy-300 max-w-[420px] leading-relaxed mb-12"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariants}
            custom={0.5}
          >
            {subtext}
          </motion.p>

          {/* CTAs */}
          <motion.div
            className="flex flex-wrap items-center gap-6"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariants}
            custom={0.65}
          >
            <Button variant="primary" size="lg" asChild>
              <a href="/about">My story</a>
            </Button>
            <Button variant="ghost" size="lg" asChild>
              <a href="/books">Browse the books</a>
            </Button>
          </motion.div>

          {/* Bottom stat strip */}
          <motion.div
            className="flex items-center gap-10 mt-16 pt-10 border-t border-half border-navy-600"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariants}
            custom={0.8}
          >
            <div>
              <p className="font-display text-[32px] font-light text-gold-600 leading-none mb-1">10+</p>
              <p className="font-body text-label-xs text-navy-400 uppercase-track">Years in the industry</p>
            </div>
            <div className="w-px h-10 bg-navy-600" aria-hidden="true" />
            <div>
              <p className="font-display text-[32px] font-light text-gold-600 leading-none mb-1">100M+</p>
              <p className="font-body text-label-xs text-navy-400 uppercase-track">Artist streams</p>
            </div>
            <div className="w-px h-10 bg-navy-600" aria-hidden="true" />
            <div>
              <p className="font-display text-[32px] font-light text-gold-600 leading-none mb-1">2</p>
              <p className="font-body text-label-xs text-navy-400 uppercase-track">Published books</p>
            </div>
          </motion.div>
        </div>

        {/* RIGHT — Image panel */}
        <div
          ref={imageRef}
          className="relative hidden lg:block bg-navy-800 overflow-hidden"
        >
          {/* Image */}
          <div className="absolute inset-0">
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              className="object-cover object-center"
              sizes="480px"
            />
            {/* Left fade — blends into copy panel */}
            <div
              className="absolute inset-0"
              style={{
                background: "linear-gradient(to right, #1c2840 0%, transparent 35%)",
              }}
              aria-hidden="true"
            />
            {/* Bottom fade */}
            <div
              className="absolute inset-0"
              style={{
                background: "linear-gradient(to top, #1c2840 0%, transparent 30%)",
              }}
              aria-hidden="true"
            />
          </div>

          {/* Caption — bottom right */}
          <div className="absolute bottom-8 right-8 z-10">
            <p className="font-body text-label-xs text-navy-500 uppercase-track">
              Founder, SonsHub Media
            </p>
          </div>

          {/* Decorative corner mark */}
          <div
            className="absolute top-8 right-8 z-10 w-10 h-10 border-t border-r border-half border-gold-600 opacity-40"
            aria-hidden="true"
          />
          <div
            className="absolute bottom-8 left-0 z-10 w-10 h-10 border-b border-l border-half border-gold-600 opacity-40"
            aria-hidden="true"
          />
        </div>

      </div>
    </section>
  );
}

// Minimal hook — replace with actual implementation
function useInView(): [boolean, (node: any) => void] {
  return [true, () => {}];
}
```

> **Note:** The `asChild` prop on `<Button>` requires a small update to `Button.tsx`. Add this import and prop support:

Update `src/components/ui/Button.tsx` — add `asChild` support using the Slot pattern:

```tsx
// Add to imports:
import { Slot } from "@radix-ui/react-slot";

// Install: npm install @radix-ui/react-slot

// Add to ButtonProps:
asChild?: boolean;

// In the component, replace <button> with:
const Comp = asChild ? Slot : "button";

// Then render:
return (
  <Comp
    ref={ref}
    disabled={!asChild && (disabled || loading)}
    className={cn(...)}
    {...props}
  >
    ...
  </Comp>
);
```

---

## STEP 5 — NAVBAR COMPONENT

Create `src/components/layout/Navbar.tsx` — this is the sticky nav that fades in as the user scrolls past the welcome screen:

```tsx
"use client";

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Story",   href: "/about"   },
  { label: "Books",   href: "/books"   },
  { label: "Writing", href: "/writing" },
  { label: "Connect", href: "/connect" },
];

export function Navbar() {
  const navRef    = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const isHome   = pathname === "/";

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    // On home page — nav starts hidden, fades in after welcome scroll
    if (isHome) {
      gsap.set(nav, { opacity: 0, y: -8 });

      const onScroll = () => {
        const viewportH = window.innerHeight;
        const scrollY   = window.scrollY;
        const progress  = Math.min(scrollY / (viewportH * 0.6), 1);

        if (scrollY > viewportH * 0.3 && !scrolled) {
          setScrolled(true);
          gsap.to(nav, {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power2.out",
          });
        } else if (scrollY <= viewportH * 0.3 && scrolled) {
          setScrolled(false);
          gsap.to(nav, {
            opacity: 0,
            y: -8,
            duration: 0.4,
            ease: "power2.in",
          });
        }
      };

      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    } else {
      // Non-home pages — nav always visible
      gsap.set(nav, { opacity: 1, y: 0 });
    }
  }, [isHome, scrolled]);

  return (
    <header
      ref={navRef}
      className={cn(
        "fixed top-0 left-0 right-0 z-50",
        "border-b border-half border-navy-600",
        "transition-colors duration-500",
        scrolled || !isHome
          ? "bg-navy-700/95 backdrop-blur-sm"
          : "bg-transparent"
      )}
      style={{ height: "72px" }}
    >
      <nav
        className="h-full max-w-screen-2xl mx-auto px-10 md:px-16 flex items-center justify-between"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link
          href="/"
          className="font-display text-[19px] font-light text-cream-600 tracking-wide hover:text-gold-600 transition-colors duration-300"
          aria-label="Chinonso Daniel — Home"
        >
          Chinonso<span className="text-gold-600">.</span>me
        </Link>

        {/* Nav links */}
        <ul className="hidden md:flex items-center gap-10" role="list">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "font-body text-label-sm uppercase-track transition-colors duration-300",
                  pathname === item.href
                    ? "text-gold-600"
                    : "text-navy-300 hover:text-cream-600"
                )}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* CTA */}
        <Link
          href="/books"
          className="hidden md:inline-flex font-body text-label-sm uppercase-track text-navy-700 bg-gold-600 hover:bg-gold-500 px-6 py-3 transition-colors duration-300"
        >
          Get the books
        </Link>

        {/* Mobile menu button — implement in later polish phase */}
        <button
          className="md:hidden text-cream-600 p-2"
          aria-label="Open menu"
        >
          <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
            <line x1="0" y1="1"  x2="20" y2="1"  stroke="currentColor" strokeWidth="1"/>
            <line x1="0" y1="7"  x2="14" y2="7"  stroke="currentColor" strokeWidth="1"/>
            <line x1="0" y1="13" x2="20" y2="13" stroke="currentColor" strokeWidth="1"/>
          </svg>
        </button>
      </nav>
    </header>
  );
}
```

---

## STEP 6 — FOOTER COMPONENT

Create `src/components/layout/Footer.tsx`:

```tsx
import Link from "next/link";
import { GoldAccent } from "@/components/ui/Divider";

const footerLinks = [
  { label: "Story",   href: "/about"   },
  { label: "Books",   href: "/books"   },
  { label: "Writing", href: "/writing" },
  { label: "Connect", href: "/connect" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy-900 border-t border-half border-navy-600">
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">

          {/* Brand */}
          <div>
            <Link
              href="/"
              className="font-display text-[22px] font-light text-cream-600 hover:text-gold-600 transition-colors duration-300"
            >
              Chinonso<span className="text-gold-600">.</span>me
            </Link>
            <p className="font-body font-light text-body-sm text-navy-300 mt-3 max-w-[240px] leading-relaxed">
              Gospel music executive, founder, author. Based in Abuja, Nigeria.
            </p>
          </div>

          {/* Links */}
          <div>
            <p className="font-body text-label-xs text-navy-500 uppercase-track mb-5">
              Navigate
            </p>
            <ul className="flex flex-col gap-3" role="list">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-body font-light text-body-sm text-navy-300 hover:text-gold-600 transition-colors duration-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect */}
          <div>
            <p className="font-body text-label-xs text-navy-500 uppercase-track mb-5">
              Connect
            </p>
            <div className="flex flex-col gap-3">
              <Link
                href="/connect"
                className="font-body font-light text-body-sm text-navy-300 hover:text-gold-600 transition-colors duration-300"
              >
                Send a message
              </Link>
              <Link
                href="/books"
                className="font-body font-light text-body-sm text-navy-300 hover:text-gold-600 transition-colors duration-300"
              >
                Get the books
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-half border-navy-600 pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <p className="font-body text-label-xs text-navy-500 uppercase-track">
            © {year} Okafor Chinonso Daniel. All rights reserved.
          </p>
          <p className="font-body text-label-xs text-navy-500 uppercase-track">
            Built by{" "}
            <a
              href="https://sonshubmedia.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-navy-400 hover:text-gold-600 transition-colors duration-300"
            >
              SonsHub Media
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
```

---

## STEP 7 — PUBLIC LAYOUT

Update `src/app/(public)/layout.tsx`:

```tsx
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </>
  );
}
```

---

## STEP 8 — HOME PAGE

Update `src/app/(public)/page.tsx` — this is the full home page, Phase 2 only builds the welcome + hero sections. The remaining home sections (about snapshot, books preview, writing strip, press, contact CTA) are placeholders for Phase 3.

```tsx
import { WelcomeScreen } from "@/components/sections/WelcomeScreen";
import { HeroSection }   from "@/components/sections/HeroSection";

// These will come from CMS/DB in a later phase.
// For now use placeholder content and image paths.
const HERO_CONTENT = {
  headline: "Faith. Industry. Legacy.",
  subtext:
    "Founder of SonsHub Media. A decade building the Nigerian gospel music industry — managing artists, writing books, and building platforms that outlast the moment.",
  // Replace with your actual image paths in /public/images/
  welcomeImage: "/images/chinonso-welcome.jpg",
  heroImage:    "/images/chinonso-hero.jpg",
};

export default function HomePage() {
  return (
    <>
      {/* Section 1 — Welcome (full viewport, image only) */}
      <WelcomeScreen
        imageSrc={HERO_CONTENT.welcomeImage}
        imageAlt="Chinonso Daniel"
      />

      {/* Section 2 — Hero (revealed on scroll) */}
      <HeroSection
        headline={HERO_CONTENT.headline}
        subtext={HERO_CONTENT.subtext}
        imageSrc={HERO_CONTENT.heroImage}
        imageAlt="Chinonso Daniel — Founder, SonsHub Media"
      />

      {/* Sections 3–7 — built in Phase 3 */}
      <div className="min-h-screen bg-navy-900 flex items-center justify-center">
        <p className="font-body text-label-sm text-navy-500 uppercase-track">
          Phase 3 sections coming next
        </p>
      </div>
    </>
  );
}
```

---

## STEP 9 — IMAGE PLACEHOLDER SETUP

Create the images directory and add placeholder images for development:

```bash
mkdir -p public/images
```

Add two placeholder images to `public/images/`:
- `chinonso-welcome.jpg` — portrait orientation, professional, full body or three-quarter, dark background preferred
- `chinonso-hero.jpg` — portrait orientation, used in the right panel of the hero, can be same or different photo

**For development only:** create a placeholder using Next.js Image with a blurred data URL, or use a solid color placeholder. Replace with actual professional photos before deployment.

Create `src/components/ui/ImagePlaceholder.tsx` for use during development:

```tsx
export function ImagePlaceholder({
  label = "Photo",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center justify-center bg-navy-800 ${className}`}
      aria-hidden="true"
    >
      <div className="text-center">
        <div className="w-16 h-16 border border-half border-navy-600 rounded-full mx-auto mb-3 flex items-center justify-center">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3d5278" strokeWidth="1">
            <circle cx="12" cy="8" r="4"/>
            <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
          </svg>
        </div>
        <p className="font-body text-label-xs text-navy-500 uppercase-track">{label}</p>
      </div>
    </div>
  );
}
```

---

## STEP 10 — ANIMATION PERFORMANCE

Add this to `src/app/globals.css` to ensure smooth animations:

```css
/* Promote animated elements to their own compositing layer */
.welcome-image,
.hero-image {
  will-change: transform;
  transform: translateZ(0);
}

/* Prevent layout shift during font load */
.font-display {
  font-display: swap;
}

/* Smooth scroll only when no motion preference */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

## STEP 11 — VERIFICATION

After completing all steps:

1. Install the new dependency: `npm install @radix-ui/react-slot`
2. Add your two placeholder images to `public/images/` — even solid color JPGs will work for now
3. Run `npm run dev`
4. Open `http://localhost:3000`

**Expected result:**
- Welcome screen fills the full viewport — your image (or placeholder) with your name overlaid at the bottom left
- Name characters animate in on load with stagger
- "Scroll to enter" hint visible with animated drop indicator
- Scrolling down: image zooms in, content fades out, page transitions to hero section
- Hero section: nav fades in at top, copy animates in line by line, stats strip visible at bottom, image in right panel with gradient blend
- No TypeScript errors
- No console errors

**Image notes:**
- Both images should ideally be the same professional photo or two complementary photos
- Recommended: welcome image = full body / environmental, hero image = closer portrait
- Minimum resolution: 1400px wide for welcome, 960px wide for hero panel
- Format: JPG or WebP, optimized (Next.js Image will handle the rest)

---

## DESIGN INTENTIONS (do not deviate)

- The welcome screen must feel **still and cinematic** — no bouncing, no flashing, no oversized animations
- The name should feel **carved**, not animated. The stagger is subtle — like letters settling into place, not flying in
- The transition on scroll must feel **inevitable** — the image breathing inward as you approach the world behind it
- The hero copy animates **from stillness** — lines arrive one by one, unhurried
- Gold is used **sparingly** — one italic word in the headline, the eyebrow line, the accent line, the stats numbers. Not everywhere.
- The right image panel is **atmospheric** — it doesn't compete with the copy, it deepens it

---

## PHASE 2 COMPLETE WHEN:

- [ ] Welcome screen renders full viewport with image and animated name
- [ ] Scroll transition works — image zooms, content fades, hero reveals
- [ ] Nav fades in correctly as user scrolls past welcome
- [ ] Hero section renders with all copy, stats, and image panel
- [ ] No TypeScript or build errors
- [ ] `npm run build` passes clean
