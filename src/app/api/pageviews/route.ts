import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { path } = await req.json();
    await prisma.pageView.create({
      data: {
        path: path || "/",
        referrer: req.headers.get("referer") || null,
        userAgent: req.headers.get("user-agent") || null,
      },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false });
  }
}
