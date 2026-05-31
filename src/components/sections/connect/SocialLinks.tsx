"use client";

import { motion } from "framer-motion";

interface SocialLinksProps {
  socials: Record<string, string>;
}

const socialConfig = [
  {
    key:   "twitterUrl",
    label: "Twitter / X",
    icon:  (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M4 4l16 16M4 20L20 4" />
      </svg>
    ),
  },
  {
    key:   "instagramUrl",
    label: "Instagram",
    icon:  (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
      </svg>
    ),
  },
  {
    key:   "linkedinUrl",
    label: "LinkedIn",
    icon:  (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="3" />
        <path d="M7 10v7M7 7v.5M12 17v-4a2 2 0 014 0v4M12 10v7" />
      </svg>
    ),
  },
  {
    key:   "facebookUrl",
    label: "Facebook",
    icon:  (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
      </svg>
    ),
  },
];

export function SocialLinks({ socials }: SocialLinksProps) {
  const activeSocials = socialConfig.filter(
    (s) => socials[s.key] && socials[s.key].trim() !== ""
  );

  if (activeSocials.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    >
      <p className="font-body text-label-xs text-navy-500 uppercase-track mb-4">
        Also here
      </p>
      <div className="flex flex-wrap gap-3">
        {activeSocials.map((social) => (
          <a
            key={social.key}
            href={socials[social.key]}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-4 py-3 border border-half border-navy-600 text-navy-300 hover:border-gold-600 hover:text-gold-600 transition-colors duration-300 cursor-pointer"
            aria-label={`Visit ${social.label}`}
          >
            {social.icon}
            <span className="font-body text-label-xs uppercase-track">{social.label}</span>
          </a>
        ))}
      </div>
    </motion.div>
  );
}
