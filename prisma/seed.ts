import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

const dataDir = path.resolve(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const prisma = new PrismaClient();

const INITIAL_SERVICES = [
  {
    slug: "airport-transfers",
    title: "Private Airport Transfers",
    shortTitle: "Airport Transfers",
    category: "transfers",
    categoryLabel: "Chauffeur Transfers",
    badge: "Flight Tracked",
    iconName: "Plane",
    imageUrl: "https://images.pexels.com/photos/29299967/pexels-photo-29299967.jpeg?auto=compress&cs=tinysrgb&w=800",
    subtitle: "Begin and end your travels effortlessly across Auckland, Queenstown, Christchurch, and Wellington.",
    description:
      "From the moment you touch down to your final destination, we offer a discreet, punctual, and calming arrival experience. Our chauffeurs monitor live flight arrivals, automatically adjust for delays, and greet you inside the terminal with personalized meet-and-greet service and 60 minutes of complimentary wait time.",
    highlights: JSON.stringify([
      "Real-time flight arrival tracking & automatic delay adjustments",
      "Complimentary 60-minute wait time at all New Zealand airports (AKL, ZQN, CHC, WLG)",
      "Personalized inside-terminal luggage assistance & VIP greeting",
      "Chilled Antipodes New Zealand spring water & high-speed mobile chargers",
    ]),
    vehicleTypes: "Mercedes-Benz S-Class, E-Class, V-Class VIP",
    popularRoutes: "AKL Airport ↔ Park Hyatt Auckland, ZQN Airport ↔ Blanket Bay / Matakauri Lodge",
    showOnHome: true,
    sortOrder: 1,
  },
  {
    slug: "intercity-chauffeur",
    title: "Intercity Chauffeur Service",
    shortTitle: "Intercity Rides",
    category: "transfers",
    categoryLabel: "Chauffeur Transfers",
    badge: "Fixed All-Inclusive",
    iconName: "Navigation",
    imageUrl: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?q=75&w=720&auto=format&fit=crop",
    subtitle: "Travel with ease and luxury between cities. Experience the freedom of the open road.",
    description:
      "Bypass the congestion, security lines, and stress of regional airports. Experience seamless city-to-city travel across New Zealand's North and South Islands in quiet Mercedes luxury.",
    highlights: JSON.stringify([
      "Fixed all-inclusive pricing with zero surge charges or surprise toll fees",
      "Door-to-door direct transit between any two New Zealand centres",
      "Private acoustic cabin environment for confidential calls and rest",
      "Flexible en-route scenic pauses at boutique cafes, cellar doors, or viewpoints",
    ]),
    vehicleTypes: "Mercedes-Benz S-Class 4MATIC, GLS SUV, V-Class",
    popularRoutes: "Auckland ↔ Tauranga / Rotorua / Hamilton, Queenstown ↔ Wanaka / Te Anau",
    showOnHome: true,
    sortOrder: 2,
  },
  {
    slug: "lifestyle-concierge",
    title: "Lifestyle Concierge",
    shortTitle: "Lifestyle Concierge",
    category: "concierge",
    categoryLabel: "Lifestyle & Concierge",
    badge: "Beyond Transport",
    iconName: "Compass",
    imageUrl: "/lifestyle.webp",
    subtitle: "Beyond transport — your trusted personal companion across Aotearoa.",
    description:
      "We assist with private dining reservations at New Zealand's top degustation tables, exclusive cellar door access, helicopter winery transfers, and trusted local recommendations.",
    highlights: JSON.stringify([
      "Priority reservations at signature New Zealand restaurants & private dining rooms",
      "Sommelier-curated vineyard introductions across Waiheke Island and Central Otago",
      "Bespoke lifestyle errands, luggage courier, and VIP procurement services",
      "24/7 dedicated local concierge dispatch team always within reach",
    ]),
    vehicleTypes: "Dedicated Executive Mercedes Fleet + Private Helicopter / Catamaran",
    popularRoutes: "Waiheke Island Cellar Doors, Central Otago Gibbston Valley, Queenstown Lake Wakatipu",
    showOnHome: true,
    sortOrder: 3,
  },
  {
    slug: "luxury-dining-shopping",
    title: "Luxury Dining & Shopping Assistance",
    shortTitle: "Dining & Shopping",
    category: "concierge",
    categoryLabel: "Lifestyle & Concierge",
    badge: "Curbside Standby",
    iconName: "ShoppingBag",
    imageUrl: "https://images.unsplash.com/photo-1563720223185-11003d516935?q=75&w=720&auto=format&fit=crop",
    subtitle: "Effortless luxury with your dedicated chauffeur on standby at premier destinations.",
    description:
      "Enjoy stress-free luxury with a dedicated chauffeur at your beck and call. Whether visiting high-end fashion boutiques or culinary destinations, your vehicle is always curbside.",
    highlights: JSON.stringify([
      "Dedicated by-the-hour vehicle standby (reserve from 2 to 24 hours)",
      "Hands-free boutique shopping with secure climate-controlled trunk storage",
      "Seamless multi-stop navigation through premier shopping & dining districts",
      "Complete discretion and security for high-value purchases",
    ]),
    vehicleTypes: "Mercedes-Benz E-Class, S-Class, EQS Electric",
    popularRoutes: "Commercial Bay & Britomart (Auckland), The Mall (Queenstown), Arts Centre (Christchurch)",
    showOnHome: false,
    sortOrder: 4,
  },
  {
    slug: "elite-school-transfers",
    title: "Elite School & Family Transfers",
    shortTitle: "School & Family",
    category: "corporate",
    categoryLabel: "Family & Executive",
    badge: "Police Vetted",
    iconName: "ShieldCheck",
    imageUrl: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=75&w=720&auto=format&fit=crop",
    subtitle: "Discreet. Reliable. Reassuring. For families who expect the highest standards of safety.",
    description:
      "Designed for executives, diplomats, and high-profile families who require uncompromising reliability and security, backed by police-checked chauffeurs and live trip updates.",
    highlights: JSON.stringify([
      "Strict New Zealand Police background checks & child-safety accredited chauffeurs",
      "Premium ISOFIX European child safety & booster seats available upon request",
      "Direct SMS/WhatsApp confirmation upon pickup and destination arrival",
      "Consistent dedicated chauffeur matching for familiar continuity",
    ]),
    vehicleTypes: "Mercedes-Benz V-Class VIP, GLS SUV, E-Class",
    popularRoutes: "Auckland Grammar, King's College, St Cuthbert's, Diocesan & Private Residences",
    showOnHome: false,
    sortOrder: 5,
  },
  {
    slug: "private-day-tours",
    title: "Private Day Tours & Scenic Expeditions",
    shortTitle: "Private Day Tours",
    category: "tours",
    categoryLabel: "Bespoke Tours",
    badge: "Custom Itinerary",
    iconName: "Mountain",
    imageUrl: "https://images.unsplash.com/photo-1507699622108-4be3abd695ad?q=75&w=720&auto=format&fit=crop",
    subtitle: "Explore the North and South Island in your own way, through a bespoke lens.",
    description:
      "Discover New Zealand's dramatic landscapes without tour groups or rigid schedules. From Milford Sound and Lake Tekapo to Akaroa and Rotorua, every itinerary is tailored around you.",
    highlights: JSON.stringify([
      "100% customisable private day itineraries with expert local chauffeur guides",
      "Seamless coordination with private helicopter operators & chartered catamarans",
      "Gourmet picnic provisions & boutique vineyard cellar door stops",
      "Flexible departure times with door-to-door hotel collection",
    ]),
    vehicleTypes: "Mercedes-Benz GLS 4MATIC, V-Class VIP, S-Class",
    popularRoutes: "Queenstown ↔ Milford Sound, Christchurch ↔ Akaroa / Tekapo, Auckland ↔ Rotorua",
    showOnHome: false,
    sortOrder: 6,
  },
  {
    slug: "executive-events",
    title: "Executive & Event Chauffeur Services",
    shortTitle: "Executive & Events",
    category: "corporate",
    categoryLabel: "Corporate & Events",
    badge: "Dedicated Dispatch",
    iconName: "Briefcase",
    imageUrl: "https://images.unsplash.com/photo-1549880338-65ddcdfd017b?q=75&w=720&auto=format&fit=crop",
    subtitle: "Professional, comfortable transport for business summits, red carpet galas, and VIP events.",
    description:
      "Deliver flawless first impressions for corporate delegations, board meetings, and VIP events. We coordinate single executive transfers through to synchronized Mercedes-Benz fleet convoys.",
    highlights: JSON.stringify([
      "On-site dispatch coordinator and dedicated flight/schedule manager",
      "Uniformed fleet of matching black Mercedes-Benz S-Class, E-Class, and V-Class",
      "Corporate centralized invoicing, consolidated reporting & duty of care compliance",
      "Strict non-disclosure agreements (NDAs) signed by all chauffeurs",
    ]),
    vehicleTypes: "Mercedes-Benz Fleet Convoys (S-Class, E-Class, V-Class)",
    popularRoutes: "Corporate Head Offices, Viaduct Events Centre, Queenstown Summit Venues",
    showOnHome: true,
    sortOrder: 7,
  },
  {
    slug: "wellness-retreats",
    title: "Wellness & Retreat Transfers",
    shortTitle: "Wellness & Retreats",
    category: "concierge",
    categoryLabel: "Lifestyle & Concierge",
    badge: "Cabin Sanctuary",
    iconName: "HeartHandshake",
    imageUrl: "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?q=75&w=720&auto=format&fit=crop",
    subtitle: "Begin your escape the moment you step into the vehicle. Quiet, calming, and restorative.",
    description:
      "Your journey to the sanctuary begins the second the door closes behind you. Soft ambient lighting, whisper-quiet acoustic glass, and smooth driving prepare you for the retreat ahead.",
    highlights: JSON.stringify([
      "Ultra-quiet Mercedes-Benz electric and executive cabins with acoustic glazing",
      "Chilled organic herbal refreshments, eucalyptus towels & mindfulness amenities",
      "Direct transfers to secluded luxury lodges (Blanket Bay, Matakauri, Cape Kidnappers)",
      "Private luggage porterage directly to your lodge suite",
    ]),
    vehicleTypes: "Mercedes-Benz EQS Electric, S-Class, V-Class",
    popularRoutes: "Millbrook Resort (Arrowtown), Aro Hā Retreat (Glenorchy), Polynesian Spa (Rotorua)",
    showOnHome: false,
    sortOrder: 8,
  },
];

async function main() {
  await prisma.$queryRawUnsafe("PRAGMA journal_mode = WAL;");

  // 1. Seed default Admin & Moderator accounts from environment variables
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const modPassword = process.env.SEED_MOD_PASSWORD;

  if (process.env.NODE_ENV === "production" && (!adminPassword || !modPassword)) {
    throw new Error(
      "SEED_ADMIN_PASSWORD and SEED_MOD_PASSWORD must be set in environment variables before seeding in production."
    );
  }

  const adminHash = await bcrypt.hash(adminPassword || "ChangeMe-Admin-Dev-Only!", 12);
  const modHash = await bcrypt.hash(modPassword || "ChangeMe-Mod-Dev-Only!", 12);

  await prisma.adminUser.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      email: "admin@bondchauffeur.co.nz",
      name: "System Administrator",
      passwordHash: adminHash,
      role: "ADMIN",
      isActive: true,
    },
  });

  await prisma.adminUser.upsert({
    where: { username: "moderator" },
    update: {},
    create: {
      username: "moderator",
      email: "moderator@bondchauffeur.co.nz",
      name: "Dispatch Moderator",
      passwordHash: modHash,
      role: "MODERATOR",
      isActive: true,
    },
  });

  // 2. Seed Hero configs
  await prisma.heroConfig.upsert({
    where: { pageKey: "home" },
    update: {},
    create: {
      pageKey: "home",
      mediaType: "image",
      mediaUrl: "/hero-bg.webp",
      headline: "Every journey. Considered.",
      subheadline: "Seamless airport transfers, hourly private standby, and handcrafted New Zealand escapes.",
      overlayOpacity: 40,
    },
  });

  await prisma.heroConfig.upsert({
    where: { pageKey: "services" },
    update: {},
    create: {
      pageKey: "services",
      mediaType: "image",
      mediaUrl: "/images/services-hero-bg.jpg",
      headline: "What we curate, discreetly.",
      subheadline: "Where your time is honoured, your comfort is curated, and every journey across New Zealand is quietly exceptional.",
      overlayOpacity: 35,
    },
  });

  // 3. Seed Services
  for (const svc of INITIAL_SERVICES) {
    await prisma.service.upsert({
      where: { slug: svc.slug },
      update: {},
      create: svc,
    });
  }

  // 4. Seed SEO configs
  await prisma.seoConfig.upsert({
    where: { pageKey: "global" },
    update: {},
    create: {
      pageKey: "global",
      metaTitle: "Bond Chauffeur | Luxury Chauffeur & Bespoke New Zealand Travel",
      metaDescription:
        "Book private luxury chauffeur services, flight-tracked airport transfers, hourly standby hire, and curated New Zealand journeys with vetted executive chauffeurs.",
      keywords: "Bond Chauffeur, New Zealand chauffeur, Queenstown airport transfer, Auckland private driver, luxury transport NZ",
      canonicalUrl: "https://bondchauffeur.co.nz",
      ogTitle: "Bond Chauffeur | Luxury Chauffeur & Bespoke New Zealand Travel",
      ogDescription:
        "Seamless airport transfers, hourly private standby, and handcrafted New Zealand journeys.",
      ogImageUrl: "/hero-bg.webp",
      noIndex: false,
    },
  });

  await prisma.seoConfig.upsert({
    where: { pageKey: "home" },
    update: {},
    create: {
      pageKey: "home",
      metaTitle: "Bond Chauffeur | Luxury Chauffeur & Bespoke New Zealand Travel",
      metaDescription:
        "Book private luxury chauffeur services, flight-tracked airport transfers, hourly standby hire, and curated New Zealand journeys.",
      ogImageUrl: "/hero-bg.webp",
      noIndex: false,
    },
  });

  await prisma.seoConfig.upsert({
    where: { pageKey: "services" },
    update: {},
    create: {
      pageKey: "services",
      metaTitle: "Signature Chauffeur Services",
      metaDescription:
        "Explore Bond Chauffeur's private airport transfers, intercity rides, lifestyle concierge, luxury dining standby, school transfers, private day tours, and executive event fleets across New Zealand.",
      ogImageUrl: "/images/services-hero-bg.jpg",
      noIndex: false,
    },
  });

  // 5. Seed Integrations config
  await prisma.integrationConfig.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      gtmEnabled: false,
      ga4Enabled: false,
      metaPixelEnabled: false,
      clarityEnabled: false,
    },
  });

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
