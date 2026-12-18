import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/auth";

const createUserSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "User ID must be at least 3 characters")
    .max(64)
    .regex(/^[a-zA-Z0-9._-]+$/, "User ID can only contain letters, numbers, dots, underscores, or hyphens"),
  email: z.string().trim().email("Valid email required").max(160),
  name: z.string().trim().min(2, "Name is required").max(100),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  role: z.enum(["ADMIN", "MODERATOR"]).default("MODERATOR"),
});

export async function GET() {
  const session = await requireApiSession(["ADMIN"]);
  if (!session) return NextResponse.json({ error: "Admin access required" }, { status: 403 });

  const users = await prisma.adminUser.findMany({
    select: {
      id: true,
      username: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ users });
}

export async function POST(request: Request) {
  const session = await requireApiSession(["ADMIN"]);
  if (!session) return NextResponse.json({ error: "Admin access required" }, { status: 403 });

  try {
    const body = await request.json();
    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid user details" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const passwordHash = await bcrypt.hash(d.password, 12);

    const user = await prisma.adminUser.create({
      data: {
        username: d.username.toLowerCase(),
        email: d.email.toLowerCase(),
        name: d.name,
        passwordHash,
        role: d.role,
        isActive: true,
      },
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error && error.message.includes("Unique")
      ? "A user with that ID or email already exists"
      : "Failed to create user";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
