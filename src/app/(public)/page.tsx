import { WelcomeScreen } from "@/components/sections/WelcomeScreen";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSnapshot } from "@/components/sections/AboutSnapshot";
import { BooksPreview } from "@/components/sections/BooksPreview";
import { LatestWriting } from "@/components/sections/LatestWriting";
import { PressFeatures } from "@/components/sections/PressFeatures";
import { ContactCTA } from "@/components/sections/ContactCTA";
import { prisma } from "@/lib/prisma";
import { getPageContent, getContent, getSiteSettings } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [content, books, posts, settings] = await Promise.all([
    getPageContent("home"),
    prisma.book.findMany({
      where: { published: true },
      orderBy: { createdAt: "asc" },
      take: 2,
    }),
    prisma.post.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      take: 3,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        coverImage: true,
        category: true,
        published: true,
        featured: true,
        readingTime: true,
        views: true,
        publishedAt: true,
      },
    }),
    getSiteSettings(["welcomeImageSrc", "heroImageSrc", "aboutImageSrc"]),
  ]);

  const welcomeImage = settings.welcomeImageSrc || "";
  const heroImage = settings.heroImageSrc || "";
  const aboutImage = settings.aboutImageSrc || "";

  const heroHeadline = getContent(content, "hero", "headline", "Faith. Industry. Legacy.");
  const heroSubtext = getContent(
    content,
    "hero",
    "subtext",
    "Founder of SonsHub Media. A decade building the Nigerian gospel music industry — managing artists, writing books, and building platforms that outlast the moment."
  );

  return (
    <>
      <WelcomeScreen imageSrc={welcomeImage} imageAlt="Chinonso Daniel" />
      <HeroSection
        headline={heroHeadline}
        subtext={heroSubtext}
        imageSrc={heroImage}
        imageAlt="Chinonso Daniel — Founder, SonsHub Media"
      />
      <AboutSnapshot imageSrc={aboutImage} />
      <BooksPreview books={books} />
      <LatestWriting posts={posts} />
      <PressFeatures />
      <ContactCTA />
    </>
  );
}
