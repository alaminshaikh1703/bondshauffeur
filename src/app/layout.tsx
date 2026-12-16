import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import Preloader from "@/components/Preloader";
import { TrackingScripts } from "@/components/TrackingScripts";
import { prisma } from "@/lib/prisma";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://bondchauffeur.co.nz";

export async function generateMetadata(): Promise<Metadata> {
  const [globalSeo, integrations] = await Promise.all([
    prisma.seoConfig.findUnique({ where: { pageKey: "global" } }).catch(() => null),
    prisma.integrationConfig.findUnique({ where: { id: "default" } }).catch(() => null),
  ]);

  const title =
    globalSeo?.metaTitle ||
    "Bond Chauffeur | Luxury Chauffeur & Bespoke New Zealand Travel";
  const description =
    globalSeo?.metaDescription ||
    "Book private luxury chauffeur services, flight-tracked airport transfers, hourly standby hire, and curated New Zealand journeys with vetted executive chauffeurs.";
  const ogImage = globalSeo?.ogImageUrl || "/hero-bg.webp";

  const verificationOther: Record<string, string> = {};
  if (integrations?.facebookDomainVerification) {
    verificationOther["facebook-domain-verification"] = integrations.facebookDomainVerification;
  }
  if (integrations?.bingVerification) {
    verificationOther["msvalidate.01"] = integrations.bingVerification;
  }

  return {
    metadataBase: new URL(globalSeo?.canonicalUrl || SITE_URL),
    title: {
      default: title,
      template: "%s | Bond Chauffeur",
    },
    description,
    keywords: globalSeo?.keywords || undefined,
    robots: globalSeo?.noIndex ? { index: false, follow: false } : undefined,
    verification: {
      google: integrations?.googleSiteVerification || undefined,
      other: Object.keys(verificationOther).length > 0 ? verificationOther : undefined,
    },
    openGraph: {
      type: "website",
      locale: "en_NZ",
      siteName: "Bond Chauffeur",
      title: globalSeo?.ogTitle || title,
      description: globalSeo?.ogDescription || description,
      images: [{ url: ogImage, width: 1920, height: 1080, alt: "Bond Chauffeur New Zealand" }],
    },
    twitter: {
      card: "summary_large_image",
      title: globalSeo?.ogTitle || title,
      description: globalSeo?.ogDescription || description,
      images: [ogImage],
    },
    icons: {
      icon: "/icon.svg",
      apple: "/icon.svg",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const integrations = await prisma.integrationConfig
    .findUnique({ where: { id: "default" } })
    .catch(() => null);

  return (
    <html lang="en" className={plusJakartaSans.variable} suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#141C1A] text-[#F6F9F8] font-sans antialiased selection:bg-[#1F4D3F] selection:text-[#F6F9F8]"
      >
        <TrackingScripts config={integrations} />
        <SmoothScroll>
          <Preloader />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
