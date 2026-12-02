import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import ServicesClient from "./ServicesClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await prisma.seoConfig
    .findUnique({ where: { pageKey: "services" } })
    .catch(() => null);

  const title = seo?.metaTitle || "Signature Chauffeur Services";
  const description =
    seo?.metaDescription ||
    "Explore Bond Chauffeur's private airport transfers, intercity rides, lifestyle concierge, luxury dining standby, school transfers, private day tours, and executive event fleets across New Zealand.";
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
  const [heroConfig, dbServices] = await Promise.all([
    prisma.heroConfig.findUnique({ where: { pageKey: "services" } }).catch(() => null),
    prisma.service
      .findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      })
      .catch(() => []),
  ]);

  const parsedServices = dbServices.map((s) => {
    let highlights: string[] = [];
    try {
      const arr = JSON.parse(s.highlights);
      if (Array.isArray(arr)) highlights = arr;
    } catch {
      highlights = [];
    }
    return {
      id: s.slug,
      title: s.title,
      shortTitle: s.shortTitle,
      category: s.category as "transfers" | "concierge" | "tours" | "corporate",
      categoryLabel: s.categoryLabel,
      badge: s.badge,
      iconName: s.iconName,
      image: s.imageUrl,
      subtitle: s.subtitle,
      description: s.description,
      highlights,
      vehicleTypes: s.vehicleTypes,
      popularRoutes: s.popularRoutes || undefined,
    };
  });

  return (
    <ServicesClient
      heroConfig={heroConfig}
      initialServices={parsedServices.length > 0 ? parsedServices : undefined}
    />
  );
}
