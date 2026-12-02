import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { SanctuarySection } from "@/components/sections/SanctuarySection";
import { StandardsSection } from "@/components/sections/StandardsSection";
import { FleetSection } from "@/components/fleet/FleetSection";
import { Footer } from "@/components/layout/Footer";
import { ScrollEffects } from "@/components/ScrollEffects";
import MapExpeditions from "@/components/map/MapExpeditions";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [heroConfig, homeServices] = await Promise.all([
    prisma.heroConfig.findUnique({ where: { pageKey: "home" } }).catch(() => null),
    prisma.service
      .findMany({
        where: { isActive: true, showOnHome: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        take: 4,
      })
      .catch(() => []),
  ]);

  const mappedServices = homeServices.map((s) => ({
    category: s.shortTitle || s.categoryLabel,
    title: s.title,
    body: s.subtitle,
    image: s.imageUrl,
    href: "/services",
  }));

  return (
    <main className="min-h-screen flex flex-col bg-[#0F1319] w-full max-w-full overflow-x-clip">
      <ScrollEffects />
      <Navbar />
      <Hero config={heroConfig} />
      <ServicesSection services={mappedServices.length > 0 ? mappedServices : undefined} />
      <SanctuarySection />
      <StandardsSection />
      <FleetSection />
      <MapExpeditions />
      <Footer />
    </main>
  );
}
