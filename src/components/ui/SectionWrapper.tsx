"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { cn } from "@/lib/utils";

interface SectionWrapperProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  delay?: number;
  once?: boolean;
}

export function SectionWrapper({
  children,
  className,
  id,
  delay = 0,
  once = true,
}: SectionWrapperProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once, margin: "-80px" });

  return (
    <section
      ref={ref}
      id={id}
      className={cn("relative overflow-hidden", className)}
    >
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
        transition={{
          duration: 0.9,
          ease: [0.16, 1, 0.3, 1] as const,
          delay,
        }}
      >
        {children}
      </motion.div>
    </section>
  );
}
