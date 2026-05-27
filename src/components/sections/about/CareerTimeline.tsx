"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";

const milestones = [
  {
    year: "2015",
    title: "The beginning",
    body: "Entered the Nigerian gospel music space. First steps in artist management and music ministry support in Abuja.",
    type: "foundation",
  },
  {
    year: "2017",
    title: "SonsHub Media founded",
    body: "Established SonsHub Media Ltd in Abuja — a gospel music label and media company built to give Nigerian gospel music world-class infrastructure.",
    type: "milestone",
  },
  {
    year: "2018",
    title: "Yadah partnership begins",
    body: "Began formally managing gospel music minister Yadah. Built the artistic and commercial framework that would carry her music globally.",
    type: "milestone",
  },
  {
    year: "2020",
    title: "Digital expansion",
    body: "Launched SonsHub's digital distribution and web development arm. Began building platforms and web properties for the label and its artists.",
    type: "growth",
  },
  {
    year: "2022",
    title: "100 million streams",
    body: "Yadah crosses 100 million streams across global platforms — a landmark for Nigerian gospel music and a validation of the SonsHub model.",
    type: "milestone",
  },
  {
    year: "2023",
    title: "Dear Artist Manager published",
    body: "Released the first book — a practical guide for Nigerian Christian artist managers, drawn from eight years in the room where decisions are made.",
    type: "growth",
  },
  {
    year: "2024",
    title: "The No Funds Pit published",
    body: "Second book released — addressing the starting Christian creative with no resources, bridging faith and the practical realities of creative work.",
    type: "growth",
  },
  {
    year: "Now",
    title: "Building forward",
    body: "Continuing to build SonsHub Media, manage Yadah's global ministry, develop web platforms, write, and invest in the gospel music ecosystem.",
    type: "present",
  },
];

const typeStyles: Record<string, string> = {
  foundation: "border-navy-500",
  milestone: "border-gold-600",
  growth: "border-navy-400",
  present: "border-gold-600",
};

const dotStyles: Record<string, string> = {
  foundation: "bg-navy-500",
  milestone: "bg-gold-600",
  growth: "bg-navy-400",
  present: "bg-gold-600 ring-2 ring-gold-600 ring-offset-2 ring-offset-navy-800",
};

interface TimelineItemProps {
  item: (typeof milestones)[0];
  isLast: boolean;
}

function TimelineItem({ item, isLast }: TimelineItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <div
      ref={ref}
      className="relative grid grid-cols-[80px_1fr] md:grid-cols-[120px_1fr] gap-6 md:gap-10"
    >
      {/* Year column */}
      <div className="flex flex-col items-end pt-1">
        <motion.span
          className={cn(
            "font-display font-light leading-none",
            item.type === "present" || item.type === "milestone"
              ? "text-gold-600"
              : "text-navy-400",
            item.year === "Now" ? "text-[18px]" : "text-[16px] md:text-[18px]"
          )}
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          {item.year}
        </motion.span>
      </div>

      {/* Line + dot */}
      <div className="relative">
        {/* Vertical line */}
        {!isLast && (
          <motion.div
            className="absolute left-[-17px] md:left-[-21px] top-3 bottom-0 w-px bg-navy-600"
            initial={{ scaleY: 0, originY: 0 }}
            animate={inView ? { scaleY: 1 } : { scaleY: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
            style={{ transformOrigin: "top" }}
            aria-hidden="true"
          />
        )}

        {/* Dot */}
        <motion.div
          className={cn(
            "absolute left-[-21px] md:left-[-25px] top-[6px] w-2 h-2 rounded-full",
            dotStyles[item.type]
          )}
          initial={{ scale: 0 }}
          animate={inView ? { scale: 1 } : { scale: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          aria-hidden="true"
        />

        {/* Content */}
        <motion.div
          className={cn(
            "pb-12 border-l border-half pl-8",
            typeStyles[item.type],
            isLast && "pb-0"
          )}
          initial={{ opacity: 0, x: 16 }}
          animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 16 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
        >
          <h3
            className={cn(
              "font-display font-light leading-snug mb-2",
              item.type === "milestone" || item.type === "present"
                ? "text-cream-600"
                : "text-navy-200"
            )}
            style={{ fontSize: "clamp(18px, 1.8vw, 22px)" }}
          >
            {item.title}
          </h3>
          <p className="font-body font-light text-body-md text-navy-400 leading-relaxed max-w-[480px]">
            {item.body}
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export function CareerTimeline() {
  return (
    <section
      className="bg-navy-800 py-section border-t border-half border-navy-600"
      aria-labelledby="timeline-heading"
    >
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
        {/* Header */}
        <div className="mb-16">
          <motion.div
            className="flex items-center gap-3 mb-4"
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
            <span className="font-body text-label-xs text-gold-600 uppercase-track">
              Timeline
            </span>
          </motion.div>
          <motion.h2
            id="timeline-heading"
            className="font-display font-light text-cream-600 leading-none"
            style={{ fontSize: "clamp(32px, 4vw, 48px)" }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          >
            The journey.
          </motion.h2>
        </div>

        {/* Timeline */}
        <div className="max-w-[680px]">
          {milestones.map((item, i) => (
            <TimelineItem
              key={item.year + item.title}
              item={item}
              isLast={i === milestones.length - 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
