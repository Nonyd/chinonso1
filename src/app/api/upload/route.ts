import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { uploadToCloudinary } from "@/lib/upload";
import type { MediaType } from "@prisma/client";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const ALLOWED_DOC_TYPES   = ["application/pdf"];
const MAX_IMAGE_SIZE       = 5  * 1024 * 1024; // 5 MB
const MAX_DOC_SIZE         = 50 * 1024 * 1024; // 50 MB

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await req.formData();
    const file     = formData.get("file") as File | null;
    const type     = (formData.get("type") as string) || "IMAGE";

    if (!file)
      return NextResponse.json({ error: "No file provided" }, { status: 400 });

    const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
    const isDoc   = ALLOWED_DOC_TYPES.includes(file.type);
    const maxSize = isDoc ? MAX_DOC_SIZE : MAX_IMAGE_SIZE;

    if (!isImage && !isDoc)
      return NextResponse.json(
        { error: "File type not allowed. Accepted: JPG, PNG, WebP, GIF, PDF" },
        { status: 400 }
      );

    if (file.size > maxSize)
      return NextResponse.json(
        { error: `File too large. Max size: ${isDoc ? "50MB" : "5MB"}` },
        { status: 400 }
      );

    const buffer = Buffer.from(await file.arrayBuffer());
    const folder = isDoc ? "chinonso-me/books" : "chinonso-me/images";

    const { url, publicId, bytes } = await uploadToCloudinary(buffer, folder, isDoc);

    const mediaType: MediaType =
      type === "BOOK_FILE" ? "BOOK_FILE" : isDoc ? "DOCUMENT" : "IMAGE";

    const media = await prisma.mediaFile.create({
      data: {
        filename:     publicId,
        originalName: file.name,
        mimeType:     file.type,
        size:         bytes,
        url,
        type:         mediaType,
      },
    });

    return NextResponse.json({
      id:           media.id,
      url,
      publicId,
      originalName: file.name,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
