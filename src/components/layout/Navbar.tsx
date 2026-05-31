"use client";

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useScrollLock } from "@/hooks/useScrollLock";

const navItems = [
  { label: "Story", href: "/about" },
  { label: "Books", href: "/books" },
  { label: "Writing", href: "/writing" },
  { label: "Connect", href: "/connect" },
];

export function Navbar() {
  const navRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";

  useScrollLock(menuOpen);

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    if (isHome) {
      gsap.set(nav, { opacity: 0, y: -8 });

      const onScroll = () => {
        const viewportH = window.innerHeight;
        const scrollY = window.scrollY;

        if (scrollY > viewportH * 0.3 && !scrolled) {
          setScrolled(true);
          gsap.to(nav, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" });
        } else if (scrollY <= viewportH * 0.3 && scrolled) {
          setScrolled(false);
          gsap.to(nav, { opacity: 0, y: -8, duration: 0.4, ease: "power2.in" });
        }
      };

      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    } else {
      gsap.set(nav, { opacity: 1, y: 0 });
    }
  }, [isHome, scrolled]);

  return (
    <>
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
          <Logo height={32} />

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
                  aria-current={pathname === item.href ? "page" : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="hidden md:flex items-center gap-4">
            <ThemeToggle />
            <Link
              href="/books"
              className="font-body text-label-sm uppercase-track text-navy-700 bg-gold-600 hover:bg-gold-500 px-6 py-3 transition-colors duration-300 cursor-pointer"
            >
              Get the books
            </Link>
          </div>

          <div className="md:hidden flex items-center gap-3">
            <ThemeToggle />
            <button
              className="text-cream-600 p-2 cursor-pointer"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? (
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <line x1="1" y1="1" x2="17" y2="17" stroke="currentColor" strokeWidth="1.2" />
                  <line x1="17" y1="1" x2="1" y2="17" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              ) : (
                <svg width="20" height="14" viewBox="0 0 20 14" fill="none" aria-hidden="true">
                  <line x1="0" y1="1" x2="20" y2="1" stroke="currentColor" strokeWidth="1" />
                  <line x1="0" y1="7" x2="14" y2="7" stroke="currentColor" strokeWidth="1" />
                  <line x1="0" y1="13" x2="20" y2="13" stroke="currentColor" strokeWidth="1" />
                </svg>
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile navigation overlay */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        className={cn(
          "fixed inset-0 z-40 md:hidden",
          menuOpen ? "pointer-events-auto" : "pointer-events-none"
        )}
      >
        {/* Backdrop */}
        <div
          className={cn(
            "absolute inset-0 bg-navy-950/80 backdrop-blur-md transition-opacity duration-500",
            menuOpen ? "opacity-100" : "opacity-0"
          )}
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />

        {/* Slide-in panel */}
        <div
          className={cn(
            "absolute top-0 right-0 h-full w-[280px] bg-navy-900 border-l border-half border-navy-600",
            "flex flex-col pt-[88px] pb-12 px-8",
            "transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
            menuOpen ? "translate-x-0" : "translate-x-full"
          )}
        >
          <nav aria-label="Mobile navigation links">
            <ul className="flex flex-col" role="list">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "block font-display font-light py-5 border-b border-half border-navy-600",
                      "transition-colors duration-300",
                      pathname === item.href
                        ? "text-gold-600"
                        : "text-cream-600 hover:text-gold-600"
                    )}
                    style={{ fontSize: "clamp(26px, 6vw, 34px)" }}
                    aria-current={pathname === item.href ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-auto">
            <Link
              href="/books"
              onClick={() => setMenuOpen(false)}
              className="block font-body text-label-sm uppercase-track text-navy-700 bg-gold-600 hover:bg-gold-500 px-6 py-4 transition-colors duration-300 text-center cursor-pointer"
            >
              Get the books
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
