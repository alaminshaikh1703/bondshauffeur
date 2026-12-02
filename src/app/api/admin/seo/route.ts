import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/auth";

const seoSchema = z.object({
  pageKey: z.enum(["global", "home", "services"]),
  metaTitle: z.string().trim().min(2, "Meta title is required"),
  metaDescription: z.string().trim().min(5, "Meta description is required"),
  keywords: z.string().trim().optional().nullable(),
  canonicalUrl: z.string().trim().optional().nullable(),
  ogTitle: z.string().trim().optional().nullable(),
  ogDescription: z.string().trim().optional().nullable(),
  ogImageUrl: z.string().trim().optional().nullable(),
  noIndex: z.boolean().default(false),
});

export async function GET() {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const configs = await prisma.seoConfig.findMany();
  return NextResponse.json({ configs });
}

export async function PUT(request: Request) {
  const session = await requireApiSession(["ADMIN"]);
  if (!session) return NextResponse.json({ error: "Admin access required" }, { status: 403 });

  const body = await request.json();
  const parsed = seoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid SEO configuration" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const config = await prisma.seoConfig.upsert({
    where: { pageKey: d.pageKey },
    update: {
      metaTitle: d.metaTitle,
      metaDescription: d.metaDescription,
      keywords: d.keywords || null,
      canonicalUrl: d.canonicalUrl || null,
      ogTitle: d.ogTitle || null,
      ogDescription: d.ogDescription || null,
      ogImageUrl: d.ogImageUrl || null,
      noIndex: d.noIndex,
    },
    create: {
      pageKey: d.pageKey,
      metaTitle: d.metaTitle,
      metaDescription: d.metaDescription,
      keywords: d.keywords || null,
      canonicalUrl: d.canonicalUrl || null,
      ogTitle: d.ogTitle || null,
      ogDescription: d.ogDescription || null,
      ogImageUrl: d.ogImageUrl || null,
      noIndex: d.noIndex,
    },
  });

  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/services");

  return NextResponse.json({ config });
}
