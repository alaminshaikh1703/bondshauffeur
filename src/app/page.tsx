import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { SanctuarySection } from "@/components/sections/SanctuarySection";
import { StandardsSection } from "@/components/sections/StandardsSection";
import { FleetSection } from "@/components/fleet/FleetSection";
import { Footer } from "@/components/layout/Footer";
import { ScrollEffects } from "@/components/ScrollEffects";
import MapExpeditions from "@/components/map/MapExpeditions";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col bg-[#0F1319] w-full max-w-full overflow-x-clip">
      <ScrollEffects />
      <Navbar />
      <Hero />
      <ServicesSection /> 
      <SanctuarySection />
      <StandardsSection />
      <FleetSection />
      <MapExpeditions />
      <Footer />
    </main>
  );
}
