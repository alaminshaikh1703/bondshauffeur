import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "bond_admin_session";
export type AdminRole = "ADMIN" | "MODERATOR";

export interface SessionPayload {
  sub: string;
  username: string;
  email: string;
  name: string;
  role: AdminRole;
}

function getAuthSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (process.env.NODE_ENV === "production") {
    if (!secret || secret.length < 32) {
      throw new Error(
        "CRITICAL SECURITY ERROR: AUTH_SECRET must be configured with at least 32 characters in production."
      );
    }
    return new TextEncoder().encode(secret);
  }
  return new TextEncoder().encode(
    secret || "bond-chauffeur-local-dev-only-secret-change-in-production"
  );
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    username: payload.username,
    email: payload.email,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getAuthSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret(), {
      algorithms: ["HS256"],
    });
    if (!payload.sub || !payload.role || !payload.username) return null;
    return {
      sub: String(payload.sub),
      username: String(payload.username),
      email: String(payload.email || ""),
      name: String(payload.name || ""),
      role: payload.role === "ADMIN" ? "ADMIN" : "MODERATOR",
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireApiSession(allowedRoles?: AdminRole[]): Promise<SessionPayload | null> {
  const session = await getSession();
  if (!session) return null;

  // Verify live account status & role in DB so deactivated/demoted accounts lose access immediately
  try {
    const { prisma } = await import("@/lib/prisma");
    const dbUser = await prisma.adminUser.findUnique({
      where: { id: session.sub },
      select: { id: true, isActive: true, role: true, username: true, email: true, name: true },
    });
    if (!dbUser || !dbUser.isActive) return null;
    const liveRole: AdminRole = dbUser.role === "ADMIN" ? "ADMIN" : "MODERATOR";
    if (allowedRoles && !allowedRoles.includes(liveRole)) return null;
    return {
      sub: dbUser.id,
      username: dbUser.username,
      email: dbUser.email,
      name: dbUser.name,
      role: liveRole,
    };
  } catch {
    return null;
  }
}
