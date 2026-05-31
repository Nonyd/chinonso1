"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { formatPriceNGN, formatPriceUSD } from "@/lib/utils";
import type { BookWithMeta } from "@/types";

interface BookCardProps {
  book:  BookWithMeta;
  index: number;
}

export function BookCard({ book, index }: BookCardProps) {
  return (
    <motion.article
      className="group bg-navy-800 border border-half border-navy-600 hover:border-gold-600 transition-colors duration-500 grid grid-cols-[180px_1fr] md:grid-cols-[220px_1fr] cursor-pointer"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: index * 0.12 }}
    >
      <div className="relative bg-navy-900 overflow-hidden" style={{ minHeight: "300px" }}>
        <Image
          src={book.coverImage || "/images/book-placeholder.jpg"}
          alt={`Cover: ${book.title}`}
          fill
          className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
          sizes="220px"
        />
        <div
          className="absolute top-4 left-4 font-display text-[56px] font-light text-navy-700 leading-none select-none pointer-events-none"
          aria-hidden="true"
        >
          {String(index + 1).padStart(2, "0")}
        </div>
      </div>

      <div className="p-8 flex flex-col justify-between">
        <div>
          {book.featured && (
            <span className="inline-block font-body text-label-xs text-gold-600 uppercase-track border border-half border-gold-600 px-3 py-1 mb-4">
              Featured
            </span>
          )}
          <h2
            className="font-display font-light text-cream-600 leading-tight mb-3 group-hover:text-gold-200 transition-colors duration-300"
            style={{ fontSize: "clamp(20px, 2vw, 28px)" }}
          >
            {book.title}
          </h2>
          <p className="font-body text-label-sm text-navy-400 mb-5 leading-relaxed">
            {book.excerpt || book.description.slice(0, 100) + "…"}
          </p>
          <p className="font-body font-light text-body-sm text-navy-300 leading-relaxed line-clamp-3">
            {book.description}
          </p>
        </div>

        <div className="mt-8 pt-6 border-t border-half border-navy-600">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-[28px] font-light text-gold-600 leading-none">
                {formatPriceNGN(book.priceNgn)}
              </span>
              <span className="font-body text-label-xs text-navy-500 uppercase-track">
                / {formatPriceUSD(book.priceUsd)}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" asChild>
                <Link href={`/books/${book.slug}`}>View details</Link>
              </Button>
              <Button variant="primary" size="sm" asChild>
                <Link href={`/books/${book.slug}#purchase`}>Get this book</Link>
              </Button>
            </div>
          </div>
          <p className="font-body text-label-xs text-navy-500 uppercase-track mt-3">
            Digital PDF · Instant email delivery
          </p>
        </div>
      </div>
    </motion.article>
  );
}
