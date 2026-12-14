import { prisma } from "@/lib/prisma";
import { expeditionsHeader, expeditionsData } from "@/data/mapData";
import { SITE_CONTACT } from "@/config/site";

export interface ApproachCardContent {
  title: string;
  description: string;
}

export interface ApproachContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  cards: ApproachCardContent[];
}

export interface FleetVehicleContent {
  id: string;
  name: string;
  description: string;
  guests: number;
  luggage: number;
  isEco?: boolean;
  image: string;
  modalValue: string;
  features: { icon: "car" | "globe" | "amenities" | "eco"; text: string }[];
}

export interface FleetCategoryContent {
  id: "executive-sedan" | "luxury-suv" | "executive-van";
  label: string;
  vehicles: FleetVehicleContent[];
}

export interface FleetContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  studioBgImage: string;
  categories: FleetCategoryContent[];
}

export interface DestinationCardContent {
  id: string;
  title: string;
  subtitle: string;
  highlights: string;
  bio: string;
  regionName: string;
  image: string;
  gallery: string[];
}

export interface DestinationsContent {
  eyebrow: string;
  title: string;
  description: string;
  buttonText: string;
  mapBgImage: string;
  cards: DestinationCardContent[];
}

export interface DeliveryCardContent {
  id: string;
  title: string;
  description: string;
  tagline: string;
  ctaLabel: string;
  modalService: string;
}

export interface DeliveryContent {
  eyebrow: string;
  title: string;
  items: DeliveryCardContent[];
}

export interface FooterContent {
  bgImage: string;
  eyebrow: string;
  headline: string;
  description: string;
  ctaLabel: string;
  phoneDisplay: string;
  phoneHref: string;
  email: string;
  emailHref: string;
  locationLabel: string;
  facebookUrl: string;
  instagramUrl: string;
  twitterUrl: string;
  linkedinUrl: string;
}

export interface SiteContentMap {
  approach: ApproachContent;
  fleet: FleetContent;
  destinations: DestinationsContent;
  delivery: DeliveryContent;
  footer: FooterContent;
}

export type SiteSectionKey = keyof SiteContentMap;

