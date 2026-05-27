import { ResendForm } from "@/components/sections/orders/ResendForm";

export default function ResendPage() {
  return (
    <section className="min-h-screen bg-navy-950 flex items-center justify-center px-10 py-20">
      <div className="max-w-[480px] w-full">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-px w-8 bg-gold-600" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">
            Resend download
          </span>
        </div>
        <h1 className="font-display font-light text-cream-600 text-[32px] leading-tight mb-4">
          Get a new link.
        </h1>
        <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed mb-8">
          Enter the email address you used to purchase. If an order is found, a new download
          link will be sent within a few minutes.
        </p>
        <ResendForm />
      </div>
    </section>
  );
}
