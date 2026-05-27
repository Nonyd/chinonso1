# chinonso.me — Phase 1: Project Foundation + Design System
> Cursor AI Prompt — paste this entire prompt into Cursor composer (Agent mode)

---

## CONTEXT

You are building **chinonso.me** — a personal authority website for Okafor Chinonso Daniel: gospel music executive, founder of SonsHub Media Ltd, artist manager, web developer, and author. This is a $10,000-standard personal brand website. It must feel like a luxury editorial platform — cinematic, minimal, sophisticated, and unmistakably human-designed. It must never look AI-generated.

**Tech Stack:**
- Next.js 14 (App Router)
- TypeScript (strict mode)
- Tailwind CSS (with full custom design token system)
- Prisma ORM
- PostgreSQL
- NextAuth.js v5 (admin auth only)
- GSAP + @gsap/react (animations)
- Framer Motion (component transitions)
- Tiptap (rich text editor — install but configure in later phase)
- Zod (form/API validation)
- Nodemailer (email — configure in later phase)
- Paystack (payments — configure in later phase)
- Uploadthing or local Webuzo file storage via API route (configure in later phase)

---

## TASK

Scaffold the complete project foundation. Do not build any pages yet. This phase is purely: project setup, folder structure, design system, Prisma schema, and base layout components.

---

## STEP 1 — PROJECT SETUP

Initialize a new Next.js 14 project with the following:

```bash
npx create-next-app@latest chinonso-me \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*"
```

Then install all dependencies:

```bash
npm install \
  prisma @prisma/client \
  next-auth@beta \
  @auth/prisma-adapter \
  gsap @gsap/react \
  framer-motion \
  @tiptap/react @tiptap/pm @tiptap/starter-kit @tiptap/extension-image @tiptap/extension-link \
  nodemailer \
  @types/nodemailer \
  zod \
  react-hook-form \
  @hookform/resolvers \
  axios \
  sharp \
  slugify \
  date-fns \
  nanoid \
  bcryptjs \
  @types/bcryptjs \
  clsx \
  tailwind-merge \
  lucide-react
```

```bash
npm install -D @types/node prisma
npx prisma init
```

---

## STEP 2 — FOLDER STRUCTURE

Create the following folder structure inside `src/`:

```
src/
├── app/
│   ├── (public)/               # Public-facing pages (layout with nav/footer)
│   │   ├── layout.tsx
│   │   ├── page.tsx            # Home
│   │   ├── about/
│   │   │   └── page.tsx
│   │   ├── books/
│   │   │   ├── page.tsx
│   │   │   └── [slug]/
│   │   │       └── page.tsx
│   │   ├── writing/
│   │   │   ├── page.tsx
│   │   │   └── [slug]/
│   │   │       └── page.tsx
│   │   ├── connect/
│   │   │   └── page.tsx
│   │   └── order/
│   │       ├── confirmation/
│   │       │   └── page.tsx
│   │       └── download/
│   │           └── [token]/
│   │               └── page.tsx
│   ├── admin/                  # Admin dashboard (protected)
│   │   ├── layout.tsx
│   │   ├── page.tsx            # Dashboard home
│   │   ├── cms/
│   │   │   └── page.tsx
│   │   ├── books/
│   │   │   └── page.tsx
│   │   ├── orders/
│   │   │   └── page.tsx
│   │   ├── messages/
│   │   │   └── page.tsx
│   │   ├── writing/
│   │   │   └── page.tsx
│   │   ├── media/
│   │   │   └── page.tsx
│   │   ├── analytics/
│   │   │   └── page.tsx
│   │   └── settings/
│   │       └── page.tsx
│   ├── api/
│   │   ├── auth/
│   │   │   └── [...nextauth]/
│   │   │       └── route.ts
│   │   ├── books/
│   │   │   └── route.ts
│   │   ├── orders/
│   │   │   └── route.ts
│   │   ├── contact/
│   │   │   └── route.ts
│   │   ├── writing/
│   │   │   └── route.ts
│   │   ├── cms/
│   │   │   └── route.ts
│   │   ├── upload/
│   │   │   └── route.ts
│   │   ├── paystack/
│   │   │   ├── initialize/
│   │   │   │   └── route.ts
│   │   │   └── webhook/
│   │   │       └── route.ts
│   │   └── download/
│   │       └── [token]/
│   │           └── route.ts
│   ├── globals.css
│   └── layout.tsx              # Root layout
├── components/
│   ├── ui/                     # Reusable UI primitives
│   │   ├── Button.tsx
│   │   ├── Badge.tsx
│   │   └── Divider.tsx
│   ├── layout/                 # Nav, Footer
│   │   ├── Navbar.tsx
│   │   └── Footer.tsx
│   ├── sections/               # Page sections (built per phase)
│   └── admin/                  # Admin-only components
├── lib/
│   ├── prisma.ts               # Prisma client singleton
│   ├── auth.ts                 # NextAuth config
│   ├── email.ts                # Nodemailer setup
│   ├── paystack.ts             # Paystack helpers
│   ├── upload.ts               # File upload helpers
│   ├── tokens.ts               # Download token generation
│   └── utils.ts                # cn(), formatDate(), formatPrice(), etc.
├── hooks/
│   └── useScrollLock.ts
├── types/
│   └── index.ts                # Shared TypeScript types
└── styles/
    └── fonts.ts                # Font definitions
```

