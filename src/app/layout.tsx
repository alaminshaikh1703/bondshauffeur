import type { Metadata } from "next";
import "lenis/dist/lenis.css";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import Preloader from "@/components/Preloader";

export const metadata: Metadata = {
  title: "Bond Chauffeur | Global Chauffeur & Bespoke Travel Concierge",
  description:
    "Book luxury chauffeur services, airport transfers, by-the-hour hire, and curated New Zealand private journeys with professional vetted executive chauffeurs.",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0B0E14] text-[#F8FAFC] font-sans antialiased selection:bg-[#0F63BD] selection:text-white">
        <SmoothScroll>
          <Preloader />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
