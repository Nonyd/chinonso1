"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, type Variants } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface HeroSectionProps {
  headline: string;
  subtext: string;
  imageSrc: string;
  imageAlt?: string;
}

const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.85,
      ease: [0.16, 1, 0.3, 1] as const,
      delay,
    },
  }),
};

const lineVariants: Variants = {
  hidden: { scaleX: 0 },
  visible: {
    scaleX: 1,
    transition: { duration: 1.0, ease: [0.16, 1, 0.3, 1] as const, delay: 0.2 },
  },
};

export function HeroSection({
  headline,
  subtext,
  imageSrc,
  imageAlt = "Chinonso Daniel",
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const hasImage = imageSrc.trim() !== "";

  const headlineLines = headline.split(".").filter(Boolean).map((s) => s.trim());

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-screen bg-navy-700 overflow-hidden"
      aria-label="Hero"
    >
      <div className="h-[72px]" aria-hidden="true" />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] xl:grid-cols-[1fr_480px] min-h-[calc(100vh-72px)]">
        <div className="flex flex-col justify-center px-10 py-16 md:px-16 md:py-20 border-r border-half border-navy-600">
          <motion.div
            className="flex items-center gap-3 mb-10"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariants}
            custom={0}
          >
            <motion.div
              className="h-px bg-gold-600 origin-left"
              style={{ width: "36px" }}
              variants={lineVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            />
            <span className="font-body text-label-sm text-gold-600 uppercase-track">
              Gospel Executive · Author · Founder
            </span>
          </motion.div>

          <h2 className="font-display font-light text-cream-600 mb-8" aria-label={headline}>
            {headlineLines.map((line, i) => (
              <motion.span
                key={i}
                className={cn(
                  "block leading-none",
                  i === headlineLines.length - 1
                    ? "italic text-gold-200 font-light"
                    : "text-cream-600",
                  i === 1 ? "italic text-gold-600" : ""
                )}
                style={{ fontSize: "clamp(52px, 6.5vw, 80px)" }}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUpVariants}
                custom={0.1 + i * 0.12}
              >
                {line}.
              </motion.span>
            ))}
          </h2>

          <motion.p
            className="font-body font-light text-body-lg text-navy-300 max-w-[420px] leading-relaxed mb-12"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariants}
            custom={0.5}
          >
            {subtext}
          </motion.p>

          <motion.div
            className="flex flex-wrap items-center gap-6"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariants}
            custom={0.65}
          >
            <Button variant="primary" size="lg" asChild>
              <a href="/about">My story</a>
            </Button>
            <Button variant="ghost" size="lg" asChild>
              <a href="/books">Browse the books</a>
            </Button>
          </motion.div>

          <motion.div
            className="flex items-center gap-10 mt-16 pt-10 border-t border-half border-navy-600"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariants}
            custom={0.8}
          >
            <div>
              <p className="font-display text-[32px] font-light text-gold-600 leading-none mb-1">10+</p>
              <p className="font-body text-label-xs text-navy-400 uppercase-track">Years in the industry</p>
            </div>
            <div className="w-px h-10 bg-navy-600" aria-hidden="true" />
            <div>
              <p className="font-display text-[32px] font-light text-gold-600 leading-none mb-1">100M+</p>
              <p className="font-body text-label-xs text-navy-400 uppercase-track">Artist streams</p>
            </div>
            <div className="w-px h-10 bg-navy-600" aria-hidden="true" />
            <div>
              <p className="font-display text-[32px] font-light text-gold-600 leading-none mb-1">2</p>
              <p className="font-body text-label-xs text-navy-400 uppercase-track">Published books</p>
            </div>
          </motion.div>
        </div>

        <div
          ref={imageRef}
          className="relative hidden lg:block bg-navy-800 overflow-hidden hero-image"
        >
          {hasImage ? (
            <div className="absolute inset-0">
              <Image
                src={imageSrc}
                alt={imageAlt}
                fill
                className="object-cover object-center"
                sizes="480px"
              />
              <div
                className="absolute inset-0"
                style={{
                  background: "linear-gradient(to right, #1c2840 0%, transparent 35%)",
                }}
                aria-hidden="true"
              />
              <div
                className="absolute inset-0"
                style={{
                  background: "linear-gradient(to top, #1c2840 0%, transparent 30%)",
                }}
                aria-hidden="true"
              />
            </div>
          ) : (
            <div className="absolute inset-0 flex items-end justify-start p-8">
              <p className="font-body text-label-xs text-navy-600 uppercase-track">
                Hero image not set
              </p>
            </div>
          )}

          <div className="absolute bottom-8 right-8 z-10">
            <p className="font-body text-label-xs text-navy-500 uppercase-track">
              Founder, SonsHub Media
            </p>
          </div>

          <div
            className="absolute top-8 right-8 z-10 w-10 h-10 border-t border-r border-half border-gold-600 opacity-40"
            aria-hidden="true"
          />
          <div
            className="absolute bottom-8 left-0 z-10 w-10 h-10 border-b border-l border-half border-gold-600 opacity-40"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}
