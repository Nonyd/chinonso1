import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMaxDownloadsFromSettings } from "@/lib/tokens";
import path from "path";
import fs from "fs";

export async function GET(
  _req: NextRequest,
  { params }: { params: { token: string } }
) {
  const { token } = params;

  try {
    const order = await prisma.order.findUnique({
      where:   { downloadToken: token },
      include: { book: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Invalid download link" }, { status: 404 });
    }

    if (order.paymentStatus !== "COMPLETED") {
      return NextResponse.json(
        { error: "Payment not yet confirmed" },
        { status: 403 }
      );
    }

    if (!order.tokenExpiresAt || new Date() > order.tokenExpiresAt) {
      return NextResponse.json(
        { error: "This download link has expired. Please contact support." },
        { status: 410 }
      );
    }

    const maxDownloads = await getMaxDownloadsFromSettings();

    if (order.downloadCount >= maxDownloads) {
      return NextResponse.json(
        {
          error: `Maximum download limit (${maxDownloads}) reached. Please contact support.`,
        },
        { status: 429 }
      );
    }

    const uploadDir    = process.env.UPLOAD_DIR || "/home/chinonso/uploads";
    const rawPath      = order.book.fileUrl;
    const resolvedPath = path.resolve(uploadDir, rawPath);
    const resolvedBase = path.resolve(uploadDir);

    if (!resolvedPath.startsWith(resolvedBase + path.sep) && resolvedPath !== resolvedBase) {
      console.error("Path traversal attempt detected:", rawPath);
      return NextResponse.json({ error: "Invalid file path" }, { status: 400 });
    }

    if (!fs.existsSync(resolvedPath)) {
      console.error("Book file not found at:", resolvedPath);
      return NextResponse.json(
        { error: "File not found. Please contact support." },
        { status: 404 }
      );
    }

    await prisma.order.update({
      where: { id: order.id },
      data:  { downloadCount: { increment: 1 } },
    });

    const fileBuffer = fs.readFileSync(resolvedPath);
    const fileName   = `${order.book.title.replace(/[^a-z0-9]/gi, "-").toLowerCase()}.pdf`;

    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type":           "application/pdf",
        "Content-Disposition":    `attachment; filename="${fileName}"`,
        "Content-Length":         String(fileBuffer.length),
        "Cache-Control":          "no-store, no-cache, must-revalidate",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("Download error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
