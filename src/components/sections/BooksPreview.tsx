"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { cn, formatPriceNGN, formatPriceUSD } from "@/lib/utils";

interface BooksPreviewProps {
  books: {
    id: string;
    title: string;
    slug: string;
    description: string;
    excerpt: string | null;
    coverImage: string | null;
    priceNgn: number;
    priceUsd: number;
    featured: boolean;
  }[];
}

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const, delay },
});

export function BooksPreview({ books }: BooksPreviewProps) {
  if (books.length === 0) return null;

  return (
    <section
      className="bg-navy-700 py-section"
      aria-labelledby="books-preview-heading"
    >
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
        <div className="flex items-end justify-between mb-16 border-b border-half border-navy-600 pb-8">
          <div>
            <motion.div className="flex items-center gap-3 mb-4" {...fadeUp(0)}>
              <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
              <span className="font-body text-label-xs text-gold-600 uppercase-track">
                Published works
              </span>
            </motion.div>
            <motion.h2
              id="books-preview-heading"
              className="font-display font-light text-cream-600 leading-tight"
              style={{ fontSize: "clamp(32px, 4vw, 48px)" }}
              {...fadeUp(0.1)}
            >
              The books.
            </motion.h2>
          </div>
          <motion.div {...fadeUp(0.2)}>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/books">View all books</Link>
            </Button>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0.5">
          {books.map((book, i) => {
            const cover = book.coverImage || "/images/book-dear-artist-manager.jpg";
            const displayNum = String(i + 1).padStart(2, "0");

            return (
              <motion.div
                key={book.id}
                className={cn(
                  "group relative bg-navy-800 border border-half border-navy-600",
                  "hover:border-gold-600 transition-colors duration-500",
                  "grid grid-cols-[160px_1fr] md:grid-cols-[200px_1fr]"
                )}
                {...fadeUp(0.1 + i * 0.15)}
              >
                <div
                  className="absolute top-6 left-6 font-display text-[80px] font-light text-navy-600 leading-none select-none pointer-events-none z-0 transition-colors duration-500 group-hover:text-navy-500"
                  aria-hidden="true"
                >
                  {displayNum}
                </div>

                <div className="relative bg-navy-900 overflow-hidden" style={{ minHeight: "280px" }}>
                  <Image
                    src={cover}
                    alt={`Cover of ${book.title}`}
                    fill
                    className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    sizes="200px"
                    unoptimized={cover.startsWith("http")}
                  />
                </div>

                <div className="relative z-10 p-8 flex flex-col justify-between">
                  <div>
                    <span className="font-body text-label-xs text-gold-600 uppercase-track">
                      Digital Book
                    </span>

                    <h3
                      className="font-display font-light text-cream-600 mt-3 mb-2 leading-tight"
                      style={{ fontSize: "clamp(20px, 2vw, 26px)" }}
                    >
                      {book.title}
                    </h3>

                    {book.excerpt && (
                      <p className="font-body text-label-sm text-navy-400 mb-5 leading-relaxed">
                        {book.excerpt}
                      </p>
                    )}

                    <p className="font-body font-light text-body-sm text-navy-300 leading-relaxed">
                      {book.description}
                    </p>
                  </div>

                  <div className="mt-8 pt-6 border-t border-half border-navy-600">
                    <div className="flex items-center justify-between">
                      <div className="flex items-baseline gap-3">
                        <span className="font-display text-[24px] font-light text-gold-600 leading-none">
                          {formatPriceNGN(book.priceNgn)}
                        </span>
                        <span className="font-body text-label-xs text-navy-500 uppercase-track">
                          / {formatPriceUSD(book.priceUsd)}
                        </span>
                      </div>
                      <Button variant="primary" size="sm" asChild>
                        <Link href={`/books/${book.slug}`}>Get this book</Link>
                      </Button>
                    </div>
                    <p className="font-body text-label-xs text-navy-500 uppercase-track mt-3">
                      Digital · Instant delivery
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
