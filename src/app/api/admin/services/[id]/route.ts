import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/auth";
import { isSafeAssetUrl } from "@/lib/urlValidation";

const updateSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  shortTitle: z.string().trim().min(2).max(100).optional(),
  category: z.enum(["transfers", "concierge", "tours", "corporate"]).optional(),
  categoryLabel: z.string().trim().min(2).max(100).optional(),
  badge: z.string().trim().min(1).max(60).optional(),
  iconName: z.string().trim().max(60).optional(),
  imageUrl: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine(isSafeAssetUrl, "Image URL must be a relative path or http(s) URL")
    .optional(),
  subtitle: z.string().trim().min(2).max(400).optional(),
  description: z.string().trim().min(5).max(2000).optional(),
  highlights: z.array(z.string().trim().min(1).max(300)).max(10).optional(),
  vehicleTypes: z.string().trim().max(200).optional(),
  popularRoutes: z.string().trim().max(400).nullable().optional(),
  showOnHome: z.boolean().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update" },
      { status: 400 }
    );
  }

  const { highlights, ...rest } = parsed.data;
  const service = await prisma.service.update({
    where: { id },
    data: {
      ...rest,
      ...(highlights !== undefined ? { highlights: JSON.stringify(highlights) } : {}),
    },
  });

  revalidatePath("/");
  revalidatePath("/services");

  return NextResponse.json({ service });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireApiSession(["ADMIN"]);
  if (!session) {
    return NextResponse.json({ error: "Only Admins can permanently delete services" }, { status: 403 });
  }

  const { id } = await context.params;
  await prisma.service.delete({ where: { id } });

  revalidatePath("/");
  revalidatePath("/services");

  return NextResponse.json({ ok: true });
}
