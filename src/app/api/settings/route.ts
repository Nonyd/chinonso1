import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const settings = await prisma.siteSetting.findMany({
    orderBy: { key: "asc" },
  });

  const safe = settings.map((s) => ({
    ...s,
    value: ["smtpPassword", "paystackSecretKey"].includes(s.key) ? "" : s.value,
  }));

  return NextResponse.json(safe);
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  if (!Array.isArray(body)) {
    return NextResponse.json({ error: "Expected array" }, { status: 400 });
  }

  const results = await Promise.all(
    body.map(async (item: { key: string; value: string }) => {
      if (!item.key) return null;
      if (["smtpPassword", "paystackSecretKey"].includes(item.key) && !item.value) {
        return null;
      }
      return prisma.siteSetting.upsert({
        where: { key: item.key },
        update: { value: item.value },
        create: { key: item.key, value: item.value },
      });
    })
  );

  return NextResponse.json({ updated: results.filter(Boolean).length });
}
