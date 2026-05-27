# chinonso.me — Theme Toggle + Logo Switching
> Cursor AI Prompt — paste this entire prompt into Cursor composer (Agent mode)

---

## CONTEXT

chinonso.me is built with Next.js 14, Tailwind CSS, and the navy/gold design system. The site currently runs in dark mode only.

This prompt adds:
1. A **day/night theme toggle** button in the navbar
2. **Logo switching** — `logo-white.png` on dark mode, `logo-dark.png` on light mode
3. **Favicon** — `favicon.png` set as the site favicon
4. **Light mode color system** — a clean, warm light theme that complements the existing dark palette
5. Theme preference **persisted in localStorage**
6. **No flash on load** — theme applied before paint

Logo files are already in `public/`:
- `public/logo-white.png` — used in dark mode
- `public/logo-dark.png` — used in light mode
- `public/favicon.png` — site favicon

---

## STEP 1 — FAVICON

Update `src/app/layout.tsx` — add favicon to metadata and update icons:

```typescript
export const metadata: Metadata = {
  // ... existing metadata ...
  icons: {
    icon:        "/favicon.png",
    shortcut:    "/favicon.png",
    apple:       "/favicon.png",
  },
};
```

Also add to the `<head>` in the root layout:
```tsx
<link rel="icon" href="/favicon.png" type="image/png" />
```

---

## STEP 2 — THEME PROVIDER

Create `src/components/providers/ThemeProvider.tsx`:

```tsx
"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Theme = "dark" | "light";

interface ThemeContextValue {
  theme:      Theme;
  toggleTheme: () => void;
  isDark:     boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme:       "dark",
  toggleTheme: () => {},
  isDark:      true,
});

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem("chinonso-theme") as Theme | null;
    const preferred = stored || "dark";
    setTheme(preferred);
    document.documentElement.setAttribute("data-theme", preferred);
    if (preferred === "light") {
      document.documentElement.classList.add("light-mode");
    }
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("chinonso-theme", next);
    document.documentElement.setAttribute("data-theme", next);
    if (next === "light") {
      document.documentElement.classList.add("light-mode");
      document.documentElement.classList.remove("dark-mode");
    } else {
      document.documentElement.classList.add("dark-mode");
      document.documentElement.classList.remove("light-mode");
    }
  }

  // Prevent hydration mismatch — render nothing until mounted
  if (!mounted) return <>{children}</>;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, isDark: theme === "dark" }}>
      {children}
    </ThemeContext.Provider>
  );
}
```

---

## STEP 3 — NO-FLASH SCRIPT

Add an inline script to `src/app/layout.tsx` to prevent theme flash on load. Add this as the FIRST child of `<body>`:

```tsx
<body>
  <script
    dangerouslySetInnerHTML={{
      __html: `
        (function() {
          try {
            var theme = localStorage.getItem('chinonso-theme') || 'dark';
            document.documentElement.setAttribute('data-theme', theme);
            if (theme === 'light') {
              document.documentElement.classList.add('light-mode');
            }
          } catch(e) {}
        })();
      `,
    }}
  />
  <SessionProvider>
    {children}
  </SessionProvider>
</body>
```

---

## STEP 4 — WRAP APP WITH THEME PROVIDER

Update `src/app/layout.tsx` to wrap with `ThemeProvider`:

```tsx
import { ThemeProvider } from "@/components/providers/ThemeProvider";

// In the body:
<body>
  <script dangerouslySetInnerHTML={{ __html: `...no-flash script...` }} />
  <ThemeProvider>
    <SessionProvider>
      {children}
    </SessionProvider>
  </ThemeProvider>
</body>
```

---

## STEP 5 — LIGHT MODE CSS

Add light mode styles to `src/app/globals.css`:

