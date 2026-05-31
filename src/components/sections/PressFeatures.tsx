"use client";

import { motion } from "framer-motion";

const credentials = [
  { name: "SonsHub Media Ltd", detail: "Founder & CEO" },
  { name: "Yadah", detail: "Artist Manager" },
  { name: "100M+ Streams", detail: "Managed career" },
  { name: "Gospel Music Industry", detail: "10+ Years" },
  { name: "2 Published Books", detail: "Author" },
  { name: "Nnamdi Azikiwe University", detail: "Technology" },
  { name: "Abuja, Nigeria", detail: "Based" },
];

const doubled = [...credentials, ...credentials];

const Dot = () => (
  <span
    className="inline-block w-1 h-1 rounded-full bg-gold-600 opacity-50 mx-6 shrink-0 self-center"
    aria-hidden="true"
  />
);

export function PressFeatures() {
  return (
    <section
      className="bg-navy-900 border-t border-half border-navy-600 overflow-hidden"
      aria-label="Credentials and affiliations"
    >
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16 pt-12 pb-8">
        <motion.div
          className="flex items-center gap-3"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div className="h-px w-8 bg-navy-500" aria-hidden="true" />
          <span className="font-body text-label-xs text-navy-500 uppercase-track">
            Credentials & affiliations
          </span>
        </motion.div>
      </div>

      {/* Top marquee row — left to right */}
      <div
        className="relative overflow-hidden border-t border-b border-half border-navy-600 py-5 mb-px group"
        aria-hidden="true"
      >
        <div className="flex whitespace-nowrap animate-marquee group-hover:[animation-play-state:paused]">
          {doubled.map((item, i) => (
            <span key={i} className="inline-flex items-center shrink-0">
              <span className="font-display font-light text-cream-600 text-[15px]">
                {item.name}
              </span>
              <span className="font-body text-label-xs text-navy-500 uppercase-track ml-3">
                — {item.detail}
              </span>
              <Dot />
            </span>
          ))}
        </div>
      </div>

      {/* Bottom marquee row — right to left */}
      <div
        className="relative overflow-hidden border-b border-half border-navy-600 py-5 pb-12 group"
        aria-hidden="true"
      >
        <div className="flex whitespace-nowrap animate-marquee-reverse group-hover:[animation-play-state:paused]">
          {[...doubled].reverse().map((item, i) => (
            <span key={i} className="inline-flex items-center shrink-0">
              <span className="font-display font-light text-navy-400 text-[15px]">
                {item.name}
              </span>
              <span className="font-body text-label-xs text-navy-600 uppercase-track ml-3">
                — {item.detail}
              </span>
              <Dot />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
