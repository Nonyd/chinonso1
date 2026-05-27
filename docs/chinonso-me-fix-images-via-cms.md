# chinonso.me — Fix: All Site Images Managed via Admin CMS
> Cursor AI Prompt — paste this entire prompt into Cursor composer (Agent mode)

---

## CONTEXT

Currently, the three main site images (welcome screen, hero panel, about page) are hardcoded as static file paths in `public/images/`. This is wrong. The admin panel has a Media Library and a Settings panel — all image management must happen from there. No image should ever require server access or a code deploy to change.

This fix makes every site image fully manageable from the admin dashboard.

---

## WHAT NEEDS TO CHANGE

### Images that must be CMS-managed (not hardcoded):

| Image | Where used | Settings key | Current (wrong) |
|-------|-----------|-------------|-----------------|
| Welcome screen photo | Home page, full viewport | `welcomeImageSrc` | `/images/chinonso-welcome.jpg` |
| Hero panel photo | Home page, right panel | `heroImageSrc` | `/images/chinonso-hero.jpg` |
| About page photo | About hero + About snapshot | `aboutImageSrc` | `/images/chinonso-about.jpg` |
| OG / social share image | All pages metadata | `ogImageUrl` | `/og-image.jpg` |

These keys already exist in `SiteSetting` (seeded in the audit phase). The Settings panel already has fields for them under the **Site** tab. The problem is the public pages still use hardcoded fallback paths and never actually read the live values from the DB.

---

## STEP 1 — UPDATE `src/lib/content.ts`

Add a helper to fetch site settings alongside page content:

```typescript
import { prisma } from "@/lib/prisma";
import { cache }  from "react";

export const getPageContent = cache(async (page: string) => {
  const rows = await prisma.pageContent.findMany({ where: { page } });
  const map: Record<string, Record<string, string>> = {};
  rows.forEach((r) => {
    if (!map[r.section]) map[r.section] = {};
    map[r.section][r.key] = r.value;
  });
  return map;
});

export function getContent(
  content: Record<string, Record<string, string>>,
  section: string,
  key: string,
  fallback = ""
): string {
  return content[section]?.[key] || fallback;
}

// NEW — fetch site settings as a flat key→value map
export const getSiteSettings = cache(async (keys: string[]) => {
  const rows = await prisma.siteSetting.findMany({
    where: { key: { in: keys } },
  });
  const map: Record<string, string> = {};
  rows.forEach((r) => (map[r.key] = r.value));
  return map;
});
```

---

## STEP 2 — UPDATE HOME PAGE (`src/app/(public)/page.tsx`)

Remove all hardcoded image paths. Read from DB settings with sensible fallbacks only if the DB value is empty:

```typescript
import { getPageContent, getContent, getSiteSettings } from "@/lib/content";

export default async function HomePage() {
  const [content, books, posts, settings] = await Promise.all([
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
    getSiteSettings(["welcomeImageSrc", "heroImageSrc"]),
  ]);

  const heroHeadline = getContent(content, "hero", "headline", "Faith. Industry. Legacy.");
  const heroSubtext  = getContent(content, "hero", "subtext",
    "Founder of SonsHub Media. A decade building the Nigerian gospel music industry — managing artists, writing books, and building platforms that outlast the moment."
  );

  // Image paths come from DB settings — no hardcoded paths
  const welcomeImage = settings.welcomeImageSrc || "";
  const heroImage    = settings.heroImageSrc    || "";

  return (
    <>
      <WelcomeScreen imageSrc={welcomeImage} imageAlt="Chinonso Daniel" />
      <HeroSection
        headline={heroHeadline}
        subtext={heroSubtext}
        imageSrc={heroImage}
        imageAlt="Chinonso Daniel — Founder, SonsHub Media"
      />
      <AboutSnapshot />
      <BooksPreview  books={books} />
      <LatestWriting posts={posts} />
      <PressFeatures />
      <ContactCTA />
    </>
  );
}
```

---

