"use client";

import Image        from "next/image";
import Link          from "next/link";
import { motion }    from "framer-motion";
import { formatDate } from "@/lib/utils";
import { formatCategory } from "@/lib/categories";
import type { PostWithMeta } from "@/types";

interface PostCardProps {
  post:    PostWithMeta;
  index:   number;
  variant?: "default" | "featured" | "compact";
}

export function PostCard({ post, index, variant = "default" }: PostCardProps) {
  if (variant === "compact") {
    return (
      <motion.article
        className="group py-8 border-b border-half border-navy-600 last:border-b-0 cursor-pointer"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: index * 0.08 }}
      >
        <Link href={`/writing/${post.slug}`} className="block group/inner">
          <div className="flex items-start justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-2">
                <span className="font-body text-label-xs text-gold-600 uppercase-track">
                  {formatCategory(post.category)}
                </span>
                {post.readingTime && (
                  <span className="font-body text-label-xs text-navy-500 uppercase-track">
                    {post.readingTime} min
                  </span>
                )}
              </div>
              <h3
                className="font-display font-light text-cream-600 leading-snug group-hover:text-gold-200 transition-colors duration-300"
                style={{ fontSize: "clamp(18px, 1.8vw, 22px)" }}
              >
                {post.title}
              </h3>
            </div>
            <span
              className="shrink-0 font-body text-label-xs text-navy-500 uppercase-track pt-1 whitespace-nowrap"
            >
              {post.publishedAt ? formatDate(post.publishedAt, "MMM yyyy") : ""}
            </span>
          </div>
        </Link>
      </motion.article>
    );
  }

  if (variant === "featured") {
    return (
      <motion.article
        className="group relative bg-navy-800 border border-half border-navy-600 hover:border-gold-600 transition-colors duration-500 p-10 col-span-2 cursor-pointer"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
      >
        <span
          className="absolute top-6 right-8 font-display text-[80px] font-light text-navy-700 leading-none select-none pointer-events-none"
          aria-hidden="true"
        >
          {String(index + 1).padStart(2, "0")}
        </span>

        <div className="flex items-center gap-4 mb-6">
          <div className="h-px w-6 bg-gold-600" aria-hidden="true" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">
            {formatCategory(post.category)}
          </span>
          {post.readingTime && (
            <span className="font-body text-label-xs text-navy-500 uppercase-track">
              {post.readingTime} min read
            </span>
          )}
        </div>

        <Link href={`/writing/${post.slug}`}>
          <h2
            className="font-display font-light text-cream-600 leading-tight mb-4 group-hover:text-gold-200 transition-colors duration-300"
            style={{ fontSize: "clamp(24px, 3vw, 36px)" }}
          >
            {post.title}
          </h2>
        </Link>

        {post.excerpt && (
          <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed max-w-[600px] mb-6">
            {post.excerpt}
          </p>
        )}

        <div className="flex items-center justify-between">
          <time
            dateTime={post.publishedAt?.toISOString()}
            className="font-body text-label-xs text-navy-500 uppercase-track"
          >
            {post.publishedAt ? formatDate(post.publishedAt, "MMMM d, yyyy") : ""}
          </time>
          <Link
            href={`/writing/${post.slug}`}
            className="font-body text-label-xs text-gold-600 uppercase-track flex items-center gap-2 hover:gap-3 transition-all duration-300"
          >
            Read
            <span className="h-px w-6 bg-gold-600 inline-block" aria-hidden="true" />
          </Link>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      className="group bg-navy-800 border border-half border-navy-600 hover:border-gold-600 transition-colors duration-500 flex flex-col overflow-hidden cursor-pointer"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: index * 0.1 }}
    >
      {/* Cover image */}
      {post.coverImage && (
        <Link href={`/writing/${post.slug}`} className="block relative h-44 overflow-hidden bg-navy-900 shrink-0">
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          />
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(to top, #1c2840 0%, transparent 50%)" }}
            aria-hidden="true"
          />
        </Link>
      )}

      <div className="p-8 flex flex-col flex-1">
        <div className="flex items-center gap-4 mb-5">
          <span className="font-body text-label-xs text-gold-600 uppercase-track">
            {formatCategory(post.category)}
          </span>
          {post.readingTime && (
            <span className="font-body text-label-xs text-navy-500 uppercase-track">
              {post.readingTime} min read
            </span>
          )}
        </div>

        <Link href={`/writing/${post.slug}`} className="flex-1">
          <h2
            className="font-display font-light text-cream-600 leading-tight mb-3 group-hover:text-gold-200 transition-colors duration-300"
            style={{ fontSize: "clamp(18px, 1.8vw, 24px)" }}
          >
            {post.title}
          </h2>
          {post.excerpt && (
            <p className="font-body font-light text-body-sm text-navy-400 leading-relaxed line-clamp-3">
              {post.excerpt}
            </p>
          )}
        </Link>

        <div className="mt-6 pt-5 border-t border-half border-navy-600 flex items-center justify-between">
          <time
            dateTime={post.publishedAt?.toISOString()}
            className="font-body text-label-xs text-navy-500 uppercase-track"
          >
            {post.publishedAt ? formatDate(post.publishedAt, "MMM d, yyyy") : ""}
          </time>
          <Link
            href={`/writing/${post.slug}`}
            className="font-body text-label-xs text-gold-600 uppercase-track flex items-center gap-2 hover:gap-3 transition-all duration-300"
            aria-label={`Read: ${post.title}`}
          >
            Read
            <span className="h-px w-5 bg-gold-600 inline-block" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
