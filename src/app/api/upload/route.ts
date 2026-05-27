import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import path from "path";
import fs from "fs";
import { nanoid } from "nanoid";
import { prisma } from "@/lib/prisma";
import type { MediaType } from "@prisma/client";

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];
const ALLOWED_DOC_TYPES = ["application/pdf"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_DOC_SIZE = 50 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const type = (formData.get("type") as string) || "IMAGE";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
    const isDoc = ALLOWED_DOC_TYPES.includes(file.type);
    const maxSize = isDoc ? MAX_DOC_SIZE : MAX_IMAGE_SIZE;

    if (!isImage && !isDoc) {
      return NextResponse.json(
        {
          error: "File type not allowed. Accepted: JPG, PNG, WebP, GIF, PDF",
        },
        { status: 400 }
      );
    }

    if (file.size > maxSize) {
      return NextResponse.json(
        { error: `File too large. Max size: ${isDoc ? "50MB" : "5MB"}` },
        { status: 400 }
      );
    }

    const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");
    const subDir = isDoc ? "books" : "images";
    const fullDir = path.join(uploadDir, subDir);

    if (!fs.existsSync(fullDir)) {
      fs.mkdirSync(fullDir, { recursive: true });
    }

    const ext = path.extname(file.name) || (isDoc ? ".pdf" : ".jpg");
    const filename = `${nanoid(12)}${ext}`;
    const filepath = path.join(fullDir, filename);

    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(filepath, buffer);

    const relPath = `${subDir}/${filename}`;
    const baseUrl =
      process.env.UPLOAD_BASE_URL || "https://chinonso.me/uploads";
    const publicUrl = `${baseUrl}/${relPath}`;

    const mediaType: MediaType =
      type === "BOOK_FILE"
        ? "BOOK_FILE"
        : isDoc
          ? "DOCUMENT"
          : "IMAGE";

    const media = await prisma.mediaFile.create({
      data: {
        filename,
        originalName: file.name,
        mimeType: file.type,
        size: file.size,
        url: publicUrl,
        type: mediaType,
      },
    });

    return NextResponse.json({
      id: media.id,
      url: publicUrl,
      relPath,
      filename,
      originalName: file.name,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