## STEP 3 — UPDATE `WelcomeScreen` TO HANDLE EMPTY IMAGE

When no image is set yet (fresh install, before admin uploads a photo), the welcome screen must not break. Update `src/components/sections/WelcomeScreen.tsx`:

```tsx
interface WelcomeScreenProps {
  imageSrc:  string;
  imageAlt?: string;
}

export function WelcomeScreen({ imageSrc, imageAlt = "Chinonso Daniel" }: WelcomeScreenProps) {
  const hasImage = imageSrc && imageSrc.trim() !== "";

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-screen overflow-hidden bg-navy-950"
      aria-label="Welcome"
    >
      {/* Background image — only rendered if src is set */}
      {hasImage && (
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
      )}

      {/* Fallback — shown when no image is set */}
      {!hasImage && (
        <div className="absolute inset-0 bg-navy-950 flex items-center justify-center">
          <div className="text-center opacity-20">
            <p className="font-body text-label-xs text-navy-400 uppercase-track">
              Welcome image not set — upload via Admin → Settings → Site
            </p>
          </div>
        </div>
      )}

      {/* Overlays, content, scroll hint — unchanged from Phase 2 */}
      {/* ... rest of component unchanged ... */}
    </section>
  );
}
```

Apply the same pattern to `HeroSection` — if `imageSrc` is empty, the right panel shows a styled placeholder instead of a broken image.

---

## STEP 4 — UPDATE `HeroSection` TO HANDLE EMPTY IMAGE

Update `src/components/sections/HeroSection.tsx`:

```tsx
// In the right image panel:
<div ref={imageRef} className="relative hidden lg:block bg-navy-800 overflow-hidden">
  {imageSrc && imageSrc.trim() !== "" ? (
    <>
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        className="object-cover object-center"
        sizes="480px"
      />
      {/* Gradient overlays — unchanged */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(to right, #1c2840 0%, transparent 35%)" }} />
      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, #1c2840 0%, transparent 30%)" }} />
    </>
  ) : (
    // Placeholder when no image is uploaded yet
    <div className="absolute inset-0 flex items-end justify-start p-8">
      <p className="font-body text-label-xs text-navy-600 uppercase-track">
        Hero image not set
      </p>
    </div>
  )}
  {/* Corner decoration, caption — unchanged */}
</div>
```

---

## STEP 5 — UPDATE ABOUT PAGE TO READ IMAGE FROM DB

Update `src/app/(public)/about/page.tsx`:

```typescript
import { getSiteSettings } from "@/lib/content";

export default async function AboutPage() {
  const settings = await getSiteSettings(["aboutImageSrc"]);
  const aboutImage = settings.aboutImageSrc || "";

  return (
    <>
      <AboutHero      imageSrc={aboutImage} />
      <AboutStory     imageSrc={aboutImage} />
      <CareerTimeline />
      <WhatIDo />
      <ByTheNumbers />
      <AboutBooksCTA />
      <ContactCTA />
    </>
  );
}
```

Update `AboutHero` and `AboutSnapshot` (used on home page) to accept and use an `imageSrc` prop instead of hardcoding the path. Apply the same empty-image guard pattern from Step 3.

---

## STEP 6 — UPDATE `AboutSnapshot` (HOME PAGE SECTION)

`AboutSnapshot` is used on the home page and currently has a hardcoded image path. Update it to accept a prop:

```tsx
// src/components/sections/AboutSnapshot.tsx
interface AboutSnapshotProps {
  imageSrc?: string;
}

export function AboutSnapshot({ imageSrc }: AboutSnapshotProps) {
  const hasImage = imageSrc && imageSrc.trim() !== "";
  // Use hasImage to conditionally render the image
}
```

Update `src/app/(public)/page.tsx` to fetch and pass `aboutImageSrc` to `AboutSnapshot`:

```typescript
const settings = await getSiteSettings(["welcomeImageSrc", "heroImageSrc", "aboutImageSrc"]);

// Pass to AboutSnapshot:
<AboutSnapshot imageSrc={settings.aboutImageSrc || ""} />
```

