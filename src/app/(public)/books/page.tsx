import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
import { BookCard } from "@/components/sections/books/BookCard";
import { ContactCTA } from "@/components/sections/ContactCTA";
import { BooksHero } from "@/components/sections/books/BooksHero";

export const metadata: Metadata = {
  title:       "Books",
  description: "Books by Chinonso Daniel — practical guides for Nigerian Christian artist managers and gospel creatives.",
  openGraph: {
    title:       "Books — Chinonso Daniel",
    description: "Two books. Both rooted in direct experience. Written for the Nigerian gospel music world.",
  },
};

export default async function BooksPage() {
  const books = await prisma.book.findMany({
    where:   { published: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <>
      <BooksHero />
      <section className="bg-navy-700 py-section border-t border-half border-navy-600">
        <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
          {books.length === 0 ? (
            <div className="py-24 text-center">
              <p className="font-body font-light text-body-lg text-navy-400">
                Books coming soon.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-0.5">
              {books.map((book, i) => (
                <BookCard key={book.id} book={book} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>
      <ContactCTA />
    </>
  );
}
