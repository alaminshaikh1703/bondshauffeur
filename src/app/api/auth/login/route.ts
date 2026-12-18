import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, signSessionToken, type AdminRole } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

const loginSchema = z.object({
  identifier: z.string().trim().min(1, "User ID or email is required").max(160),
  password: z.string().min(1, "Password is required").max(128),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const ipLimit = checkRateLimit(`login:ip:${ip}`, 15, 15 * 60 * 1000);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: "Too many sign-in attempts. Please wait a few minutes and try again." },
        { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSeconds) } }
      );
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials" },
        { status: 400 }
      );
    }

    const { identifier, password } = parsed.data;
    const normalized = identifier.toLowerCase();

    const acctLimit = checkRateLimit(`login:acct:${ip}:${normalized}`, 8, 15 * 60 * 1000);
    if (!acctLimit.allowed) {
      return NextResponse.json(
        { error: "Too many sign-in attempts for this account. Please try again later." },
        { status: 429, headers: { "Retry-After": String(acctLimit.retryAfterSeconds) } }
      );
    }

    const user = await prisma.adminUser.findFirst({
      where: {
        OR: [{ username: normalized }, { email: normalized }],
      },
    });

    if (!user || !user.isActive) {
      return NextResponse.json({ error: "Invalid ID/email or password" }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid ID/email or password" }, { status: 401 });
    }

    await prisma.adminUser.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const role: AdminRole = user.role === "ADMIN" ? "ADMIN" : "MODERATOR";
    const token = await signSessionToken({
      sub: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
      role,
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.name,
        role,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24, // 24 hours
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Authentication failed" }, { status: 500 });
  }
}
