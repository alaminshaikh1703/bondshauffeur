import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/auth";
import { isSafeAssetUrl } from "@/lib/urlValidation";

const heroSchema = z.object({
  pageKey: z.enum(["home", "services"]),
  mediaType: z.enum(["image", "video"]),
  mediaUrl: z
    .string()
    .trim()
    .min(1, "Media URL is required")
    .max(500)
    .refine(isSafeAssetUrl, "Media URL must be a relative path or http(s) URL"),
  posterUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !v || isSafeAssetUrl(v), "Poster URL must be a relative path or http(s) URL")
    .optional()
    .nullable(),
  headline: z.string().trim().min(2, "Headline is required").max(200),
  subheadline: z.string().trim().min(2, "Subheadline is required").max(500),
  overlayOpacity: z.coerce.number().int().min(0).max(85).default(40),
});

export async function GET() {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const configs = await prisma.heroConfig.findMany();
  return NextResponse.json({ configs });
}

export async function PUT(request: Request) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = heroSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid hero settings" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const config = await prisma.heroConfig.upsert({
    where: { pageKey: d.pageKey },
    update: {
      mediaType: d.mediaType,
      mediaUrl: d.mediaUrl,
      posterUrl: d.posterUrl || null,
      headline: d.headline,
      subheadline: d.subheadline,
      overlayOpacity: d.overlayOpacity,
    },
    create: {
      pageKey: d.pageKey,
      mediaType: d.mediaType,
      mediaUrl: d.mediaUrl,
      posterUrl: d.posterUrl || null,
      headline: d.headline,
      subheadline: d.subheadline,
      overlayOpacity: d.overlayOpacity,
    },
  });

  revalidatePath("/");
  revalidatePath("/services");

  return NextResponse.json({ config });
}