Create all folders and placeholder files (`page.tsx` files should export a minimal placeholder component).

---

## STEP 3 — DESIGN TOKEN SYSTEM (Tailwind config)

Replace `tailwind.config.ts` with the following complete configuration. This is the **single source of truth** for all visual design:

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary palette — from approved luxury color system
        navy: {
          950: "#0d1726",   // deepest bg
          900: "#141e2e",   // recessed surface
          800: "#1c2840",   // card surface
          700: "#22314c",   // primary bg (hero)
          600: "#2d3f60",   // borders
          500: "#3d5278",   // subtle text / muted borders
          400: "#4a6080",   // secondary text
          300: "#6e84a8",   // tertiary text
          200: "#8fa3c0",   // placeholder text
        },
        gold: {
          900: "#7a5a1a",
          800: "#9a7230",
          700: "#b58a45",
          600: "#c9a163",   // PRIMARY GOLD — main accent
          500: "#d4b07a",
          400: "#e0c496",
          300: "#ebd5b0",
          200: "#f3e3b9",   // warm champagne text
          100: "#f7edcf",
          50:  "#fdf8ee",
        },
        cream: {
          900: "#c8bfaa",
          800: "#d8d0bb",
          700: "#e4dcc8",
          600: "#efe7d5",   // PRIMARY CREAM — main body text
          500: "#f3ece0",
          400: "#f7f3ea",
          300: "#faf8f3",
          200: "#fdfcf9",
        },
        // Semantic aliases
        background: "#22314c",
        surface:    "#1c2840",
        "surface-deep": "#141e2e",
        "surface-deeper": "#0d1726",
        border:     "#2d3f60",
        "border-subtle": "#1e2d45",
        accent:     "#c9a163",
        "accent-light": "#d4b07a",
        text: {
          primary:   "#efe7d5",
          secondary: "#6e84a8",
          muted:     "#3d5278",
          gold:      "#c9a163",
          champagne: "#f3e3b9",
        },
      },
      fontFamily: {
        display: ["'Cormorant Garamond'", "Georgia", "serif"],
        body:    ["'Outfit'", "system-ui", "sans-serif"],
        mono:    ["'JetBrains Mono'", "monospace"],
      },
      fontSize: {
        "display-2xl": ["clamp(64px, 8vw, 96px)", { lineHeight: "0.9", letterSpacing: "-0.02em" }],
        "display-xl":  ["clamp(48px, 6vw, 80px)",  { lineHeight: "0.92", letterSpacing: "-0.01em" }],
        "display-lg":  ["clamp(40px, 5vw, 64px)",  { lineHeight: "0.95" }],
        "display-md":  ["clamp(28px, 3.5vw, 44px)",{ lineHeight: "1.05" }],
        "display-sm":  ["clamp(22px, 2.5vw, 32px)",{ lineHeight: "1.1"  }],
        "body-xl":     ["18px", { lineHeight: "1.75" }],
        "body-lg":     ["16px", { lineHeight: "1.8"  }],
        "body-md":     ["14px", { lineHeight: "1.75" }],
        "body-sm":     ["13px", { lineHeight: "1.7"  }],
        "label-lg":    ["12px", { lineHeight: "1", letterSpacing: "0.16em" }],
        "label-md":    ["11px", { lineHeight: "1", letterSpacing: "0.18em" }],
        "label-sm":    ["10px", { lineHeight: "1", letterSpacing: "0.2em"  }],
        "label-xs":    ["9px",  { lineHeight: "1", letterSpacing: "0.22em" }],
      },
      spacing: {
        "section": "120px",
        "section-sm": "80px",
        "section-xs": "60px",
      },
      borderWidth: {
        "0.5": "0.5px",
      },
      animation: {
        "fade-up":    "fadeUp 0.7s ease forwards",
        "fade-in":    "fadeIn 0.5s ease forwards",
        "line-grow":  "lineGrow 0.8s ease forwards",
      },
      keyframes: {
        fadeUp: {
          "0%":   { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        lineGrow: {
          "0%":   { width: "0" },
          "100%": { width: "100%" },
        },
      },
      transitionTimingFunction: {
        "luxury": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
```

---

## STEP 4 — GLOBAL CSS

Replace `src/app/globals.css` with:

```css
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500;1,600&family=Outfit:wght@300;400;500;600&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --color-bg:          #22314c;
    --color-surface:     #1c2840;
    --color-surface-deep:#141e2e;
    --color-border:      #2d3f60;
    --color-accent:      #c9a163;
    --color-text:        #efe7d5;
    --color-text-muted:  #6e84a8;
    --transition-luxury: cubic-bezier(0.16, 1, 0.3, 1);
  }

  * {
    box-sizing: border-box;
  }

  html {
    scroll-behavior: smooth;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  body {
    background-color: #22314c;
    color: #efe7d5;
    font-family: 'Outfit', system-ui, sans-serif;
    font-weight: 300;
    overflow-x: hidden;
  }

  /* Custom scrollbar */
  ::-webkit-scrollbar {
    width: 4px;
  }
  ::-webkit-scrollbar-track {
    background: #141e2e;
  }
  ::-webkit-scrollbar-thumb {
    background: #2d3f60;
    border-radius: 2px;
  }
  ::-webkit-scrollbar-thumb:hover {
    background: #c9a163;
  }

  /* Selection */
  ::selection {
    background: #c9a163;
    color: #22314c;
  }

  /* Focus styles */
  :focus-visible {
    outline: 1px solid #c9a163;
    outline-offset: 2px;
  }
}

@layer utilities {
  .text-balance {
    text-wrap: balance;
  }
  .font-display {
    font-family: 'Cormorant Garamond', Georgia, serif;
  }
  .uppercase-track {
    text-transform: uppercase;
    letter-spacing: 0.18em;
  }
  .border-half {
    border-width: 0.5px;
  }
}
```

---

## STEP 5 — PRISMA SCHEMA

Replace `prisma/schema.prisma` with:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ─── ADMIN AUTH ───────────────────────────────────────────────

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  password      String
  name          String?
  role          Role      @default(ADMIN)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

enum Role {
  ADMIN
  SUPER_ADMIN
}

// ─── BOOKS ────────────────────────────────────────────────────

model Book {
  id            String    @id @default(cuid())
  title         String
  slug          String    @unique
  description   String
  excerpt       String?
  coverImage    String?
  fileUrl       String    // stored on server, not public
  priceNgn      Float
  priceUsd      Float
  published     Boolean   @default(false)
  featured      Boolean   @default(false)
  totalSales    Int       @default(0)
  orders        Order[]
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

// ─── ORDERS ───────────────────────────────────────────────────

model Order {
  id              String        @id @default(cuid())
  bookId          String
  book            Book          @relation(fields: [bookId], references: [id])
  buyerName       String
  buyerEmail      String
  currency        Currency
  amountPaid      Float
  paymentMethod   PaymentMethod
  paymentStatus   PaymentStatus @default(PENDING)
  paystackRef     String?       @unique
  bankTransferRef String?
  downloadToken   String?       @unique
  tokenExpiresAt  DateTime?
  downloadCount   Int           @default(0)
  emailSent       Boolean       @default(false)
  notes           String?
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt
}

enum Currency {
  NGN
  USD
}

enum PaymentMethod {
  PAYSTACK
  BANK_TRANSFER
}

enum PaymentStatus {
  PENDING
  COMPLETED
  FAILED
  REFUNDED
}

// ─── WRITING / BLOG ───────────────────────────────────────────

model Post {
  id            String      @id @default(cuid())
  title         String
  slug          String      @unique
  excerpt       String?
  content       String      // JSON string from Tiptap
  coverImage    String?
  category      PostCategory
  published     Boolean     @default(false)
  featured      Boolean     @default(false)
  readingTime   Int?        // in minutes
  views         Int         @default(0)
  publishedAt   DateTime?
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
}

enum PostCategory {
  FAITH
  MUSIC_INDUSTRY
  TECHNOLOGY
  LIFE
  ENTREPRENEURSHIP
}

// ─── CONTACT MESSAGES ─────────────────────────────────────────

model Message {
  id            String          @id @default(cuid())
  name          String
  email         String
  subject       String?
  inquiryType   InquiryType
  body          String
  read          Boolean         @default(false)
  repliedAt     DateTime?
  createdAt     DateTime        @default(now())
}

enum InquiryType {
  GENERAL
  SPEAKING
  CONSULTING
  PRESS
  COLLABORATION
  OTHER
}

// ─── CMS / PAGE CONTENT ───────────────────────────────────────

model PageContent {
  id            String    @id @default(cuid())
  page          String    // e.g. "home", "about", "books"
  section       String    // e.g. "hero", "about-snapshot"
  key           String    // e.g. "headline", "subtext", "image"
  value         String    // text or image URL
  updatedAt     DateTime  @updatedAt

  @@unique([page, section, key])
}

// ─── SITE SETTINGS ────────────────────────────────────────────

model SiteSetting {
  id            String    @id @default(cuid())
  key           String    @unique
  value         String
  updatedAt     DateTime  @updatedAt
}

// ─── MEDIA LIBRARY ────────────────────────────────────────────

model MediaFile {
  id            String    @id @default(cuid())
  filename      String
  originalName  String
  mimeType      String
  size          Int       // bytes
  url           String
  type          MediaType
  createdAt     DateTime  @default(now())
}

enum MediaType {
  IMAGE
  DOCUMENT
  BOOK_FILE
}

// ─── ANALYTICS (lightweight, no third party) ─────────────────

model PageView {
  id            String    @id @default(cuid())
  path          String
  referrer      String?
  userAgent     String?
  createdAt     DateTime  @default(now())
}
```

---

## STEP 6 — UTILITY FUNCTIONS

Create `src/lib/utils.ts`:

```typescript
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string, pattern = "MMMM d, yyyy") {
  return format(new Date(date), pattern);
}

export function formatPriceNGN(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatPriceUSD(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
  }).format(amount);
}

export function readingTime(content: string): number {
  const wordsPerMinute = 220;
  const words = content.replace(/<[^>]*>/g, "").split(/\s+/).length;
  return Math.ceil(words / wordsPerMinute);
}

export function truncate(str: string, length: number) {
  if (str.length <= length) return str;
  return str.slice(0, length) + "…";
}

export function generateExcerpt(content: string, length = 160): string {
  const plain = content.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  return truncate(plain, length);
}
```

---

## STEP 7 — PRISMA CLIENT SINGLETON

Create `src/lib/prisma.ts`:

```typescript
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

---

## STEP 8 — NEXTAUTH SETUP

Create `src/lib/auth.ts`:

```typescript
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email:    { label: "Email",    type: "email"    },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
        });
        if (!user) return null;

        const valid = await bcrypt.compare(parsed.data.password, user.password);
        if (!valid) return null;

        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
  pages: {
    signIn: "/admin/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isAdminPath = nextUrl.pathname.startsWith("/admin");
      const isLoginPage = nextUrl.pathname === "/admin/login";
      if (isAdminPath && !isLoginPage && !isLoggedIn) return false;
      return true;
    },
    session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.sub as string;
      }
      return session;
    },
  },
  session: { strategy: "jwt" },
});
```

Create `src/app/api/auth/[...nextauth]/route.ts`:

```typescript
import { handlers } from "@/lib/auth";
export const { GET, POST } = handlers;
```

Create `middleware.ts` in the project root:

```typescript
import { auth } from "@/lib/auth";
export default auth;