export const DEFAULT_SITE_CONTENT: SiteContentMap = {
  approach: {
    eyebrow: "The Bond Approach",
    title: "A More Considered Way to Travel.",
    subtitle:
      "Private mobility is about more than getting from one place to another. It is about how the journey feels.",
    cards: [
      {
        title: "Considered from the outset",
        description:
          "Every journey begins with understanding your requirements and preferences.",
      },
      {
        title: "Comfort, without compromise",
        description:
          "A carefully prepared vehicle and a relaxed environment for the journey ahead.",
      },
      {
        title: "Discreet by nature",
        description:
          "Professional, attentive service that respects your time, privacy and space.",
      },
    ],
  },
  fleet: {
    eyebrow: "The Fleet",
    title: "The Fleet, Considered.",
    subtitle:
      "Only recent, high-end models equipped for ultimate acoustic comfort, privacy, and discretion.",
    studioBgImage: "/images/image_1534x705_1.png",
    categories: [
      {
        id: "executive-sedan",
        label: "EXECUTIVE SEDAN",
        vehicles: [
          {
            id: "sedan-s-class",
            name: "Mercedes-Benz S-Class",
            description:
              "Our flagship executive limousine. Whisper-quiet acoustic glass, reclining rear lounge seating, and effortless refinement for airport arrivals and private itineraries.",
            guests: 3,
            luggage: 3,
            image: "/images/First.png",
            modalValue: "Executive Sedan",
            features: [
              { icon: "car", text: "Mercedes-Benz S-Class, BMW 7 Series, or equivalent flagship." },
              { icon: "globe", text: "Senior vetted chauffeur with discreet local expertise." },
              { icon: "amenities", text: "Chilled spring water, onboard Wi-Fi, and multi-device charging." },
            ],
          },
          {
            id: "sedan-e-class",
            name: "Mercedes-Benz E-Class",
            description:
              "Tailored for executive meetings, intercity transfers, and daily private standby — pairing timeless cabin comfort with punctual door-to-door service.",
            guests: 3,
            luggage: 2,
            image: "/images/Business.png",
            modalValue: "Executive Sedan",
            features: [
              { icon: "car", text: "Mercedes-Benz E-Class, Audi A6, BMW 5 Series or similar." },
              { icon: "globe", text: "Vetted executive chauffeur with live flight & route tracking." },
              { icon: "amenities", text: "Complimentary bottled water and onboard Wi-Fi." },
            ],
          },
        ],
      },
      {
        id: "luxury-suv",
        label: "LUXURY SUV",
        vehicles: [
          {
            id: "suv-flagship",
            name: "All-Wheel Drive Flagship",
            description:
              "Elevated comfort and poised all-weather capability for Queenstown, alpine passes, ski transfers, and New Zealand’s private luxury lodges.",
            guests: 4,
            luggage: 4,
            image: "/images/Business_Green.png",
            modalValue: "Luxury SUV",
            features: [
              { icon: "car", text: "Range Rover, Mercedes-Benz GLS / EQS SUV or equivalent." },
              { icon: "globe", text: "Alpine-experienced chauffeur for year-round South Island routes." },
              { icon: "amenities", text: "Generous luggage capacity with chilled refreshments and Wi-Fi." },
            ],
          },
          {
            id: "suv-eco",
            name: "Executive Hybrid SUV",
            description:
              "Quiet, low-emission luxury engineered for unhurried scenic journeys and sustainable executive mobility across cities and regional estates.",
            guests: 4,
            luggage: 3,
            isEco: true,
            image: "/images/Green.png",
            modalValue: "Luxury SUV",
            features: [
              { icon: "car", text: "Low-emission luxury hybrid or electric flagship SUV." },
              { icon: "eco", text: "Whisper-quiet sustainable mobility with zero compromise." },
              { icon: "amenities", text: "Complimentary spring water, climate comfort, and USB-C charging." },
            ],
          },
        ],
      },
      {
        id: "executive-van",
        label: "EXECUTIVE VAN",
        vehicles: [
          {
            id: "van-v-class",
            name: "Mercedes-Benz V-Class",
            description:
              "A private mobile lounge for families, delegations, and golf or ski groups — offering conference-style leather seating and ample luggage space.",
            guests: 6,
            luggage: 6,
            image: "/images/Business_XL.png",
            modalValue: "Executive Van",
            features: [
              { icon: "car", text: "Mercedes-Benz V-Class AMG Line with leather captain seating." },
              { icon: "globe", text: "Dedicated chauffeur for multi-day group & lodge itineraries." },
              { icon: "amenities", text: "Complimentary bottled water, onboard Wi-Fi, and privacy glass." },
            ],
          },
          {
            id: "van-touring",
            name: "Executive Group Van",
            description:
              "Spacious, refined group transport designed for airport transfers, private excursions, and extended luggage requirements across Aotearoa.",
            guests: 6,
            luggage: 5,
            image: "/images/Ride_XL.png",
            modalValue: "Executive Van",
            features: [
              { icon: "car", text: "VW Multivan, Mercedes-Benz Vito Tourer or equivalent." },
              { icon: "globe", text: "Flight-tracked airport arrivals with full luggage assistance." },
              { icon: "amenities", text: "Multi-zone cabin climate, chilled water, and device charging." },
            ],
          },
        ],
      },
    ],
  },
  destinations: {
    eyebrow: "New Zealand, Beautifully Connected",
    title: expeditionsHeader.title,
    description: expeditionsHeader.description,
    buttonText: expeditionsHeader.buttonText,
    mapBgImage: "/mapbg5.jpeg",
    cards: expeditionsData,
  },
  delivery: {
    eyebrow: "Thoughtful Details",
    title: "Beyond the Journey.",
    items: [
      {
        id: "moments-by-bond",
        title: "Moments by Bond",
        description:
          "Flowers, anniversary surprises, birthday gifts, hotel welcome arrangements, and personalised hand-deliveries arranged with quiet care.",
        tagline: "A personal gesture, beautifully delivered.",
        ctaLabel: "Curate a Special Delivery",
        modalService: "Moments by Bond — Bespoke Delivery",
      },
      {
        id: "bond-private-delivery",
        title: "Bond Private Delivery",
        description:
          "Personal collection and white-glove door-to-door delivery for confidential documents, luggage, boutique purchases, and high-value items.",
        tagline: "Collected personally. Delivered with total discretion.",
        ctaLabel: "Arrange Private Delivery",
        modalService: "Bond Private Delivery",
      },
    ],
  },
  footer: {
    bgImage: "/travel8.jpg",
    eyebrow: "PRIVATE RESERVATIONS",
    headline: "Your Chauffeur Awaits.",
    description:
      "Step off the plane into quiet luxury. Lock in your fixed-rate executive transfer or bespoke New Zealand journey in under 60 seconds.",
    ctaLabel: "Reserve Your Chauffeur",
    phoneDisplay: SITE_CONTACT.phoneDisplay,
    phoneHref: SITE_CONTACT.phoneHref,
    email: SITE_CONTACT.email,
    emailHref: SITE_CONTACT.emailHref,
    locationLabel: "Christchurch, New Zealand",
    facebookUrl: "https://www.facebook.com/",
    instagramUrl: "https://www.instagram.com/",
    twitterUrl: "https://twitter.com/",
    linkedinUrl: "https://www.linkedin.com/",
  },
};

let tableEnsured = false;

async function ensureSiteContentTable() {
  if (tableEnsured) return;
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "SiteContent" (
        "sectionKey" TEXT NOT NULL PRIMARY KEY,
        "data" TEXT NOT NULL,
        "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
    tableEnsured = true;
  } catch {
    // Ignore on read-only environments without writable DB
  }
}

export async function getAllSiteContent(): Promise<SiteContentMap> {
  try {
    await ensureSiteContentTable();
    const rows = await prisma.$queryRawUnsafe<Array<{ sectionKey: string; data: string }>>(
      `SELECT "sectionKey", "data" FROM "SiteContent";`
    );
    const merged: SiteContentMap = {
      approach: DEFAULT_SITE_CONTENT.approach,
      fleet: DEFAULT_SITE_CONTENT.fleet,
      destinations: DEFAULT_SITE_CONTENT.destinations,
      delivery: DEFAULT_SITE_CONTENT.delivery,
      footer: DEFAULT_SITE_CONTENT.footer,
    };

    for (const row of rows || []) {
      const key = row.sectionKey as SiteSectionKey;
      if (key in merged && row.data) {
        try {
          const parsed = JSON.parse(row.data);
          merged[key] = { ...merged[key], ...parsed } as never;
        } catch {
          // Ignore invalid JSON row
        }
      }
    }
    return merged;
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

export async function saveSiteSection<K extends SiteSectionKey>(
  sectionKey: K,
  data: SiteContentMap[K]
): Promise<SiteContentMap[K]> {
  await ensureSiteContentTable();
  const payload = JSON.stringify(data);
  await prisma.$executeRawUnsafe(
    `INSERT INTO "SiteContent" ("sectionKey", "data", "updatedAt")
     VALUES (?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT("sectionKey") DO UPDATE SET "data" = excluded."data", "updatedAt" = CURRENT_TIMESTAMP;`,
    sectionKey,
    payload
  );
  return data;
}
