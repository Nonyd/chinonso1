import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="relative min-h-screen bg-navy-950 flex items-center justify-center px-10 py-20 overflow-hidden">
      <div className="max-w-[480px] w-full">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">
            404
          </span>
        </div>

        <h1
          className="font-display font-light text-cream-600 leading-tight mb-4"
          style={{ fontSize: "clamp(40px, 5vw, 60px)" }}
        >
          Page not<br />
          <span className="italic text-gold-600">found.</span>
        </h1>

        <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed mb-10 max-w-[360px]">
          This page doesn&apos;t exist or may have been moved.
          Let&apos;s get you back to somewhere that does.
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <Button variant="primary" size="md" asChild>
            <Link href="/">Go home</Link>
          </Button>
          <Button variant="ghost" size="md" asChild>
            <Link href="/writing">Read something</Link>
          </Button>
        </div>

        <div
          className="absolute bottom-8 right-16 font-display text-[200px] font-light text-navy-800 leading-none select-none pointer-events-none hidden lg:block"
          aria-hidden="true"
          style={{ zIndex: 0 }}
        >
          404
        </div>
      </div>
    </div>
  );
}
