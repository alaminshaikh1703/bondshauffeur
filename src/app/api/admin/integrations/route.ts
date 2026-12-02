import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/auth";

const integrationsSchema = z.object({
  googleSiteVerification: z.string().trim().max(128).optional().nullable(),
  gtmId: z
    .string()
    .trim()
    .refine((v) => !v || /^GTM-[A-Z0-9]+$/i.test(v), "GTM ID must look like GTM-XXXXXXX")
    .optional()
    .nullable(),
  gtmEnabled: z.boolean().default(false),
  ga4Id: z
    .string()
    .trim()
    .refine((v) => !v || /^G-[A-Z0-9]+$/i.test(v), "GA4 ID must look like G-XXXXXXXXXX")
    .optional()
    .nullable(),
  ga4Enabled: z.boolean().default(false),
  metaPixelId: z
    .string()
    .trim()
    .refine((v) => !v || /^\d{5,25}$/.test(v), "Meta Pixel ID must be numeric")
    .optional()
    .nullable(),
  metaPixelEnabled: z.boolean().default(false),
  facebookDomainVerification: z.string().trim().max(128).optional().nullable(),
  bingVerification: z.string().trim().max(128).optional().nullable(),
  clarityId: z
    .string()
    .trim()
    .refine((v) => !v || /^[a-zA-Z0-9]+$/.test(v), "Clarity ID must be alphanumeric")
    .optional()
    .nullable(),
  clarityEnabled: z.boolean().default(false),
});

export async function GET() {
  const session = await requireApiSession(["ADMIN"]);
  if (!session) return NextResponse.json({ error: "Admin access required" }, { status: 403 });

  const config = await prisma.integrationConfig.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  return NextResponse.json({ config });
}

export async function PUT(request: Request) {
  const session = await requireApiSession(["ADMIN"]);
  if (!session) return NextResponse.json({ error: "Admin access required" }, { status: 403 });

  const body = await request.json();
  const parsed = integrationsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid verification or tracking ID" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const config = await prisma.integrationConfig.upsert({
    where: { id: "default" },
    update: {
      googleSiteVerification: d.googleSiteVerification || null,
      gtmId: d.gtmId || null,
      gtmEnabled: d.gtmEnabled,
      ga4Id: d.ga4Id || null,
      ga4Enabled: d.ga4Enabled,
      metaPixelId: d.metaPixelId || null,
      metaPixelEnabled: d.metaPixelEnabled,
      facebookDomainVerification: d.facebookDomainVerification || null,
      bingVerification: d.bingVerification || null,
      clarityId: d.clarityId || null,
      clarityEnabled: d.clarityEnabled,
    },
    create: {
      id: "default",
      googleSiteVerification: d.googleSiteVerification || null,
      gtmId: d.gtmId || null,
      gtmEnabled: d.gtmEnabled,
      ga4Id: d.ga4Id || null,
      ga4Enabled: d.ga4Enabled,
      metaPixelId: d.metaPixelId || null,
      metaPixelEnabled: d.metaPixelEnabled,
      facebookDomainVerification: d.facebookDomainVerification || null,
      bingVerification: d.bingVerification || null,
      clarityId: d.clarityId || null,
      clarityEnabled: d.clarityEnabled,
    },
  });

  revalidatePath("/", "layout");
  return NextResponse.json({ config });
}