---

## STEP 7 — UPDATE OG IMAGE IN ROOT LAYOUT

Update `src/app/layout.tsx` to read `ogImageUrl` from DB settings instead of hardcoding `/og-image.jpg`:

```typescript
import { getSiteSettings } from "@/lib/content";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings(["ogImageUrl", "googleAnalyticsId", "siteTitle", "siteDescription"]);

  const ogImage      = settings.ogImageUrl      || "/og-image.jpg";
  const gaId         = settings.googleAnalyticsId || "";
  const siteTitle    = settings.siteTitle        || "Chinonso Daniel";
  const siteDesc     = settings.siteDescription  || "Gospel music executive, founder of SonsHub Media, artist manager, web developer, and author.";

  return (
    <html lang="en">
      <head>
        {gaId && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
            <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');` }} />
          </>
        )}
      </head>
      <body>{children}</body>
    </html>
  );
}

// Also update generateMetadata to use DB values:
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings(["ogImageUrl", "siteTitle", "siteDescription"]);

  return {
    title: {
      default:  settings.siteTitle || "Chinonso Daniel — Gospel Executive, Author & Founder",
      template: `%s | ${settings.siteTitle || "Chinonso Daniel"}`,
    },
    description: settings.siteDescription || "...",
    openGraph: {
      images: [{ url: settings.ogImageUrl || "/og-image.jpg", width: 1200, height: 630 }],
    },
    // ... rest unchanged
  };
}
```

---

## STEP 8 — IMPROVE SETTINGS PANEL IMAGE FIELDS (SITE TAB)

The current Site tab has plain text inputs for image paths. Improve them to show a live preview and a "Upload new image" button inline — so the admin doesn't have to go to the Media Library, copy a URL, come back to Settings, paste it. It should be one action.

Update `src/components/admin/SettingsPanel.tsx` — replace the three image path inputs with an `ImageSettingField` component:

```tsx
// Create this inside SettingsPanel.tsx or as a separate file:
function ImageSettingField({
  label,
  settingKey,
  value,
  onChange,
}: {
  label:      string;
  settingKey: string;
  value:      string;
  onChange:   (key: string, val: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const hasImage = value && value.trim() !== "";

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);

    const fd = new FormData();
    fd.append("file", file);
    fd.append("type", "IMAGE");

    const res  = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(false);

    if (res.ok && data.url) {
      onChange(settingKey, data.url);
    }
  }

  return (
    <div>
      <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
        {label}
      </label>

      {/* Live preview */}
      {hasImage && (
        <div className="relative w-full h-32 bg-navy-900 border border-half border-navy-600 mb-2 overflow-hidden">
          <img
            src={value}
            alt={label}
            className="w-full h-full object-cover object-center"
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
          <div className="absolute bottom-2 right-2">
            <span className="font-body text-label-xs text-navy-300 bg-navy-900 bg-opacity-80 px-2 py-1 uppercase-track">
              Current image
            </span>
          </div>
        </div>
      )}

      {/* URL input */}
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(settingKey, e.target.value)}
        placeholder="https://chinonso.me/uploads/images/filename.jpg"
        className={inputClass}
      />

      {/* Upload button */}
      <div className="mt-2">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          id={`upload-${settingKey}`}
          className="hidden"
          onChange={handleUpload}
        />
        <label
          htmlFor={`upload-${settingKey}`}
          className={cn(
            "inline-flex items-center gap-2 font-body text-label-xs uppercase-track px-4 py-2.5 border border-half border-navy-600 text-navy-400 hover:border-gold-600 hover:text-gold-600 cursor-pointer transition-colors duration-150",
            uploading && "opacity-50 pointer-events-none"
          )}
        >
          {uploading ? "Uploading…" : "Upload new image"}
        </label>
        <p className="font-body text-label-xs text-navy-600 mt-1 uppercase-track">
          JPG, PNG or WebP · Max 5MB
        </p>
      </div>
    </div>
  );
}
```

Replace the three plain text inputs in the Site tab with `ImageSettingField`:

```tsx
// In the Site tab JSX, replace:
// <input type="text" value={values["welcomeImageSrc"]} ... />
// With:
<ImageSettingField
  label="Welcome screen image"
  settingKey="welcomeImageSrc"
  value={values["welcomeImageSrc"] ?? ""}
  onChange={set}