export const config = {
  matcher: ["/admin/:path*"],
};
```

---

## STEP 9 — SHARED TYPES

Create `src/types/index.ts`:

```typescript
export type NavItem = {
  label: string;
  href: string;
};

export type BookWithMeta = {
  id: string;
  title: string;
  slug: string;
  description: string;
  excerpt?: string | null;
  coverImage?: string | null;
  priceNgn: number;
  priceUsd: number;
  published: boolean;
  featured: boolean;
  totalSales: number;
};

export type PostWithMeta = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  coverImage?: string | null;
  category: string;
  published: boolean;
  featured: boolean;
  readingTime?: number | null;
  views: number;
  publishedAt?: Date | null;
};

export type SiteSettings = {
  siteTitle: string;
  siteTagline: string;
  heroHeadline: string;
  heroSubtext: string;
  aboutHeadline: string;
  aboutBody: string;
  contactEmail: string;
  paystackPublicKey: string;
  bankName: string;
  bankAccountName: string;
  bankAccountNumber: string;
  smtpHost: string;
  smtpPort: string;
  smtpUser: string;
  smtpPassword: string;
  twitterUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  facebookUrl: string;
};
```

---

## STEP 10 — ENVIRONMENT VARIABLES

Create `.env` (this is gitignored):

```env
# Database
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/chinonso_me"

