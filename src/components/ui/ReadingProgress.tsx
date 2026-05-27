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
