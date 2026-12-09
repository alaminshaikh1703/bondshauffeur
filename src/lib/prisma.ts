import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  walInitialized?: boolean;
};

function ensureDataDirectory() {
  if (process.env.VERCEL) return;
  try {
    const dbUrl = process.env.DATABASE_URL || "file:../data/bond.db";
    if (dbUrl.startsWith("file:")) {
      const rawPath = dbUrl.replace(/^file:/, "");
      const resolvedPath = path.isAbsolute(rawPath)
        ? rawPath
        : path.resolve(process.cwd(), "prisma", rawPath);
      const dir = path.dirname(resolvedPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    }
  } catch {
    // Ignore on read-only serverless filesystems (e.g., Vercel)
  }
}

ensureDataDirectory();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

// Enable SQLite WAL mode & busy timeout once for safe concurrent VPS reads/writes
const isSqliteFile = (process.env.DATABASE_URL || "file:").startsWith("file:");
if (!globalForPrisma.walInitialized && isSqliteFile && !process.env.VERCEL) {
  globalForPrisma.walInitialized = true;
  prisma
    .$queryRawUnsafe("PRAGMA journal_mode = WAL;")
    .then(() => prisma.$queryRawUnsafe("PRAGMA busy_timeout = 5000;"))
    .catch(() => {
      // Ignore if DB file has not been pushed yet during initial setup
    });
}
