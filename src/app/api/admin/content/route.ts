import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireApiSession } from "@/lib/auth";
import {
  getAllSiteContent,
  saveSiteSection,
  type SiteSectionKey,
  type SiteContentMap,
} from "@/lib/siteContent";
import { isSafeAssetUrl, isSafeLinkHref } from "@/lib/urlValidation";

const safeAssetSchema = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine(isSafeAssetUrl, "URL must be a relative path or http(s) URL");

const safeHrefSchema = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine(isSafeLinkHref, "Link must use a safe protocol (https, http, mailto, tel, or relative path)");

const sectionSchemas: Record<SiteSectionKey, z.ZodTypeAny> = {
  approach: z.object({
    eyebrow: z.string().trim().min(1).max(100),
    title: z.string().trim().min(1).max(160),
    subtitle: z.string().trim().min(1).max(600),
    cards: z
      .array(
        z.object({
          title: z.string().trim().min(1).max(120),
          lead: z.string().trim().max(200).optional(),
          description: z.string().trim().min(1).max(600),
        })
      )
      .min(1)
      .max(6),
  }),
  fleet: z.object({
    eyebrow: z.string().trim().min(1).max(100),
    title: z.string().trim().min(1).max(160),
    subtitle: z.string().trim().min(1).max(500),
    studioBgImage: safeAssetSchema,
    categories: z
      .array(
        z.object({
          id: z.enum(["executive-sedan", "luxury-suv", "executive-van"]),
          label: z.string().trim().min(1).max(80),
          vehicles: z
            .array(
              z.object({
                id: z.string().trim().min(1).max(80),
                name: z.string().trim().min(1).max(120),
                description: z.string().trim().min(1).max(600),
                guests: z.coerce.number().int().min(1).max(30),
                luggage: z.coerce.number().int().min(0).max(30),
                passengersLabel: z.string().trim().max(80).optional(),
                luggageLabel: z.string().trim().max(80).optional(),
                isEco: z.boolean().optional(),
                image: safeAssetSchema,
                modalValue: z.string().trim().min(1).max(100),
                features: z
                  .array(
                    z.object({
                      icon: z.enum(["car", "globe", "amenities", "eco"]),
                      text: z.string().trim().min(1).max(200),
                    })
                  )
                  .max(8),
              })
            )
            .min(1)
            .max(6),
        })
      )
      .min(1)
      .max(6),
  }),
  destinations: z.object({
    eyebrow: z.string().trim().min(1).max(100),
    title: z.string().trim().min(1).max(180),
    description: z.string().trim().min(1).max(800),
    buttonText: z.string().trim().min(1).max(80),
    mapBgImage: safeAssetSchema,
    cards: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(80),
          title: z.string().trim().min(1).max(120),
          subtitle: z.string().trim().max(160),
          highlights: z.string().trim().max(300),
          bio: z.string().trim().max(1000),
          regionName: z.string().trim().max(120),
          image: safeAssetSchema,
          gallery: z.array(safeAssetSchema).max(10).optional(),
        })
      )
      .min(1)
      .max(20),
  }),
  footer: z.object({
    bgImage: safeAssetSchema,
    eyebrow: z.string().trim().min(1).max(100),
    headline: z.string().trim().min(1).max(160),
    description: z.string().trim().min(1).max(600),
    ctaLabel: z.string().trim().min(1).max(80),
    phoneDisplay: z.string().trim().min(1).max(40),
    phoneHref: safeHrefSchema,
    email: z.string().trim().email().max(160),
    emailHref: safeHrefSchema,
    locationLabel: z.string().trim().min(1).max(120),
    facebookUrl: safeHrefSchema,
    instagramUrl: safeHrefSchema,
    twitterUrl: safeHrefSchema,
    linkedinUrl: safeHrefSchema,
  }),
  partners: z.object({
    eyebrow: z.string().trim().max(100),
    title: z.string().trim().min(1).max(160),
    items: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(80),
          name: z.string().trim().min(1).max(140),
          logoUrl: z
            .string()
            .trim()
            .max(500)
            .refine((v) => !v || isSafeAssetUrl(v), "Logo URL must be a relative path or http(s) URL")
            .optional(),
          websiteUrl: z
            .string()
            .trim()
            .max(500)
            .refine((v) => !v || isSafeLinkHref(v), "Website URL must use http(s)")
            .optional(),
        })
      )
      .max(16),
  }),
};

const VALID_KEYS: SiteSectionKey[] = [
  "approach",
  "fleet",
  "destinations",
  "footer",
  "partners",
];

const MAX_CONTENT_BYTES = 100 * 1024;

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
    const rawText = await request.text();
    if (rawText.length > MAX_CONTENT_BYTES) {
      return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    }

    const body = JSON.parse(rawText);
    const sectionKey = body?.sectionKey as SiteSectionKey;
    const data = body?.data;

    if (!VALID_KEYS.includes(sectionKey) || !data || typeof data !== "object") {
      return NextResponse.json({ error: "Invalid section key or payload" }, { status: 400 });
    }

    const parsed = sectionSchemas[sectionKey].safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid section content" },
        { status: 400 }
      );
    }

    const saved = await saveSiteSection(
      sectionKey,
      parsed.data as SiteContentMap[typeof sectionKey]
    );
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
