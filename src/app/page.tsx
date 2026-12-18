import nextDynamic from "next/dynamic";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { PartnersSection } from "@/components/sections/PartnersSection";
import { StandardsSection } from "@/components/sections/StandardsSection";
import { ScrollEffects } from "@/components/ScrollEffects";
import { prisma } from "@/lib/prisma";
import { getAllSiteContent } from "@/lib/siteContent";

const FleetSection = nextDynamic(() => import("@/components/fleet/FleetSection"));
const MapExpeditions = nextDynamic(() => import("@/components/map/MapExpeditions"));
const Footer = nextDynamic(() => import("@/components/layout/Footer"));

export const dynamic = "force-dynamic";

export default async function Home() {
  const [heroConfig, homeServices, siteContent] = await Promise.all([
    prisma.heroConfig.findUnique({ where: { pageKey: "home" } }).catch(() => null),
    prisma.service
      .findMany({
        where: { isActive: true, showOnHome: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        take: 4,
      })
      .catch(() => []),
    getAllSiteContent(),
  ]);

  const mappedServices = homeServices.map((s) => {
    let highlights: string[] = [];
    try {
      const parsed = JSON.parse(s.highlights || "[]");
      if (Array.isArray(parsed)) highlights = parsed.map(String).filter(Boolean).slice(0, 4);
    } catch {
      highlights = [];
    }
    return {
      category: s.shortTitle || s.categoryLabel,
      title: s.title,
      lead: s.subtitle || undefined,
      body: s.description || s.subtitle,
      image: s.imageUrl,
      href: "/services",
      highlights,
    };
  });

  return (
    <main className="min-h-screen flex flex-col bg-[#141C1A] w-full max-w-full overflow-x-clip">
      <ScrollEffects />
      <Navbar contact={siteContent.footer} />
      <Hero config={heroConfig} />
      <StandardsSection content={siteContent.approach} />
      <ServicesSection services={mappedServices.length > 0 ? mappedServices : undefined} />
      <PartnersSection content={siteContent.partners} />
      <FleetSection content={siteContent.fleet} />
      <MapExpeditions content={siteContent.destinations} />
      <Footer content={siteContent.footer} />
    </main>
  );
}
