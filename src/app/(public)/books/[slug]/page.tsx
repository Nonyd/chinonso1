import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { PurchaseForm } from "@/components/sections/books/PurchaseForm";
import { ContactCTA } from "@/components/sections/ContactCTA";
import { formatPriceNGN, formatPriceUSD } from "@/lib/utils";

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const book = await prisma.book.findUnique({ where: { slug: params.slug } });
  if (!book) return { title: "Book not found" };
  return {
    title:       book.title,
    description: book.description,
    openGraph: {
      title:       book.title,
      description: book.description,
      images:      book.coverImage
        ? [{ url: book.coverImage, width: 1200, height: 630 }]
        : undefined,
    },
  };
}

export async function generateStaticParams() {
  try {
    const books = await prisma.book.findMany({
      where:  { published: true },
      select: { slug: true },
    });
    return books.map((b) => ({ slug: b.slug }));
  } catch {
    return [];
  }
}

async function getPurchaseSettings() {
  const settings = await prisma.siteSetting.findMany({
    where: {
      key: {
        in: [
          "bankName",
          "bankAccountName",
          "bankAccountNumber",
          "bankTransferInstructions",
        ],
      },
    },
  });
  const s: Record<string, string> = {};
  settings.forEach((x) => (s[x.key] = x.value));
  return {
    bankDetails: {
      bankName:      s.bankName          || "",
      accountName:   s.bankAccountName   || "",
      accountNumber: s.bankAccountNumber || "",
    },
    bankTransferInstructions: s.bankTransferInstructions || undefined,
  };
}

export default async function BookPage({ params }: Props) {
  const [book, purchaseSettings] = await Promise.all([
    prisma.book.findUnique({ where: { slug: params.slug, published: true } }),
    getPurchaseSettings(),
  ]);

  if (!book) notFound();

  return (
    <>
      <section className="bg-navy-950 border-b border-half border-navy-600 py-section-sm">
        <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-16">
            <div className="relative aspect-[3/4] bg-navy-800 overflow-hidden">
              <Image
                src={book.coverImage || "/images/book-placeholder.jpg"}
                alt={`Cover: ${book.title}`}
                fill
                priority
                className="object-cover object-center"
                sizes="320px"
              />
            </div>

            <div className="flex flex-col justify-center">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-px w-8 bg-gold-600" />
                <span className="font-body text-label-xs text-gold-600 uppercase-track">
                  Digital book
                </span>
              </div>
              <h1
                className="font-display font-light text-cream-600 leading-tight mb-4"
                style={{ fontSize: "clamp(28px, 3.5vw, 44px)" }}
              >
                {book.title}
              </h1>
              <p className="font-body font-light text-body-xl text-navy-300 leading-relaxed mb-8 max-w-[520px]">
                {book.description}
              </p>
              <div className="flex items-baseline gap-4 mb-8">
                <span className="font-display text-[36px] font-light text-gold-600 leading-none">
                  {formatPriceNGN(book.priceNgn)}
                </span>
                <span className="font-body text-label-sm text-navy-400 uppercase-track">
                  / {formatPriceUSD(book.priceUsd)}
                </span>
              </div>
              <div className="flex items-center gap-3 mb-2">
                <div className="h-px w-6 bg-navy-500" />
                <span className="font-body text-label-xs text-navy-400 uppercase-track">
                  PDF · Delivered by email · Download within minutes
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-navy-700 py-section border-t border-half border-navy-600">
        <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_560px] gap-16">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="h-px w-8 bg-gold-600" />
                <span className="font-body text-label-xs text-gold-600 uppercase-track">
                  About this book
                </span>
              </div>
              <h2
                className="font-display font-light text-cream-600 leading-tight mb-6"
                style={{ fontSize: "clamp(22px, 2.5vw, 32px)" }}
              >
                What you&apos;re getting.
              </h2>
              <div className="space-y-4">
                {[
                  "Instant PDF delivery to your email after payment",
                  "Up to 3 downloads from your link (valid 48 hours)",
                  "Practical, experience-based content — not theory",
                  "Written specifically for the Nigerian gospel music context",
                ].map((point) => (
                  <div key={point} className="flex items-start gap-4">
                    <div className="w-1 h-1 rounded-full bg-gold-600 mt-2 shrink-0" />
                    <p className="font-body font-light text-body-md text-navy-300 leading-relaxed">
                      {point}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <PurchaseForm
              book={book}
              bankDetails={purchaseSettings.bankDetails}
              bankTransferInstructions={purchaseSettings.bankTransferInstructions}
            />
          </div>
        </div>
      </section>

      <ContactCTA />
    </>
  );
}
