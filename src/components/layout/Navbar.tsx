"use client";

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const navItems = [
  { label: "Story", href: "/about" },
  { label: "Books", href: "/books" },
  { label: "Writing", href: "/writing" },
  { label: "Connect", href: "/connect" },
];

export function Navbar() {
  const navRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";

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
            className="font-body text-label-sm uppercase-track text-navy-700 bg-gold-600 hover:bg-gold-500 px-6 py-3 transition-colors duration-300"
          >
            Get the books
          </Link>
        </div>

        <div className="md:hidden flex items-center gap-3">
          <ThemeToggle />
          <button
            className="text-cream-600 p-2"
            aria-label="Open menu"
            type="button"
          >
            <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
              <line x1="0" y1="1" x2="20" y2="1" stroke="currentColor" strokeWidth="1" />
              <line x1="0" y1="7" x2="14" y2="7" stroke="currentColor" strokeWidth="1" />
              <line x1="0" y1="13" x2="20" y2="13" stroke="currentColor" strokeWidth="1" />
            </svg>
          </button>
        </div>
      </nav>
    </header>
  );
}
