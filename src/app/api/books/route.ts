import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import slugify from "slugify";

const bookSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  excerpt: z.string().optional(),
  coverImage: z.string().optional(),
  fileUrl: z.string().min(1, "PDF file is required"),
  priceNgn: z.number().positive(),
  priceUsd: z.number().positive(),
  published: z.boolean().default(false),
  featured: z.boolean().default(false),
});

export async function GET() {
  const session = await auth();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const books = await prisma.book.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { orders: true } } },
  });

  return NextResponse.json(books);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = bookSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const {
    title,
    description,
    excerpt,
    coverImage,
    fileUrl,
    priceNgn,
    priceUsd,
    published,
    featured,
  } = parsed.data;

  let slug = slugify(title, { lower: true, strict: true });
  let exists = await prisma.book.findUnique({ where: { slug } });
  let attempt = 0;
  while (exists) {
    attempt++;
    slug = `${slugify(title, { lower: true, strict: true })}-${attempt}`;
    exists = await prisma.book.findUnique({ where: { slug } });
  }

  const book = await prisma.book.create({
    data: {
      title,
      slug,
      description,
      excerpt: excerpt || null,
      coverImage: coverImage || null,
      fileUrl,
      priceNgn,
      priceUsd,
      published,
      featured,
    },
  });

  return NextResponse.json(book, { status: 201 });
}
