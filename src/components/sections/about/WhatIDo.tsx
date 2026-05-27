"use client";

import { motion } from "framer-motion";

const disciplines = [
  {
    number: "01",
    area: "Gospel Music Executive",
    lead: "Building the infrastructure gospel music needs to reach the world.",
    body: "Through SonsHub Media Ltd, the work spans artist development, label operations, digital distribution strategy, royalty management, brand partnerships, and long-term career architecture for gospel artists. This is not talent scouting — it is world-building.",
    tags: [
      "Artist Management",
      "Label Operations",
      "Distribution Strategy",
      "Brand Development",
      "Royalty Management",
    ],
  },
  {
    number: "02",
    area: "Web Development",
    lead: "Full-stack platforms for artists, labels, and creative organisations.",
    body: "Building production-grade web applications using Next.js, TypeScript, and modern infrastructure. Specialising in artist websites, music platforms, ticketing systems, e-commerce, and admin dashboards — systems designed to be owned and operated by the people they serve.",
    tags: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Prisma",
      "PostgreSQL",
      "System Architecture",
    ],
  },
  {
    number: "03",
    area: "Publishing & Consulting",
    lead: "Writing the things the gospel music industry never wrote down.",
    body: "Two published books addressing the practical realities of Nigerian gospel music — for artist managers and for the starting Christian creative. Beyond books, this work includes music industry consulting for artists, managers, and organisations navigating the Mindustry.",
    tags: [
      "Author",
      "Music Industry Consulting",
      "Artist Education",
      "Gospel Mindustry",
    ],
  },
];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] as const, delay },
});

export function WhatIDo() {
  return (
    <section
      className="bg-navy-700 py-section border-t border-half border-navy-600"
      aria-labelledby="what-i-do-heading"
    >
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
        {/* Header */}
        <div className="mb-16 border-b border-half border-navy-600 pb-10">
          <motion.div className="flex items-center gap-3 mb-4" {...fadeUp(0)}>
            <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
            <span className="font-body text-label-xs text-gold-600 uppercase-track">
              Disciplines
            </span>
          </motion.div>
          <motion.h2
            id="what-i-do-heading"
            className="font-display font-light text-cream-600 leading-none"
            style={{ fontSize: "clamp(32px, 4vw, 48px)" }}
            {...fadeUp(0.1)}
          >
            What I do.
          </motion.h2>
        </div>

        {/* Disciplines */}
        <div className="divide-y divide-navy-600">
          {disciplines.map((d, i) => (
            <motion.div
              key={d.number}
              className="grid grid-cols-1 lg:grid-cols-[80px_280px_1fr] gap-6 lg:gap-12 py-12 group"
              {...fadeUp(0.1 + i * 0.12)}
            >
              {/* Number */}
              <div className="hidden lg:flex items-start pt-1">
                <span
                  className="font-display text-[48px] font-light text-navy-600 leading-none group-hover:text-navy-500 transition-colors duration-300"
                  aria-hidden="true"
                >
                  {d.number}
                </span>
              </div>

              {/* Area + lead */}
              <div className="pt-1">
                <h3
                  className="font-display font-light text-gold-600 leading-tight mb-3"
                  style={{ fontSize: "clamp(18px, 1.8vw, 22px)" }}
                >
                  {d.area}
                </h3>
                <p className="font-body font-light text-body-sm text-navy-300 leading-relaxed italic">
                  {d.lead}
                </p>
              </div>

              {/* Body + tags */}
              <div>
                <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed mb-6">
                  {d.body}
                </p>
                <div className="flex flex-wrap gap-2">
                  {d.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-body text-label-xs text-navy-400 border border-half border-navy-600 px-3 py-1.5 uppercase-track"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