```css
/* ─── Light mode overrides ─────────────────────────── */
:root[data-theme="light"],
.light-mode {
  --color-bg:           #f4f0e8;
  --color-surface:      #ede8dd;
  --color-surface-deep: #e4ddd0;
  --color-border:       #cec5b4;
  --color-accent:       #b5883a;
  --color-text:         #1a1714;
  --color-text-muted:   #6b5f4e;
}

/* Light mode background and text */
.light-mode body {
  background-color: #f4f0e8;
  color:            #1a1714;
}

/* Light mode surfaces */
.light-mode .bg-navy-700  { background-color: #f4f0e8 !important; }
.light-mode .bg-navy-800  { background-color: #ede8dd !important; }
.light-mode .bg-navy-900  { background-color: #e4ddd0 !important; }
.light-mode .bg-navy-950  { background-color: #d8d0c0 !important; }

/* Light mode text */
.light-mode .text-cream-600  { color: #1a1714 !important; }
.light-mode .text-navy-300   { color: #5a5040 !important; }
.light-mode .text-navy-400   { color: #6b5f4e !important; }
.light-mode .text-navy-500   { color: #8a7a68 !important; }

/* Light mode borders */
.light-mode .border-navy-600 { border-color: #cec5b4 !important; }

/* Light mode gold stays consistent */
.light-mode .text-gold-600   { color: #b5883a !important; }
.light-mode .bg-gold-600     { background-color: #b5883a !important; }
.light-mode .border-gold-600 { border-color: #b5883a !important; }

/* Light mode nav */
.light-mode header {
  background-color: rgba(244, 240, 232, 0.95) !important;
  border-bottom-color: #cec5b4 !important;
}

/* Light mode scrollbar */
.light-mode ::-webkit-scrollbar-track  { background: #e4ddd0; }
.light-mode ::-webkit-scrollbar-thumb  { background: #cec5b4; }

/* Light mode selection */
.light-mode ::selection {
  background: #b5883a;
  color: #f4f0e8;
}

/* Smooth theme transition */
body,
header,
[class*="bg-navy"] {
  transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease;
}
```

---

## STEP 6 — THEME TOGGLE BUTTON COMPONENT

Create `src/components/ui/ThemeToggle.tsx`:

```tsx
"use client";

import { useTheme } from "@/components/providers/ThemeProvider";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme, isDark } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "relative w-10 h-5 rounded-full transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-gold-600",
        isDark ? "bg-navy-600" : "bg-gold-600",
        className
      )}
    >
      {/* Track icons */}
      <span
        className="absolute inset-0 flex items-center justify-between px-1 pointer-events-none"
        aria-hidden="true"
      >
        {/* Sun icon */}
        <svg
          width="10"
          height="10"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={cn(
            "transition-opacity duration-300",
            isDark ? "opacity-0" : "opacity-100 text-navy-700"
          )}
        >
          <circle cx="12" cy="12" r="4"/>
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
        </svg>

        {/* Moon icon */}
        <svg
          width="10"
          height="10"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={cn(
            "transition-opacity duration-300",
            isDark ? "opacity-100 text-gold-600" : "opacity-0"
          )}
        >
          <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
        </svg>
      </span>

      {/* Thumb */}
      <span
        className={cn(
          "absolute top-0.5 w-4 h-4 rounded-full shadow-sm transition-all duration-300",
          isDark
            ? "left-0.5 bg-navy-300"
            : "left-[calc(100%-18px)] bg-white"
        )}
        aria-hidden="true"
      />
    </button>
  );
}
```

---

## STEP 7 — LOGO COMPONENT

Create `src/components/ui/Logo.tsx`:

```tsx
"use client";

import Image       from "next/image";
import Link        from "next/link";
import { useTheme } from "@/components/providers/ThemeProvider";

interface LogoProps {
  height?:    number;
  className?: string;
  linkTo?:    string;
}

export function Logo({ height = 36, className = "", linkTo = "/" }: LogoProps) {
  const { isDark } = useTheme();

  const src = isDark ? "/logo-white.png" : "/logo-dark.png";

  const img = (
    <Image
      src={src}
      alt="Chinonso Daniel"
      height={height}
      width={height * 4} // assumes roughly 4:1 aspect ratio — adjust if needed
      className={`object-contain transition-opacity duration-300 ${className}`}
      priority
    />
  );

  if (!linkTo) return img;

  return (
    <Link href={linkTo} aria-label="Chinonso Daniel — Home">
      {img}
    </Link>
  );
}
```

