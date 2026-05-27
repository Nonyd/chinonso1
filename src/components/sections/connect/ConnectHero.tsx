"use client";

import { motion } from "framer-motion";

export function ConnectHero() {
  return (
    <section className="bg-navy-950 border-b border-half border-navy-600 py-section-sm">
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
        <motion.div
          className="flex items-center gap-3 mb-6"
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">
            Connect
          </span>
        </motion.div>

        <motion.h1
          className="font-display font-light text-cream-600 leading-none mb-6"
          style={{ fontSize: "clamp(44px, 6vw, 72px)" }}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        >
          I&apos;m listening.
        </motion.h1>

        <motion.p
          className="font-body font-light text-body-xl text-navy-300 max-w-[480px] leading-relaxed"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
        >
          Speaking invitations, consulting enquiries, press requests, collaborations,
          or a message that doesn&apos;t fit a category — the door is open.
        </motion.p>
      </div>
    </section>
  );
}
