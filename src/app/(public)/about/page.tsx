import type { Metadata } from "next";
import { AboutHero } from "@/components/sections/about/AboutHero";
import { AboutStory } from "@/components/sections/about/AboutStory";
import { CareerTimeline } from "@/components/sections/about/CareerTimeline";
import { WhatIDo } from "@/components/sections/about/WhatIDo";
import { ByTheNumbers } from "@/components/sections/about/ByTheNumbers";
import { AboutBooksCTA } from "@/components/sections/about/AboutBooksCTA";
import { ContactCTA } from "@/components/sections/ContactCTA";
import { getSiteSettings } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description:
    "The story of Okafor Chinonso Daniel — gospel music executive, founder of SonsHub Media, artist manager, web developer, and author. Based in Abuja, Nigeria.",
  openGraph: {
    title: "About — Chinonso Daniel",
    description:
      "A decade in the gospel music industry. Founder of SonsHub Media, manager of Yadah, author of two books.",
  },
};

export default async function AboutPage() {
  const settings = await getSiteSettings(["aboutImageSrc"]);
  const aboutImage = settings.aboutImageSrc || "";

  return (
    <>
      <AboutHero imageSrc={aboutImage} />
      <AboutStory />
      <CareerTimeline />
      <WhatIDo />
      <ByTheNumbers />
      <AboutBooksCTA />
      <ContactCTA />
    </>
  );
}