/>
<ImageSettingField
  label="Hero panel image"
  settingKey="heroImageSrc"
  value={values["heroImageSrc"] ?? ""}
  onChange={set}
/>
<ImageSettingField
  label="About page image"
  settingKey="aboutImageSrc"
  value={values["aboutImageSrc"] ?? ""}
  onChange={set}
/>
```

Also add an `ImageSettingField` for the OG image in the SEO tab:

```tsx
// In SEO tab, add after the existing fields:
<ImageSettingField
  label="Social share image (OG image)"
  settingKey="ogImageUrl"
  value={values["ogImageUrl"] ?? ""}
  onChange={set}
/>
```

---

## STEP 9 — NEXT.JS IMAGE DOMAINS

Since images are now served from the Webuzo upload URL, ensure `next.config.ts` allows the domain:

```typescript
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname:  "chinonso.me",
        pathname:  "/uploads/**",
      },
      // Allow localhost for development
      {
        protocol: "http",
        hostname:  "localhost",
      },
    ],
    formats:     ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
  },
};
```

---

## STEP 10 — UPDATE SEED: CLEAR HARDCODED IMAGE DEFAULTS

Update `prisma/seed.ts` — the image path defaults should be **empty strings**, not hardcoded paths. An empty string triggers the placeholder UI, which clearly signals to the admin that an image needs to be uploaded. A hardcoded path that doesn't exist on the server causes broken image errors.

```typescript
// In seed.ts, change:
{ key: "welcomeImageSrc", value: "/images/chinonso-welcome.jpg" },
{ key: "heroImageSrc",    value: "/images/chinonso-hero.jpg"    },
{ key: "aboutImageSrc",   value: "/images/chinonso-about.jpg"   },
{ key: "ogImageUrl",      value: "/og-image.jpg"                },

// To:
{ key: "welcomeImageSrc", value: "" },
{ key: "heroImageSrc",    value: "" },
{ key: "aboutImageSrc",   value: "" },
{ key: "ogImageUrl",      value: "" },
```

---

## VERIFICATION

1. `npx prisma db seed` — resets image keys to empty strings (upsert, won't overwrite if already set)
2. `npm run dev`
3. Visit `http://localhost:3000` — welcome screen shows the "image not set" placeholder, not a broken image
4. Visit `/admin/settings` → Site tab
5. Upload a photo using the "Upload new image" button next to "Welcome screen image"
6. Click "Save settings"
7. Reload `http://localhost:3000` — welcome screen now shows your uploaded photo
8. Repeat for hero and about images
9. Visit `/admin/settings` → SEO tab — upload OG image
10. Check that `next.config.ts` allows the image domain (no console errors about unallowed hostnames)
11. `npm run build` — must pass clean

---

## PHASE COMPLETE WHEN:

- [ ] No hardcoded image paths anywhere in public pages
- [ ] All four images (welcome, hero, about, OG) read from `SiteSetting` via `getSiteSettings()`
- [ ] `WelcomeScreen`, `HeroSection`, `AboutHero`, `AboutSnapshot` handle empty `imageSrc` gracefully
- [ ] Settings panel Site tab shows live image preview + inline upload button for each image
- [ ] Settings panel SEO tab shows OG image with inline upload
- [ ] Uploading a new image in Settings immediately replaces it on the public site (after save)
- [ ] `next.config.ts` allows the Webuzo upload domain
- [ ] Seed defaults for image paths are empty strings
- [ ] `npm run build` passes clean