# NextAuth
NEXTAUTH_SECRET="replace-with-random-256-bit-secret"
NEXTAUTH_URL="http://localhost:3000"

# Paystack
PAYSTACK_SECRET_KEY=""
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=""

# Email (Webuzo SMTP)
SMTP_HOST=""
SMTP_PORT="587"
SMTP_USER="noreply@chinonso.me"
SMTP_PASSWORD=""
EMAIL_FROM="noreply@chinonso.me"

# File storage (Webuzo server path)
UPLOAD_DIR="/home/chinonso/uploads"
UPLOAD_BASE_URL="https://chinonso.me/uploads"

# App
NEXT_PUBLIC_SITE_URL="https://chinonso.me"
NEXT_PUBLIC_SITE_NAME="Chinonso Daniel"
```

Also create `.env.example` with the same keys but empty values (this IS committed to git).

---

## STEP 11 — ROOT LAYOUT

Create `src/app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Chinonso Daniel — Gospel Executive, Author & Founder",
    template: "%s | Chinonso Daniel",
  },
  description:
    "Okafor Chinonso Daniel — Founder of SonsHub Media, gospel music executive, artist manager, web developer, and author. Based in Abuja, Nigeria.",
  keywords: ["gospel music", "artist manager", "SonsHub Media", "Yadah", "Nigeria", "Abuja", "author"],
  authors: [{ name: "Okafor Chinonso Daniel" }],
  creator: "Okafor Chinonso Daniel",
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: "https://chinonso.me",
    siteName: "Chinonso Daniel",
    title: "Chinonso Daniel — Gospel Executive, Author & Founder",
    description:
      "Founder of SonsHub Media, gospel music executive, artist manager, and author. Based in Abuja, Nigeria.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Chinonso Daniel",
    description: "Gospel Executive, Author & Founder",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

