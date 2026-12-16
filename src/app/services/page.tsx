import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getAllSiteContent } from "@/lib/siteContent";
import ServicesClient from "./ServicesClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await prisma.seoConfig
    .findUnique({ where: { pageKey: "services" } })
    .catch(() => null);

  const title = seo?.metaTitle || "Signature Chauffeur Services";
  const description =
    seo?.metaDescription ||
    "Explore Bond Chauffeur's private arrival and departure transfers, executive mobility, hourly chauffeur disposal, intercity journeys, private excursions, lifestyle services, Moments by Bond, and Bond Private Delivery across New Zealand.";
  const ogImage = seo?.ogImageUrl || "/images/services-hero-bg.jpg";

  return {
    title,
    description,
    keywords: seo?.keywords || undefined,
    robots: seo?.noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      title: seo?.ogTitle || `${title} | Bond Chauffeur`,
      description: seo?.ogDescription || description,
      images: [{ url: ogImage, width: 1920, height: 1080, alt: title }],
    },
  };
}

export default async function ServicesPage() {
  const [heroConfig, dbServices, siteContent] = await Promise.all([
    prisma.heroConfig.findUnique({ where: { pageKey: "services" } }).catch(() => null),
    prisma.service
      .findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      })
      .catch(() => []),
    getAllSiteContent(),
  ]);

  const mappedServices = dbServices.map((s) => {
    let items: string[] = [];
    try {
      const parsed = JSON.parse(s.highlights || "[]");
      if (Array.isArray(parsed)) items = parsed.map(String).filter(Boolean);
    } catch {
      items = [];
    }
    return {
      id: s.slug || s.id,
      title: s.title,
      lead: s.subtitle || undefined,
      description: s.description || s.subtitle,
      image: s.imageUrl,
      items,
    };
  });

  return (
    <ServicesClient
      heroConfig={heroConfig}
      services={mappedServices.length > 0 ? mappedServices : undefined}
      deliveryContent={siteContent.delivery}
      footerContent={siteContent.footer}
    />
  );
}
