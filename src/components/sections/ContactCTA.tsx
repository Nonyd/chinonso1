"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";

export function ContactCTA() {
  return (
    <section
      className="bg-navy-700 border-t border-half border-navy-600 py-section"
      aria-labelledby="contact-cta-heading"
    >
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-12 items-center">

          {/* Left */}
          <div>
            <motion.div
              className="flex items-center gap-3 mb-8"
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
              <span className="font-body text-label-xs text-gold-600 uppercase-track">
                Let&apos;s connect
              </span>
            </motion.div>

            <motion.h2
              id="contact-cta-heading"
              className="font-display font-light text-cream-600 leading-tight mb-6"
              style={{ fontSize: "clamp(32px, 4.5vw, 56px)" }}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
            >
              Have something to say?<br />
              <span className="italic text-gold-600">I&apos;m listening.</span>
            </motion.h2>

            <motion.p
              className="font-body font-light text-body-lg text-navy-300 max-w-[480px] leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
            >
              Whether it&apos;s a speaking invitation, a collaboration, a consulting conversation,
              or simply a message — the door is open to the right conversation.
            </motion.p>
          </div>

          {/* Right — CTAs */}
          <motion.div
            className="flex flex-col gap-4 shrink-0"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
          >
            <Button variant="primary" size="lg" asChild>
              <Link href="/connect">Send a message</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/books">Get the books</Link>
            </Button>

            {/* Response note */}
            <p className="font-body text-label-xs text-navy-500 uppercase-track text-center mt-2">
              Typically responds within 48 hours
            </p>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
