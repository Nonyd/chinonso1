import type { Metadata }     from "next";
import { prisma }            from "@/lib/prisma";
import { PostCard }          from "@/components/sections/writing/PostCard";
import { CategoryFilter }    from "@/components/sections/writing/CategoryFilter";
import { WritingHero }       from "@/components/sections/writing/WritingHero";
import { ContactCTA }        from "@/components/sections/ContactCTA";
import type { PostCategory } from "@prisma/client";

export const metadata: Metadata = {
  title:       "Writing",
  description: "Essays and long-form writing by Chinonso Daniel on gospel music, faith, entrepreneurship, and technology.",
  openGraph: {
    title:       "Writing — Chinonso Daniel",
    description: "Essays on gospel music, faith, entrepreneurship, and technology.",
  },
};

interface Props {
  searchParams: { category?: string };
}

export default async function WritingPage({ searchParams }: Props) {
  const categoryParam = searchParams.category?.toUpperCase() as PostCategory | undefined;

  const validCategories: PostCategory[] = [
    "FAITH", "MUSIC_INDUSTRY", "TECHNOLOGY", "LIFE", "ENTREPRENEURSHIP",
  ];
  const activeCategory = categoryParam && validCategories.includes(categoryParam)
    ? categoryParam
    : undefined;

  const posts = await prisma.post.findMany({
    where: {
      published: true,
      ...(activeCategory ? { category: activeCategory } : {}),
    },
    orderBy: [
      { featured: "desc" },
      { publishedAt: "desc" },
    ],
    select: {
      id: true, title: true, slug: true, excerpt: true,
      coverImage: true, category: true, published: true,
      featured: true, readingTime: true, views: true, publishedAt: true,
    },
  });

  const featuredPost = posts.find((p) => p.featured);
  const regularPosts = posts.filter((p) => !p.featured || activeCategory);

  return (
    <>
      <WritingHero />

      <section
        className="bg-navy-700 py-section border-t border-half border-navy-600"
        aria-labelledby="writing-index-heading"
      >
        <div className="max-w-screen-2xl mx-auto px-10 md:px-16">

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-14 pb-10 border-b border-half border-navy-600">
            <CategoryFilter active={activeCategory ?? "all"} />
            <span className="font-body text-label-xs text-navy-500 uppercase-track shrink-0">
              {posts.length} {posts.length === 1 ? "post" : "posts"}
            </span>
          </div>

          {posts.length === 0 ? (
            <div className="py-24 text-center">
              <p className="font-body font-light text-body-lg text-navy-400">
                No posts in this category yet.
              </p>
            </div>
          ) : (
            <div className="space-y-0">
              {featuredPost && !activeCategory && (
                <div className="grid grid-cols-1 md:grid-cols-2 mb-0.5">
                  <PostCard post={featuredPost} index={0} variant="featured" />
                </div>
              )}

              {regularPosts.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0.5">
                  {regularPosts.map((post, i) => (
                    <PostCard key={post.id} post={post} index={i} />
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </section>

      <ContactCTA />
    </>
  );
}
