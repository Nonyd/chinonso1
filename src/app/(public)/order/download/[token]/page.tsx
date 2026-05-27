import { notFound } from "next/navigation";
import Link from "next/link";

export const dynamic = "force-dynamic";
import { prisma } from "@/lib/prisma";
import { getMaxDownloadsFromSettings } from "@/lib/tokens";
import { Button } from "@/components/ui/Button";

interface Props {
  params: { token: string };
}

export default async function DownloadPage({ params }: Props) {
  const [order, maxDownloads] = await Promise.all([
    prisma.order.findUnique({
      where:   { downloadToken: params.token },
      include: { book: true },
    }),
    getMaxDownloadsFromSettings(),
  ]);

  const isExpired = !order?.tokenExpiresAt || new Date() > order.tokenExpiresAt;
  const isMaxed   = (order?.downloadCount ?? 0) >= maxDownloads;
  const isInvalid = !order;
  const isPending = order?.paymentStatus !== "COMPLETED";

  if (isInvalid) notFound();

  return (
    <section className="min-h-screen bg-navy-950 flex items-center justify-center px-10 py-20">
      <div className="max-w-[480px] w-full">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-px w-8 bg-gold-600" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">
            Download
          </span>
        </div>

        {isPending ? (
          <>
            <h1 className="font-display font-light text-cream-600 text-[32px] leading-tight mb-4">
              Payment pending.
            </h1>
            <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed">
              Your payment is still being verified. You&apos;ll receive an email once confirmed.
            </p>
          </>
        ) : isExpired ? (
          <>
            <h1 className="font-display font-light text-cream-600 text-[32px] leading-tight mb-4">
              Link expired.
            </h1>
            <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed mb-8">
              This download link has expired. Request a new link below.
            </p>
            <div className="flex flex-col gap-3">
              <Button variant="primary" size="md" asChild>
                <Link href="/order/resend">Request a new download link</Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/connect">Contact support</Link>
              </Button>
            </div>
          </>
        ) : isMaxed ? (
          <>
            <h1 className="font-display font-light text-cream-600 text-[32px] leading-tight mb-4">
              Download limit reached.
            </h1>
            <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed mb-8">
              You&apos;ve reached the maximum number of downloads for this link.
            </p>
            <div className="flex flex-col gap-3">
              <Button variant="primary" size="md" asChild>
                <Link href="/order/resend">Request a new download link</Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/connect">Contact support</Link>
              </Button>
            </div>
          </>
        ) : (
          <>
            <h1 className="font-display font-light text-cream-600 text-[32px] leading-tight mb-3">
              Ready to download.
            </h1>
            <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed mb-2">
              {order.book.title}
            </p>
            <p className="font-body text-label-xs text-navy-500 uppercase-track mb-8">
              {maxDownloads - order.downloadCount} download{maxDownloads - order.downloadCount !== 1 ? "s" : ""} remaining ·
              Expires {order.tokenExpiresAt?.toLocaleDateString()}
            </p>
            <Button variant="primary" size="lg" asChild>
              <a href={`/api/download/${params.token}`} download>
                Download PDF
              </a>
            </Button>
          </>
        )}
      </div>
    </section>
  );
}
