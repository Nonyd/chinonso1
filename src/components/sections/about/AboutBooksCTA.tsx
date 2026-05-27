"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";

export function AboutBooksCTA() {
  return (
    <section
      className="bg-navy-800 py-section border-t border-half border-navy-600"
      aria-labelledby="about-books-cta-heading"
    >
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
              <span className="font-body text-label-xs text-gold-600 uppercase-track">
                Published works
              </span>
            </div>
            <h2
              id="about-books-cta-heading"
              className="font-display font-light text-cream-600 leading-tight mb-6"
              style={{ fontSize: "clamp(32px, 4vw, 48px)" }}
            >
              The decade,
              <br />
              <span className="italic text-gold-600">written down.</span>
            </h2>
            <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed max-w-[440px]">
              Two books. Both rooted in direct experience. Both written for the specific world of
              Nigerian gospel music — for the manager in the room, and for the creative who
              hasn&apos;t yet found the door.
            </p>
          </motion.div>

          {/* Right — book titles */}
          <motion.div
            className="space-y-0"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          >
            {[
              {
                num: "01",
                title: "Dear Artist Manager",
                href: "/books/dear-artist-manager",
              },
              {
                num: "02",
                title: 'The Starting Christian Creative & the "No Funds" Pit',
                href: "/books/no-funds-pit",
              },
            ].map((book) => (
              <Link
                key={book.num}
                href={book.href}
                className="group flex items-start gap-6 py-7 border-b border-half border-navy-600 hover:border-gold-600 transition-colors duration-300 last:border-b-0"
              >
                <span
                  className="font-display text-[32px] font-light text-navy-600 leading-none group-hover:text-navy-500 transition-colors duration-300 shrink-0 pt-1"
                  aria-hidden="true"
                >
                  {book.num}
                </span>
                <div className="flex-1">
                  <h3
                    className="font-display font-light text-cream-600 group-hover:text-gold-200 transition-colors duration-300 leading-tight"
                    style={{ fontSize: "clamp(18px, 1.8vw, 22px)" }}
                  >
                    {book.title}
                  </h3>
                  <p className="font-body text-label-xs text-navy-500 uppercase-track mt-2">
                    Digital · Get your copy
                  </p>
                </div>
                <span
                  className="shrink-0 mt-2 font-body text-label-xs text-gold-600 uppercase-track flex items-center gap-2 group-hover:gap-3 transition-all duration-300"
                  aria-hidden="true"
                >
                  <span className="h-px w-6 bg-gold-600 inline-block" />
                </span>
              </Link>
            ))}

            <div className="pt-8">
              <Button variant="primary" size="md" asChild>
                <Link href="/books">Browse all books</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
