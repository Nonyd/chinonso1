"use client";

import Image from "next/image";
import { motion } from "framer-motion";

interface AboutHeroProps {
  imageSrc?: string;
}

export function AboutHero({ imageSrc = "" }: AboutHeroProps) {
  const hasImage = imageSrc.trim() !== "";

  return (
    <section
      className="relative w-full bg-navy-950 overflow-hidden"
      style={{ minHeight: "70vh" }}
      aria-labelledby="about-hero-heading"
    >
      <div className="absolute inset-0">
        {hasImage ? (
          <Image
            src={imageSrc}
            alt=""
            fill
            priority
            className="object-cover object-center opacity-30"
            sizes="100vw"
            aria-hidden="true"
          />
        ) : (
          <div className="absolute inset-0 bg-navy-950" aria-hidden="true" />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, #0d1726 0%, #0d172660 40%, #0d1726 100%)",
          }}
          aria-hidden="true"
        />
      </div>

      {/* Content */}
      <div
        className="relative z-10 max-w-screen-2xl mx-auto px-10 md:px-16 flex flex-col justify-end"
        style={{ minHeight: "70vh", paddingBottom: "80px" }}
      >
        {/* Breadcrumb */}
        <motion.div
          className="flex items-center gap-3 mb-10"
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        >
          <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">
            The story
          </span>
        </motion.div>

        {/* Heading */}
        <motion.h1
          id="about-hero-heading"
          className="font-display font-light text-cream-600 leading-none mb-8"
          style={{ fontSize: "clamp(48px, 7vw, 88px)" }}
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
        >
          A decade in<br />
          <span className="italic text-gold-600">the Mindustry.</span>
        </motion.h1>

        {/* Subtext */}
        <motion.p
          className="font-body font-light text-body-xl text-navy-300 max-w-[560px] leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
        >
          Gospel executive, artist manager, web developer, author. Based in Abuja, Nigeria.
          Building the infrastructure the gospel music world deserves.
        </motion.p>

        {/* Decorative corner — bottom right */}
        <div
          className="absolute bottom-10 right-16 w-16 h-16 border-b border-r border-half border-gold-600 opacity-20"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
