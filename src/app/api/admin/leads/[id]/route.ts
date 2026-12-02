import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/auth";

const updateSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "CONVERTED", "ARCHIVED"]).optional(),
  internalNotes: z.string().nullable().optional(),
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
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const lead = await prisma.lead.update({
    where: { id },
    data: parsed.data,
  });

  return NextResponse.json({ lead });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireApiSession(["ADMIN"]);
  if (!session) return NextResponse.json({ error: "Admin access required" }, { status: 403 });

  const { id } = await context.params;
  await prisma.lead.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
