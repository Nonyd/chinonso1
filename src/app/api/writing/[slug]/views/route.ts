import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const post = await prisma.post.update({
      where: { slug: params.slug, published: true },
      data:  { views: { increment: 1 } },
      select: { views: true },
    });
    return NextResponse.json({ views: post.views });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
