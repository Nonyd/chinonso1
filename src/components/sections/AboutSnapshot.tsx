"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] as const, delay },
});

interface AboutSnapshotProps {
  imageSrc?: string;
}

export function AboutSnapshot({ imageSrc = "" }: AboutSnapshotProps) {
  const hasImage = imageSrc.trim() !== "";

  return (
    <section
      className="bg-navy-800 border-t border-b border-half border-navy-600"
      aria-labelledby="about-snapshot-heading"
    >
      <div className="max-w-screen-2xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_480px]">

          {/* LEFT — Copy */}
          <div className="px-10 py-section md:px-16 border-r border-half border-navy-600">

            {/* Eyebrow */}
            <motion.div className="flex items-center gap-3 mb-10" {...fadeUp(0)}>
              <div className="h-px w-8 bg-gold-600 shrink-0" aria-hidden="true" />
              <span className="font-body text-label-xs text-gold-600 uppercase-track">
                The man behind the work
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h2
              id="about-snapshot-heading"
              className="font-display font-light text-cream-600 leading-none mb-8"
              style={{ fontSize: "clamp(36px, 4.5vw, 56px)" }}
              {...fadeUp(0.1)}
            >
              Built on faith,<br />
              <span className="italic text-gold-600">moved by purpose.</span>
            </motion.h2>

            {/* Body */}
            <motion.div className="space-y-5 mb-10" {...fadeUp(0.2)}>
              <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed max-w-[500px]">
                Okafor Chinonso Daniel is the founder of SonsHub Media Ltd — a gospel music label
                and media company based in Abuja, Nigeria, and home to international gospel music
                minister Yadah.
              </p>
              <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed max-w-[500px]">
                With close to a decade in the industry, his work spans artist management, web
                development, music executive roles, and publishing — each rooted in a singular
                conviction: that gospel music deserves world-class infrastructure.
              </p>
            </motion.div>

            {/* Pull quote */}
            <motion.blockquote
              className="border-l-2 border-gold-600 pl-6 my-10"
              {...fadeUp(0.3)}
            >
              <p className="font-display italic font-light text-gold-200 leading-snug"
                style={{ fontSize: "clamp(20px, 2.2vw, 26px)" }}>
                &ldquo;I don&apos;t just manage artists — I build the world they need to exist in.&rdquo;
              </p>
            </motion.blockquote>

            {/* Credential chips */}
            <motion.div className="flex flex-wrap gap-3 mb-10" {...fadeUp(0.4)}>
              {[
                "Founder, SonsHub Media Ltd",
                "Artist Manager — Yadah",
                "Gospel Music Executive",
                "Web Developer",
                "Author",
                "Abuja, Nigeria",
              ].map((chip) => (
                <span
                  key={chip}
                  className="font-body text-label-xs text-navy-300 border border-half border-navy-600 px-4 py-2 uppercase-track"
                >
                  {chip}
                </span>
              ))}
            </motion.div>

            <motion.div {...fadeUp(0.5)}>
              <Button variant="outline" size="md" asChild>
                <Link href="/about">Read the full story</Link>
              </Button>
            </motion.div>
          </div>

          {/* RIGHT — Image */}
          <motion.div
            className="relative hidden lg:block bg-navy-900 overflow-hidden"
            style={{ minHeight: "560px" }}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] as const }}
          >
            {hasImage ? (
              <>
                <Image
                  src={imageSrc}
                  alt="Chinonso Daniel"
                  fill
                  className="object-cover object-center"
                  sizes="480px"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to right, #1c2840 0%, transparent 30%), linear-gradient(to top, #1c2840 0%, transparent 25%)",
                  }}
                  aria-hidden="true"
                />
              </>
            ) : (
              <div className="absolute inset-0 flex items-end justify-start p-8">
                <p className="font-body text-label-xs text-navy-600 uppercase-track">
                  About image not set
                </p>
              </div>
            )}
            {/* Decorative corner */}
            <div
              className="absolute bottom-8 right-8 w-12 h-12 border-b border-r border-half border-gold-600 opacity-30"
              aria-hidden="true"
            />
          </motion.div>

        </div>
      </div>
    </section>
  );
}
