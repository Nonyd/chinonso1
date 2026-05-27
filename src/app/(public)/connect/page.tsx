import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
import { ContactForm } from "@/components/sections/connect/ContactForm";
import { ConnectHero } from "@/components/sections/connect/ConnectHero";
import { SocialLinks } from "@/components/sections/connect/SocialLinks";

export const metadata: Metadata = {
  title:       "Connect",
  description: "Send a message to Chinonso Daniel — speaking invitations, consulting, press, collaboration, or general enquiries.",
  openGraph: {
    title:       "Connect — Chinonso Daniel",
    description: "Get in touch. Speaking, consulting, press, collaboration, or general enquiries.",
  },
};

async function getSocialLinks() {
  const settings = await prisma.siteSetting.findMany({
    where: {
      key: { in: ["twitterUrl", "instagramUrl", "linkedinUrl", "facebookUrl"] },
    },
  });
  const s: Record<string, string> = {};
  settings.forEach((x) => (s[x.key] = x.value));
  return s;
}

export default async function ConnectPage() {
  const socials = await getSocialLinks();

  return (
    <>
      <ConnectHero />

      <section
        className="bg-navy-700 py-section border-t border-half border-navy-600"
        aria-labelledby="connect-section-heading"
      >
        <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_560px] gap-16">

            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
                <span className="font-body text-label-xs text-gold-600 uppercase-track">
                  Get in touch
                </span>
              </div>

              <h2
                id="connect-section-heading"
                className="font-display font-light text-cream-600 leading-tight mb-6"
                style={{ fontSize: "clamp(28px, 3.5vw, 42px)" }}
              >
                The right conversation<br />
                <span className="italic text-gold-600">finds the right response.</span>
              </h2>

              <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed max-w-[420px] mb-10">
                Whether it&apos;s a speaking invitation, a consulting conversation, a press enquiry,
                or simply a message — I read every one. The form on the right tells me enough
                to give your message the attention it deserves.
              </p>

              <div className="space-y-0 mb-12">
                {[
                  { type: "Speaking",      time: "Reviewed within 72 hours"    },
                  { type: "Consulting",    time: "Response within 48 hours"    },
                  { type: "Press",         time: "Response within 24–48 hours" },
                  { type: "Collaboration", time: "Response within 72 hours"    },
                  { type: "General",       time: "Response when I can"         },
                ].map((item) => (
                  <div
                    key={item.type}
                    className="flex items-center justify-between py-4 border-b border-half border-navy-600 last:border-b-0"
                  >
                    <span className="font-body text-body-sm text-cream-600">{item.type}</span>
                    <span className="font-body text-label-xs text-navy-500 uppercase-track">{item.time}</span>
                  </div>
                ))}
              </div>

              <SocialLinks socials={socials} />
            </div>

            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
