import { prisma } from "@/lib/prisma";
import { expeditionsHeader, expeditionsData } from "@/data/mapData";
import { SITE_CONTACT } from "@/config/site";

export interface ApproachCardContent {
  title: string;
  lead?: string;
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
  passengersLabel?: string;
  luggageLabel?: string;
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
      "Because a journey is about more than getting from one place to another. It's about feeling comfortable, having the details thoughtfully arranged, and knowing you're in good hands along the way.",
    cards: [
      {
        title: "Thoughtful from the Start",
        lead: "Every journey begins with you.",
        description:
          "We take the time to understand your plans, preferences and priorities, so each arrangement reflects what matters to you.",
      },
      {
        title: "Comfort in Every Detail",
        lead: "Space to travel at ease.",
        description:
          "From a well-prepared vehicle to a relaxed environment, we pay attention to the details that make the journey more comfortable.",
      },
      {
        title: "Discreet by Nature",
        lead: "A quiet presence. A thoughtful service.",
        description:
          "Professional, considerate service that respects your time, privacy and personal space, allowing you to travel in your own way.",
      },
    ],
  },
  fleet: {
    eyebrow: "The Fleet",
    title: "The Fleet, Considered.",
    subtitle:
      "Each vehicle is chosen for how it feels inside: quiet, comfortable and private.",
    studioBgImage: "/images/image_1534x705_1.png",
    categories: [
      {
        id: "executive-sedan",
        label: "EXECUTIVE SEDAN",
        vehicles: [
          {
            id: "sedan-1",
            name: "Executive Sedan",
            description:
              "Refined comfort for private arrivals, business travel and personal journeys.",
            guests: 3,
            luggage: 3,
            passengersLabel: "2–3 recommended",
            luggageLabel: "2 large + 1 small",
            image: "/images/First.png",
            modalValue: "Executive Sedan",
            features: [
              { icon: "amenities", text: "Device charging" },
              { icon: "amenities", text: "Complimentary water" },
              { icon: "globe", text: "Wi-Fi, if equipped" },
            ],
          },
          {
            id: "sedan-2",
            name: "Executive Sedan",
            description:
              "Refined comfort for private arrivals, business travel and personal journeys.",
            guests: 3,
            luggage: 3,
            passengersLabel: "2–3 recommended",
            luggageLabel: "2 large + 1 small",
            image: "/images/Business.png",
            modalValue: "Executive Sedan",
            features: [
              { icon: "amenities", text: "Device charging" },
              { icon: "amenities", text: "Complimentary water" },
              { icon: "globe", text: "Wi-Fi, if equipped" },
            ],
          },
        ],
      },
      {
        id: "luxury-suv",
        label: "LUXURY SUV",
        vehicles: [
          {
            id: "suv-1",
            name: "Luxury SUV",
            description:
              "Elevated space and composed comfort for alpine routes, scenic touring and longer journeys.",
            guests: 4,
            luggage: 5,
            passengersLabel: "3–4 recommended",
            luggageLabel: "3 large + 2 small",
            image: "/images/Business_Green.png",
            modalValue: "Luxury SUV",
            features: [
              { icon: "amenities", text: "Device charging" },
              { icon: "amenities", text: "Complimentary water" },
              { icon: "globe", text: "Wi-Fi, if equipped" },
            ],
          },
          {
            id: "suv-2",
            name: "Luxury SUV",
            description:
              "Elevated space and composed comfort for alpine routes, scenic touring and longer journeys.",
            guests: 4,
            luggage: 5,
            passengersLabel: "3–4 recommended",
            luggageLabel: "3 large + 2 small",
            image: "/images/Green.png",
            modalValue: "Luxury SUV",
            features: [
              { icon: "amenities", text: "Device charging" },
              { icon: "amenities", text: "Complimentary water" },
              { icon: "globe", text: "Wi-Fi, if equipped" },
            ],
          },
        ],
      },
      {
        id: "executive-van",
        label: "EXECUTIVE VAN",
        vehicles: [
          {
            id: "van-1",
            name: "Executive Van",
            description:
              "Generous cabin space for families, small groups and private delegations travelling together.",
            guests: 6,
            luggage: 6,
            passengersLabel: "Up to 6",
            luggageLabel: "6 large + 4 small",
            image: "/images/Business_XL.png",
            modalValue: "Executive Van",
            features: [
              { icon: "amenities", text: "Device charging" },
              { icon: "amenities", text: "Complimentary water" },
              { icon: "globe", text: "Wi-Fi, if equipped" },
            ],
          },
          {
            id: "van-2",
            name: "Executive Van",
            description:
              "Generous cabin space for families, small groups and private delegations travelling together.",
            guests: 6,
            luggage: 6,
            passengersLabel: "Up to 6",
            luggageLabel: "6 large + 4 small",
            image: "/images/Ride_XL.png",
            modalValue: "Executive Van",
            features: [
              { icon: "amenities", text: "Device charging" },
              { icon: "amenities", text: "Complimentary water" },
              { icon: "globe", text: "Wi-Fi, if equipped" },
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
