"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { PostCard } from "@/components/sections/writing/PostCard";
import type { PostWithMeta } from "@/types";

interface LatestWritingProps {
  posts: PostWithMeta[];
}

export function LatestWriting({ posts }: LatestWritingProps) {
  if (posts.length === 0) return null;

  return (
    <section
      className="bg-navy-800 border-t border-half border-navy-600 py-section"
      aria-labelledby="writing-heading"
    >
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
        <div className="flex items-end justify-between mb-16 border-b border-half border-navy-600 pb-8">
          <div>
            <motion.div
              className="flex items-center gap-3 mb-4"
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
              <span className="font-body text-label-xs text-gold-600 uppercase-track">
                Thoughts & writing
              </span>
            </motion.div>
            <motion.h2
              id="writing-heading"
              className="font-display font-light text-cream-600"
              style={{ fontSize: "clamp(32px, 4vw, 48px)" }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
            >
              On the record.
            </motion.h2>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/writing">All writing</Link>
          </Button>
        </div>

        <div className="divide-y divide-navy-600">
          {posts.map((post, i) => (
            <PostCard key={post.id} post={post} index={i} variant="compact" />
          ))}
        </div>
      </div>
    </section>
  );
}
