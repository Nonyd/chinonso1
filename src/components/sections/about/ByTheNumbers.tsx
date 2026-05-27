"use client";

import { motion, useInView, animate } from "framer-motion";
import { useRef, useEffect } from "react";

const stats = [
  {
    value: 10,
    suffix: "+",
    label: "Years in gospel music",
    sublabel: "The Mindustry",
  },
  {
    value: 100,
    suffix: "M+",
    label: "Artist streams globally",
    sublabel: "Yadah — across platforms",
  },
  {
    value: 2,
    suffix: "",
    label: "Published books",
    sublabel: "Digital, available now",
  },
  {
    value: 1,
    suffix: "",
    label: "Label founded",
    sublabel: "SonsHub Media Ltd",
  },
];

function CountUp({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView || !ref.current) return;
    const el = ref.current;
    const controls = animate(0, value, {
      duration: 1.8,
      ease: "easeOut",
      onUpdate: (v) => {
        el.textContent = Math.round(v) + suffix;
      },
    });
    return () => controls.stop();
  }, [inView, value, suffix]);

  return (
    <span ref={ref} aria-label={`${value}${suffix}`}>
      0{suffix}
    </span>
  );
}

export function ByTheNumbers() {
  return (
    <section
      className="bg-navy-900 py-section border-t border-half border-navy-600"
      aria-labelledby="numbers-heading"
    >
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
        {/* Header */}
        <motion.div
          className="flex items-center gap-3 mb-16"
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
          <h2
            id="numbers-heading"
            className="font-body text-label-xs text-gold-600 uppercase-track"
          >
            By the numbers
          </h2>
        </motion.div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-0.5">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              className="border border-half border-navy-600 p-8 lg:p-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: i * 0.1 }}
            >
              <p
                className="font-display font-light text-gold-600 leading-none mb-4"
                style={{ fontSize: "clamp(48px, 5vw, 72px)" }}
              >
                <CountUp value={stat.value} suffix={stat.suffix} />
              </p>
              <p className="font-body font-light text-body-md text-cream-600 mb-1">
                {stat.label}
              </p>
              <p className="font-body text-label-xs text-navy-500 uppercase-track">
                {stat.sublabel}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
