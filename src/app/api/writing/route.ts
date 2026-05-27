import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import slugify from "slugify";
import { readingTime } from "@/lib/utils";
import type { PostCategory } from "@prisma/client";

const postSchema = z.object({
  title: z.string().min(3),
  excerpt: z.string().optional(),
  content: z.string(),
  category: z.enum([
    "FAITH",
    "MUSIC_INDUSTRY",
    "TECHNOLOGY",
    "LIFE",
    "ENTREPRENEURSHIP",
  ]),
  published: z.boolean().default(false),
  featured: z.boolean().default(false),
  coverImage: z.string().optional(),
  publishedAt: z.string().optional(),
});

export async function GET() {
  const session = await auth();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const posts = await prisma.post.findMany({
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      title: true,
      slug: true,
      category: true,
      published: true,
      featured: true,
      views: true,
      publishedAt: true,
      createdAt: true,
      readingTime: true,
    },
  });

  return NextResponse.json(posts);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const {
    title,
    excerpt,
    content,
    category,
    published,
    featured,
    coverImage,
    publishedAt,
  } = parsed.data;

  let slug = slugify(title, { lower: true, strict: true });
  let exists = await prisma.post.findUnique({ where: { slug } });
  let attempt = 0;
  while (exists) {
    attempt++;
    slug = `${slugify(title, { lower: true, strict: true })}-${attempt}`;
    exists = await prisma.post.findUnique({ where: { slug } });
  }

  const rt = readingTime(content);
  const post = await prisma.post.create({
    data: {
      title,
      slug,
      excerpt: excerpt || null,
      content,
      category: category as PostCategory,
      published,
      featured,
      coverImage: coverImage || null,
      readingTime: rt,
      publishedAt: published
        ? publishedAt
          ? new Date(publishedAt)
          : new Date()
        : null,
    },
  });

  return NextResponse.json(post, { status: 201 });
}
