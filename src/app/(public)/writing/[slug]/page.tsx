import type { Metadata }   from "next";
import { notFound }        from "next/navigation";
import Link                from "next/link";
import { prisma }          from "@/lib/prisma";
import { renderPostContent } from "@/lib/tiptap";
import { formatDate }      from "@/lib/utils";
import { formatCategory }  from "@/lib/categories";
import { ReadingProgress } from "@/components/ui/ReadingProgress";
import { ViewTracker }     from "@/components/sections/writing/ViewTracker";
import { PostCard }        from "@/components/sections/writing/PostCard";
import { ContactCTA }      from "@/components/sections/ContactCTA";

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await prisma.post.findUnique({
    where: { slug: params.slug, published: true },
  });
  if (!post) return { title: "Post not found" };
  return {
    title:       post.title,
    description: post.excerpt || post.title,
    openGraph: {
      title:       post.title,
      description: post.excerpt || post.title,
      type:        "article",
      publishedTime: post.publishedAt?.toISOString(),
      images:      post.coverImage
        ? [{ url: post.coverImage, width: 1200, height: 630 }]
        : undefined,
    },
  };
}

export async function generateStaticParams() {
  try {
    const posts = await prisma.post.findMany({
      where:  { published: true },
      select: { slug: true },
    });
    return posts.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export default async function PostPage({ params }: Props) {
  const post = await prisma.post.findUnique({
    where: { slug: params.slug, published: true },
  });

  if (!post) notFound();

  const relatedPosts = await prisma.post.findMany({
    where: {
      published: true,
      category:  post.category,
      NOT: { id: post.id },
    },
    orderBy: { publishedAt: "desc" },
    take:    3,
    select: {
      id: true, title: true, slug: true, excerpt: true,
      coverImage: true, category: true, published: true,
      featured: true, readingTime: true, views: true, publishedAt: true,
    },
  });

  const htmlContent = renderPostContent(post.content);

  return (
    <>
      <ReadingProgress />
      <ViewTracker slug={post.slug} />

      <header className="bg-navy-950 border-b border-half border-navy-600 py-section-sm">
        <div className="max-w-[800px] mx-auto px-10 md:px-16">

          <nav
            className="flex items-center gap-3 mb-10"
            aria-label="Breadcrumb"
          >
            <Link
              href="/writing"
              className="font-body text-label-xs text-navy-500 uppercase-track hover:text-gold-600 transition-colors duration-200"
            >
              Writing
            </Link>
            <span className="h-px w-4 bg-navy-600 inline-block" aria-hidden="true" />
            <span className="font-body text-label-xs text-gold-600 uppercase-track">
              {formatCategory(post.category)}
            </span>
          </nav>

          <h1
            className="font-display font-light text-cream-600 leading-tight mb-6"
            style={{ fontSize: "clamp(32px, 5vw, 56px)" }}
          >
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="font-body font-light text-body-xl text-navy-300 leading-relaxed mb-8 max-w-[620px]">
              {post.excerpt}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-6 pt-8 border-t border-half border-navy-600">
            <div className="flex items-center gap-3">
              <div className="h-px w-6 bg-gold-600" aria-hidden="true" />
              <span className="font-body text-label-xs text-gold-600 uppercase-track">
                Chinonso Daniel
              </span>
            </div>
            {post.publishedAt && (
              <time
                dateTime={post.publishedAt.toISOString()}
                className="font-body text-label-xs text-navy-500 uppercase-track"
              >
                {formatDate(post.publishedAt, "MMMM d, yyyy")}
              </time>
            )}
            {post.readingTime && (
              <span className="font-body text-label-xs text-navy-500 uppercase-track">
                {post.readingTime} min read
              </span>
            )}
            <span className="font-body text-label-xs text-navy-500 uppercase-track">
              {post.views.toLocaleString()} views
            </span>
          </div>
        </div>
      </header>

      <main className="bg-navy-700 py-section border-t border-half border-navy-600">
        <div className="max-w-[720px] mx-auto px-10 md:px-16">
          <div
            className="post-content"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />

          <div className="mt-16 pt-10 border-t border-half border-navy-600">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-6 bg-gold-600" aria-hidden="true" />
              <span className="font-body text-label-xs text-gold-600 uppercase-track">
                Chinonso Daniel
              </span>
            </div>
            <p className="font-body font-light text-body-md text-navy-400 leading-relaxed max-w-[480px]">
              Founder of SonsHub Media. Gospel music executive, artist manager, web developer,
              and author. Based in Abuja, Nigeria.
            </p>
            <div className="flex items-center gap-4 mt-6">
              <Link
                href="/about"
                className="font-body text-label-xs text-navy-400 uppercase-track hover:text-gold-600 transition-colors duration-200 flex items-center gap-2"
              >
                About the author
                <span className="h-px w-4 bg-current inline-block" aria-hidden="true" />
              </Link>
              <Link
                href="/books"
                className="font-body text-label-xs text-navy-400 uppercase-track hover:text-gold-600 transition-colors duration-200 flex items-center gap-2"
              >
                Get the books
                <span className="h-px w-4 bg-current inline-block" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      {relatedPosts.length > 0 && (
        <section
          className="bg-navy-800 py-section border-t border-half border-navy-600"
          aria-labelledby="related-heading"
        >
          <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
            <div className="flex items-center gap-3 mb-12">
              <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
              <h2
                id="related-heading"
                className="font-body text-label-xs text-gold-600 uppercase-track"
              >
                More from {formatCategory(post.category)}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0.5">
              {relatedPosts.map((related, i) => (
                <PostCard key={related.id} post={related} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      <ContactCTA />
    </>
  );
}
