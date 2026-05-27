import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { readingTime } from "@/lib/utils";
import type { PostCategory, Prisma } from "@prisma/client";

const updateSchema = z.object({
  title: z.string().min(3).optional(),
  excerpt: z.string().optional().nullable(),
  content: z.string().optional(),
  category: z
    .enum([
      "FAITH",
      "MUSIC_INDUSTRY",
      "TECHNOLOGY",
      "LIFE",
      "ENTREPRENEURSHIP",
    ])
    .optional(),
  published: z.boolean().optional(),
  featured: z.boolean().optional(),
  coverImage: z.string().optional().nullable(),
  publishedAt: z.string().optional().nullable(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const session = await auth();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const post = await prisma.post.findUnique({ where: { slug: params.slug } });
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(post);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const session = await auth();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  const {
    content,
    category,
    publishedAt,
    published,
    ...rest
  } = parsed.data;

  const data: Prisma.PostUpdateInput = { ...rest };

  if (content) data.readingTime = readingTime(content);
  if (category) data.category = category as PostCategory;
  if (publishedAt) data.publishedAt = new Date(publishedAt);
  if (published === true && !publishedAt) {
    const existing = await prisma.post.findUnique({
      where: { slug: params.slug },
    });
    if (!existing?.publishedAt) data.publishedAt = new Date();
  }

  const post = await prisma.post.update({
    where: { slug: params.slug },
    data,
  });

  return NextResponse.json(post);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const session = await auth();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.post.delete({ where: { slug: params.slug } });
  return NextResponse.json({ deleted: true });
}