---

## STEP 12 — BASE UI PRIMITIVES

Create `src/components/ui/Button.tsx`:

```tsx
import { cn } from "@/lib/utils";
import { forwardRef } from "react";

type ButtonVariant = "primary" | "ghost" | "outline" | "text";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-gold-600 text-navy-700 hover:bg-gold-500 font-body font-medium uppercase-track",
  ghost:
    "bg-transparent text-gold-600 border-b border-b-gold-600 hover:text-gold-500 hover:border-b-gold-500 font-body font-light uppercase-track rounded-none pb-0.5",
  outline:
    "bg-transparent text-cream-600 border border-half border-navy-600 hover:border-gold-600 hover:text-gold-600 font-body font-light uppercase-track",
  text:
    "bg-transparent text-text-secondary hover:text-text-primary font-body font-light",
};

const sizes: Record<ButtonSize, string> = {
  sm: "px-5 py-2.5 text-label-sm",
  md: "px-7 py-3.5 text-label-md",
  lg: "px-9 py-4 text-label-lg",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, className, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 transition-all duration-300 ease-luxury cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <span className="inline-block w-3.5 h-3.5 border border-current border-t-transparent rounded-full animate-spin" />
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
```

Create `src/components/ui/Divider.tsx`:

```tsx
import { cn } from "@/lib/utils";

export function Divider({ className }: { className?: string }) {
  return (
    <div
      className={cn("w-full h-px bg-navy-600", className)}
      aria-hidden="true"
    />
  );
}

export function GoldAccent({ className }: { className?: string }) {
  return (
    <div
      className={cn("flex items-center gap-3", className)}
      aria-hidden="true"
    >
      <div className="h-px w-8 bg-gold-600" />
    </div>
  );
}
```

---

## STEP 13 — DATABASE SEED

Create `prisma/seed.ts`:

