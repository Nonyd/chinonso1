"use client";

import { motion } from "framer-motion";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] as const, delay },
});

export function AboutStory() {
  return (
    <section
      className="bg-navy-700 py-section border-t border-half border-navy-600"
      aria-labelledby="about-story-heading"
    >
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-16 lg:gap-24">
          {/* Left — sticky label */}
          <div className="lg:sticky lg:top-32 lg:self-start">
            <motion.div {...fadeUp(0)}>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px w-6 bg-gold-600" aria-hidden="true" />
                <span className="font-body text-label-xs text-gold-600 uppercase-track">
                  Background
                </span>
              </div>
              <h2
                id="about-story-heading"
                className="font-display font-light text-cream-600 leading-tight"
                style={{ fontSize: "clamp(24px, 2.5vw, 32px)" }}
              >
                The story<br />
                <span className="italic text-gold-600">so far.</span>
              </h2>
              <div className="mt-8 pt-8 border-t border-half border-navy-600">
                <p className="font-body text-label-xs text-navy-500 uppercase-track mb-2">
                  Based
                </p>
                <p className="font-body font-light text-body-sm text-navy-300">
                  Abuja, Nigeria
                </p>
              </div>
              <div className="mt-5">
                <p className="font-body text-label-xs text-navy-500 uppercase-track mb-2">
                  Company
                </p>
                <p className="font-body font-light text-body-sm text-navy-300">
                  SonsHub Media Ltd
                </p>
              </div>
              <div className="mt-5">
                <p className="font-body text-label-xs text-navy-500 uppercase-track mb-2">
                  Education
                </p>
                <p className="font-body font-light text-body-sm text-navy-300">
                  Building Technology
                  <br />
                  Nnamdi Azikiwe University
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right — narrative */}
          <div className="space-y-10">
            <motion.p
              className="font-body font-light text-body-xl text-navy-300 leading-relaxed"
              {...fadeUp(0.1)}
            >
              Okafor Chinonso Daniel didn&apos;t set out to build a music company. He set out to
              serve. What began as a commitment to the gospel — to the message and the ministry
              behind it — gradually revealed that the music carrying that message needed more than
              talent to reach the world. It needed infrastructure.
            </motion.p>

            {/* Pull quote 1 */}
            <motion.blockquote
              className="border-l-2 border-gold-600 pl-8 py-2"
              {...fadeUp(0.15)}
            >
              <p
                className="font-display italic font-light text-gold-200 leading-snug"
                style={{ fontSize: "clamp(22px, 2.5vw, 30px)" }}
              >
                &ldquo;Gospel music in Nigeria has the anointing. What it often lacks is the
                architecture.&rdquo;
              </p>
            </motion.blockquote>

            <motion.p
              className="font-body font-light text-body-xl text-navy-300 leading-relaxed"
              {...fadeUp(0.2)}
            >
              He founded SonsHub Media Ltd in Abuja — a gospel music label and media company built
              to provide exactly that architecture. From artist development to digital distribution,
              from web platforms to brand strategy, SonsHub became the environment in which
              international gospel music minister Yadah found her global footing.
            </motion.p>

            <motion.p
              className="font-body font-light text-body-xl text-navy-300 leading-relaxed"
              {...fadeUp(0.25)}
            >
              As Yadah&apos;s manager and the label&apos;s founder, Chinonso has spent close to a
              decade navigating the intersection of faith, art, and commerce — stewarding an artist
              from local stages in Abuja to over 100 million streams globally, across Spotify,
              YouTube, and Audiomack.
            </motion.p>

            {/* Pull quote 2 */}
            <motion.blockquote
              className="border-l-2 border-gold-600 pl-8 py-2"
              {...fadeUp(0.3)}
            >
              <p
                className="font-display italic font-light text-gold-200 leading-snug"
                style={{ fontSize: "clamp(22px, 2.5vw, 30px)" }}
              >
                &ldquo;I don&apos;t just manage artists. I build the world they need to exist
                in.&rdquo;
              </p>
            </motion.blockquote>

            <motion.p
              className="font-body font-light text-body-xl text-navy-300 leading-relaxed"
              {...fadeUp(0.35)}
            >
              Alongside his executive work, Chinonso is a self-taught web developer — building the
              digital platforms that SonsHub and its artists depend on, from artist websites to
              ticketing systems to full-scale web applications. His background in Building
              Technology from Nnamdi Azikiwe University informs a builder&apos;s instinct: every
              system needs a strong foundation.
            </motion.p>

            <motion.p
              className="font-body font-light text-body-xl text-navy-300 leading-relaxed"
              {...fadeUp(0.4)}
            >
              His two published books — <em className="text-gold-200">Dear Artist Manager</em> and{" "}
              <em className="text-gold-200">
                The Starting Christian Creative & the &quot;No Funds&quot; Pit
              </em>{" "}
              — are the written crystallisation of that decade: direct, practical, and addressed
              specifically to the Nigerian gospel music world he knows from the inside.
            </motion.p>

            <motion.p
              className="font-body font-light text-body-xl text-navy-300 leading-relaxed"
              {...fadeUp(0.45)}
            >
              This website is a personal space — not a company page. It is where he writes, shares
              his books, and engages with the conversations that matter: faith, industry,
              creativity, and the long work of building something that lasts.
            </motion.p>
          </div>
        </div>
      </div>
    </section>
  );
}
