import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { requireApiSession } from "@/lib/auth";

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

const ALLOWED_VIDEO_TYPES: Record<string, string> = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
};

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

export async function POST(request: Request) {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const isImage = file.type in ALLOWED_IMAGE_TYPES;
    const isVideo = file.type in ALLOWED_VIDEO_TYPES;

    if (!isImage && !isVideo) {
      return NextResponse.json(
        { error: "Unsupported file type. Allowed: JPG, PNG, WebP, AVIF, MP4, WebM." },
        { status: 400 }
      );
    }

    const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: `File too large. Maximum size is ${isVideo ? "50MB" : "10MB"}.` },
        { status: 400 }
      );
    }

    const ext = isImage ? ALLOWED_IMAGE_TYPES[file.type] : ALLOWED_VIDEO_TYPES[file.type];
    const folder = isVideo ? "videos" : "images";
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;

    const uploadsRoot = path.resolve(process.cwd(), process.env.UPLOADS_DIR || "./data/uploads");
    const targetDir = path.join(uploadsRoot, folder);
    await fs.mkdir(targetDir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(path.join(targetDir, filename), buffer);

    return NextResponse.json({
      url: `/api/uploads/${folder}/${filename}`,
      mediaType: isVideo ? "video" : "image",
      size: file.size,
      name: filename,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "File upload failed" }, { status: 500 });
  }
}
