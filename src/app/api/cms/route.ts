import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateSchema = z.object({
  page: z.string(),
  section: z.string(),
  key: z.string(),
  value: z.string(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = req.nextUrl;
  const page = searchParams.get("page");

  const content = await prisma.pageContent.findMany({
    where: page ? { page } : undefined,
    orderBy: [{ page: "asc" }, { section: "asc" }],
  });

  return NextResponse.json(content);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  const { page, section, key, value } = parsed.data;

  const record = await prisma.pageContent.upsert({
    where: { page_section_key: { page, section, key } },
    update: { value },
    create: { page, section, key, value },
  });

  return NextResponse.json(record);
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  if (!Array.isArray(body)) {
    return NextResponse.json({ error: "Expected array" }, { status: 400 });
  }

  const results = await Promise.all(
    body.map(async (item: unknown) => {
      const parsed = updateSchema.safeParse(item);
      if (!parsed.success) return null;
      const { page, section, key, value } = parsed.data;
      return prisma.pageContent.upsert({
        where: { page_section_key: { page, section, key } },
        update: { value },
        create: { page, section, key, value },
      });
    })
  );

  return NextResponse.json({ updated: results.filter(Boolean).length });
}
