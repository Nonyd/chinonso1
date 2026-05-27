"use client";

import { motion } from "framer-motion";

const pressItems = [
  { name: "SonsHub Media",        role: "Founded & leads"            },
  { name: "Yadah",                role: "Artist manager — 100M+ streams" },
  { name: "Gospel Music Mindustry", role: "10+ years"                },
  { name: "Nnamdi Azikiwe University", role: "Building Technology"   },
  { name: "Abuja, Nigeria",       role: "Based"                      },
];

export function PressFeatures() {
  return (
    <section
      className="bg-navy-900 border-t border-half border-navy-600 py-section-xs"
      aria-label="Credentials and affiliations"
    >
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">

        <motion.div
          className="flex items-center gap-3 mb-12"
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

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-0.5">
          {pressItems.map((item, i) => (
            <motion.div
              key={item.name}
              className="border border-half border-navy-600 p-6 hover:border-navy-500 transition-colors duration-300"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: i * 0.08 }}
            >
              <p className="font-display font-light text-cream-600 leading-snug mb-2"
                style={{ fontSize: "16px" }}>
                {item.name}
              </p>
              <p className="font-body text-label-xs text-navy-400 uppercase-track leading-relaxed">
                {item.role}
              </p>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