```typescript
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const hashedPassword = await bcrypt.hash("admin123", 12);
  
  await prisma.user.upsert({
    where: { email: "admin@chinonso.me" },
    update: {},
    create: {
      email: "admin@chinonso.me",
      password: hashedPassword,
      name: "Chinonso Daniel",
      role: "SUPER_ADMIN",
    },
  });

  // Seed default site settings
  const defaultSettings = [
    { key: "siteTitle",         value: "Chinonso Daniel" },
    { key: "siteTagline",       value: "Faith. Industry. Legacy." },
    { key: "heroHeadline",      value: "Faith. Industry. Legacy." },
    { key: "heroSubtext",       value: "Founder of SonsHub Media. A decade building the Nigerian gospel music industry — managing artists, writing books, and building platforms that outlast the moment." },
    { key: "aboutHeadline",     value: "Built on faith, moved by purpose." },
    { key: "aboutBody",         value: "Okafor Chinonso Daniel is the founder of SonsHub Media Ltd, a gospel music label and media company based in Abuja, Nigeria." },
    { key: "contactEmail",      value: "hello@chinonso.me" },
    { key: "smtpHost",          value: "" },
    { key: "smtpPort",          value: "587" },
    { key: "smtpUser",          value: "noreply@chinonso.me" },
    { key: "smtpPassword",      value: "" },
    { key: "paystackPublicKey", value: "" },
    { key: "bankName",          value: "" },
    { key: "bankAccountName",   value: "" },
    { key: "bankAccountNumber", value: "" },
    { key: "twitterUrl",        value: "" },
    { key: "instagramUrl",      value: "" },
    { key: "linkedinUrl",       value: "" },
    { key: "facebookUrl",       value: "" },
  ];

  for (const setting of defaultSettings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  console.log("✓ Database seeded successfully");
  console.log("✓ Admin login: admin@chinonso.me / admin123");
  console.log("⚠ Change the admin password immediately after first login");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

Add to `package.json` scripts:

```json
"prisma": {
  "seed": "ts-node --compiler-options {\"module\":\"CommonJS\"} prisma/seed.ts"
}
```

---

## STEP 14 — FINAL CHECKS

After completing all steps:

1. Run `npx prisma generate` to generate the Prisma client
2. Run `npx prisma db push` to push the schema to the database
3. Run `npx prisma db seed` to seed the admin user and settings
4. Run `npm run dev` to verify the app starts without errors
5. Confirm the folder structure matches exactly what is specified
6. Confirm `tailwind.config.ts` uses all specified tokens
7. Confirm `.env` is in `.gitignore`

**Do not build any UI pages yet.** This phase is complete when the project runs without errors, the database is connected, and the design token system is fully configured.

---

## DESIGN SYSTEM REFERENCE (for all future phases)

Keep this reference visible throughout the entire build:

| Token            | Value       | Usage                              |
|------------------|-------------|------------------------------------|
| `navy-700`       | `#22314c`   | Primary background                 |
| `navy-800`       | `#1c2840`   | Card / panel surface               |
| `navy-900`       | `#141e2e`   | Recessed / deep surface            |
| `navy-600`       | `#2d3f60`   | All borders                        |
| `gold-600`       | `#c9a163`   | Primary accent — CTAs, highlights  |
| `gold-200`       | `#f3e3b9`   | Champagne — display headings       |
| `cream-600`      | `#efe7d5`   | Primary body text                  |
| `navy-300`       | `#6e84a8`   | Secondary / muted text             |
| `navy-500`       | `#3d5278`   | Subtle borders, very muted text    |
| font-display     | Cormorant Garamond | All headings, hero text      |
| font-body        | Outfit      | All body text, UI elements         |

**Typography rule:** All headings use `font-display` (Cormorant Garamond). Weight 300 for large display, weight 400/500 for smaller headings. Italic is used sparingly for emphasis — one word or phrase per heading maximum. All body copy, nav, labels, buttons use `font-body` (Outfit) weight 300–500.

**Spacing rule:** Sections are separated by `py-section` (120px). Inner section padding uses `py-section-sm` (80px). Component gaps use standard Tailwind spacing.

**Border rule:** All borders are `border-half border-navy-600` (0.5px, `#2d3f60`). Never use 1px borders on surfaces.

**Animation rule:** All transitions use `duration-300 ease-luxury`. Page-level animations use GSAP ScrollTrigger. Component-level transitions use Framer Motion.
