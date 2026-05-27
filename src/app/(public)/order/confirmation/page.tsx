import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function ConfirmationPage({
  searchParams,
}: {
  searchParams: { trxref?: string; reference?: string };
}) {
  const ref = searchParams.reference || searchParams.trxref;

  return (
    <section className="min-h-screen bg-navy-950 flex items-center justify-center px-10 py-20">
      <div className="max-w-[560px] w-full text-center">
        <div className="flex justify-center mb-8">
          <div className="w-16 h-16 border border-half border-gold-600 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-gold-600" />
          </div>
        </div>
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="h-px w-8 bg-gold-600" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">
            Payment confirmed
          </span>
          <div className="h-px w-8 bg-gold-600" />
        </div>
        <h1
          className="font-display font-light text-cream-600 leading-tight mb-4"
          style={{ fontSize: "clamp(32px, 4vw, 48px)" }}
        >
          Your book is<br />
          <span className="italic text-gold-600">on its way.</span>
        </h1>
        <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed mb-10">
          Your download link has been sent to your email address. Check your inbox
          (and spam folder) — it should arrive within a few minutes.
        </p>
        {ref && (
          <p className="font-body text-label-xs text-navy-500 uppercase-track mb-8">
            Reference: {ref}
          </p>
        )}
        <Button variant="primary" size="lg" asChild>
          <Link href="/books">Browse more books</Link>
        </Button>
      </div>
    </section>
  );
}
