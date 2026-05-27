"use client";

import { useTheme } from "@/components/providers/ThemeProvider";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { toggleTheme, isDark } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      type="button"
      className={cn(
        "relative w-10 h-5 rounded-full transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-gold-600",
        isDark ? "bg-navy-600" : "bg-gold-600",
        className
      )}
    >
      <span
        className="absolute inset-0 flex items-center justify-between px-1 pointer-events-none"
        aria-hidden="true"
      >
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
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>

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
          <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
        </svg>
      </span>

      <span
        className={cn(
          "absolute top-0.5 w-4 h-4 rounded-full shadow-sm transition-all duration-300",
          isDark ? "left-0.5 bg-navy-300" : "left-[calc(100%-18px)] bg-white"
        )}
        aria-hidden="true"
      />
    </button>
  );
}
