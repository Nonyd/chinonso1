import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import path from "path";
import fs from "fs";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const file = await prisma.mediaFile.findUnique({ where: { id: params.id } });
  if (!file) return NextResponse.json({ error: "Not found" }, { status: 404 });

  try {
    const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");
    const baseUrl = process.env.UPLOAD_BASE_URL || "https://chinonso.me/uploads";
    const relPath = file.url.replace(baseUrl + "/", "");
    const filePath = path.join(uploadDir, relPath);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (err) {
    console.error("File delete error:", err);
  }

  await prisma.mediaFile.delete({ where: { id: params.id } });
  return NextResponse.json({ deleted: true });
}
