import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/auth";
import { isSafeAssetUrl } from "@/lib/urlValidation";

const serviceSchema = z.object({
  title: z.string().trim().min(2).max(160),
  shortTitle: z.string().trim().min(2).max(100).optional(),
  category: z.enum(["transfers", "concierge", "tours", "corporate"]).default("transfers"),
  categoryLabel: z.string().trim().min(2).max(100).default("Chauffeur Transfers"),
  badge: z.string().trim().min(1).max(60).default("Signature"),
  iconName: z.string().trim().max(60).default("Plane"),
  imageUrl: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine(isSafeAssetUrl, "Image URL must be a relative path or http(s) URL"),
  subtitle: z.string().trim().min(2).max(400),
  description: z.string().trim().min(5).max(2000),
  highlights: z.array(z.string().trim().min(1).max(300)).max(10).default([]),
  vehicleTypes: z.string().trim().max(200).default("Executive Sedan, Luxury SUV, Executive Van"),
  popularRoutes: z.string().trim().max(400).optional().nullable(),
  showOnHome: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export async function GET() {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const services = await prisma.service.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({
    services: services.map((s) => ({
      ...s,
      highlights: safeParseArray(s.highlights),
    })),
  });
}

export async function POST(request: Request) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = serviceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid service fields" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = slugify(d.title) || `service-${Date.now()}`;
    const existing = await prisma.service.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const service = await prisma.service.create({
      data: {
        slug,
        title: d.title,
        shortTitle: d.shortTitle || d.title,
        category: d.category,
        categoryLabel: d.categoryLabel,
        badge: d.badge,
        iconName: d.iconName,
        imageUrl: d.imageUrl,
        subtitle: d.subtitle,
        description: d.description,
        highlights: JSON.stringify(d.highlights),
        vehicleTypes: d.vehicleTypes,
        popularRoutes: d.popularRoutes || null,
        showOnHome: d.showOnHome,
        isActive: d.isActive,
        sortOrder: d.sortOrder,
      },
    });

    revalidatePath("/");
    revalidatePath("/services");

    return NextResponse.json(
      { service: { ...service, highlights: d.highlights } },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create service error:", error);
    return NextResponse.json({ error: "Failed to create service" }, { status: 500 });
  }
}

function safeParseArray(val: string): string[] {
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