---

## STEP 8 — UPDATE NAVBAR

Update `src/components/layout/Navbar.tsx` to use the `Logo` component and `ThemeToggle`:

```tsx
import { Logo }        from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

// Replace the existing logo link with:
<Logo height={32} />

// Add ThemeToggle to the nav actions row (next to the CTA button):
<div className="hidden md:flex items-center gap-4">
  <ThemeToggle />
  <Link
    href="/books"
    className="font-body text-label-sm uppercase-track text-navy-700 bg-gold-600 hover:bg-gold-500 px-6 py-3 transition-colors duration-300"
  >
    Get the books
  </Link>
</div>

// For mobile — add ThemeToggle next to the mobile menu button:
<div className="md:hidden flex items-center gap-3">
  <ThemeToggle />
  <button className="text-cream-600 p-2" aria-label="Open menu">
    {/* existing hamburger SVG */}
  </button>
</div>
```

---

## STEP 9 — UPDATE FOOTER

Update `src/components/layout/Footer.tsx` to use the `Logo` component:

```tsx
import { Logo } from "@/components/ui/Logo";

// Replace the existing footer logo text link with:
<Logo height={28} />
```

---

## STEP 10 — UPDATE NEXT.JS IMAGE CONFIG

Update `next.config.mjs` to ensure local PNG images work without domain restriction issues:

The `public/` folder images (`/logo-white.png`, `/logo-dark.png`, `/favicon.png`) are served as static assets — they don't need `remotePatterns`. However ensure the Image component uses correct `width` and `height` or `fill` props to avoid warnings.

If the logo aspect ratio is not 4:1, update the `width` calculation in `Logo.tsx` accordingly. For example:
- Square logo: `width={height}`
- 3:1 ratio: `width={height * 3}`
- 5:1 ratio: `width={height * 5}`

Check your actual logo dimensions and adjust the `width` prop in `Logo.tsx`.

---

## STEP 11 — VERIFICATION

1. `npm run dev`
2. Visit `http://localhost:3000` — site loads in dark mode with `logo-white.png` in navbar
3. Click the theme toggle — site transitions to light mode, `logo-dark.png` appears
4. Toggle back — returns to dark mode
5. Refresh page in light mode — light mode persists (no flash)
6. Check favicon appears in browser tab
7. Visit `/about`, `/books`, `/writing`, `/connect` — theme applies consistently
8. Check footer shows correct logo for each theme
9. `npm run build` — must pass clean

---

## PHASE COMPLETE WHEN:

- [ ] Favicon shows in browser tab
- [ ] Dark mode shows `logo-white.png` in navbar and footer
- [ ] Light mode shows `logo-dark.png` in navbar and footer
- [ ] Theme toggle button renders in navbar (desktop and mobile)
- [ ] Clicking toggle smoothly transitions between themes
- [ ] Theme preference persists on page refresh
- [ ] No white flash on load when light mode is active
- [ ] Light mode is warm and readable — not harsh white
- [ ] `npm run build` passes clean

---

## IMPORTANT NOTES

**Logo aspect ratio** — after adding the Logo component, check the actual dimensions of your PNG files and update the `width` prop in `Logo.tsx` to match. An incorrect width will cause Next.js Image warnings.

**Light mode palette** — the light mode uses a warm parchment/cream base (`#f4f0e8`) rather than pure white, keeping the editorial luxury feel in both modes. The gold accent shifts slightly darker (`#b5883a`) for better contrast on light backgrounds.

**Admin dashboard** — the admin dashboard (`/admin/*`) stays in dark mode regardless of the theme toggle. The admin layout uses `bg-navy-950` and similar classes directly — these don't need theme switching. Only the public site toggles.
