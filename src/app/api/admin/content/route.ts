import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireApiSession } from "@/lib/auth";
import {
  getAllSiteContent,
  saveSiteSection,
  type SiteSectionKey,
} from "@/lib/siteContent";

const VALID_KEYS: SiteSectionKey[] = [
  "approach",
  "fleet",
  "destinations",
  "delivery",
  "footer",
];

export async function GET() {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const content = await getAllSiteContent();
  return NextResponse.json({ content });
}

export async function PUT(request: Request) {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const sectionKey = body?.sectionKey as SiteSectionKey;
    const data = body?.data;

    if (!VALID_KEYS.includes(sectionKey) || !data || typeof data !== "object") {
      return NextResponse.json({ error: "Invalid section key or payload" }, { status: 400 });
    }

    const saved = await saveSiteSection(sectionKey, data);
    revalidatePath("/");
    revalidatePath("/services");

    return NextResponse.json({ sectionKey, data: saved });
  } catch (err) {
    console.error("[Admin Content PUT] Error:", err);
    return NextResponse.json(
      { error: "Failed to save site content" },
      { status: 500 }
    );
  }
}
