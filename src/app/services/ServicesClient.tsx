"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion, useScroll, useTransform, useSpring } from "framer-motion";
import {
  ArrowRight,
  X,
  Send,
  CheckCircle2,
} from "lucide-react";
import { useLenis } from "lenis/react";
import { Navbar } from "@/components/Navbar";
import { ServiceSticker } from "@/components/ui/ServiceSticker";
import type { FooterContent } from "@/lib/siteContent";

const Footer = dynamic(() => import("@/components/layout/Footer"));
const BookRideModal = dynamic(
  () => import("@/components/ui/BookRideModal").then((m) => m.BookRideModal),
  { ssr: false }
);

interface CoreService {
  id: string;
  title: string;
  lead?: string;
  description: string;
  image: string;
  items: string[];
}

interface ServicesHeroConfig {
  mediaType?: string;
  mediaUrl?: string;
  posterUrl?: string | null;
  headline?: string;
  subheadline?: string;
}

const CORE_SERVICES: CoreService[] = [
  {
    id: "private-arrival-departure",
    title: "Private Arrival & Departure",
    lead: "Arrive without the rush.",
    description:
      "Your chauffeur follows your flight, meets you on arrival and takes you directly to your destination, with nothing left to organise.",
    image:
      "https://images.pexels.com/photos/29299967/pexels-photo-29299967.jpeg?auto=compress&cs=tinysrgb&w=1080",
    items: [
      "Airport collections and departures, hotel transfers and residence pickups. Flight monitoring and meet-and-greet available on request.",
    ],
  },
  {
    id: "chauffeur-at-your-disposal",
    title: "Chauffeur at Your Disposal",
    lead: "One chauffeur. Your whole day.",
    description:
      "A dedicated chauffeur and vehicle stay with you from the first appointment to the last, waiting, adjusting and ready when plans change.",
    image:
      "https://images.unsplash.com/photo-1563720223185-11003d516935?q=80&w=1080&auto=format&fit=crop",
    items: [
      "Available by the hour, half-day or full day for meetings, shopping, errands and changing plans.",
    ],
  },
  {
    id: "intercity-private-journeys",
    title: "Intercity & Private Journeys",
    lead: "The long way, in comfort.",
    description:
      "Cross the South Island without timetables or transfers, and stop where the view deserves it.",
    image: "/lifestyle.webp",
    items: [
      "Point-to-point and multi-stop routes between Christchurch, Aoraki / Mount Cook, Tekapo, Queenstown and beyond.",
    ],
  },
  {
    id: "private-concierge-journey-planning",
    title: "Private Concierge & Journey Planning",
    lead: "Leave the arrangements to us.",
    description:
      "We look after the wider trip, so your time goes to enjoying it.",
    image:
      "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?q=80&w=1080&auto=format&fit=crop",
    items: [
      "Itinerary planning, accommodation enquiries and selected experiences, coordinated with trusted local partners.",
      "Enquire with our concierge team.",
    ],
  },
  {
    id: "executive-corporate-mobility",
    title: "Executive & Corporate Mobility",
    lead: "Composed. Punctual. Discreet.",
    description:
      "Chauffeured ground transport for executives, visiting guests and corporate events, managed with close attention to your schedule.",
    image: "/sedan.webp",
    items: [
      "Executive chauffeur services, delegation transport, roadshows, multi-vehicle coordination and corporate accounts, by arrangement.",
    ],
  },
  {
    id: "private-scenic-excursions",
    title: "Private Scenic Excursions",
    lead: "Discover more, at your own pace.",
    description:
      "Spend a day seeing the South Island through a personal lens, with no tour groups and no fixed stops, then return where you began.",
    image:
      "https://images.unsplash.com/photo-1507699622108-4be3abd695ad?q=80&w=1080&auto=format&fit=crop",
    items: [
      "Day excursions from Christchurch to Tekapo, Akaroa, Aoraki / Mount Cook and beyond, shaped around your interests.",
    ],
  },
  {
    id: "occasions-wellness-travel",
    title: "Occasions & Wellness Travel",
    lead: "For the occasions worth celebrating.",
    description:
      "Reach life's milestones with ease, or begin a retreat the moment you leave home.",
    image:
      "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?q=80&w=1080&auto=format&fit=crop",
    items: [
      "Weddings, anniversaries, celebration dinners, private events, and spa and wellness retreat transfers.",
    ],
  },
  {
    id: "moments-by-bond",
    title: "Moments by Bond",
    lead: "Thoughtful gestures, beautifully arranged.",
    description:
      "When you can't be there, we deliver the gesture for you, with thought and a personal touch.",
    image:
      "https://images.unsplash.com/photo-1549880338-65ddcdfd017b?q=80&w=1080&auto=format&fit=crop",
    items: [
      "Flowers, gifts, birthday and anniversary surprises, and welcome arrangements.",
    ],
  },
];

export default function ServicesClient({
  heroConfig: _heroConfig,
  services,
  footerContent,
}: {
  heroConfig?: ServicesHeroConfig | null;
  services?: CoreService[];
  footerContent?: FooterContent;
}) {
  void _heroConfig;
  const rawServices = services && services.length > 0 ? services : CORE_SERVICES;
  const isMomentsItem = (s: CoreService) =>
    s.id === "moments-by-bond" || s.title.toLowerCase().includes("moments by bond");
  const serviceList = rawServices.filter((s) => !isMomentsItem(s));
  const momentsService = rawServices.find(isMomentsItem);

  const deliveryEyebrow = "Thoughtful Details";
  const deliveryTitle = "Beyond the Journey.";
  const momentsTitle = momentsService?.title || "Moments by Bond";
  const momentsLead =
    momentsService?.lead || "Thoughtful gestures, beautifully arranged.";
  const momentsDescription =
    momentsService?.description ||
    "When you can't be there, we deliver the gesture for you, with thought and a personal touch.";
  const momentsDetails =
    (momentsService?.items && momentsService.items.length > 0
      ? momentsService.items.join(" ")
      : "Flowers, gifts, birthday and anniversary surprises, and welcome arrangements.");
  const MOMENTS_IMAGES = [
    {
      src: "/pic%20123/Moments%20by%20bond%20(1).jpg%20(1).jpeg",
      alt: "Moments by Bond — Curated floral and gift arrangement",
      caption: "01 · FLORAL & WELCOME",
    },
    {
      src: "/pic%20123/Moments%20by%20bond%20(2).jpg%20(1).jpeg",
      alt: "Moments by Bond — Personalised luxury gifting",
      caption: "02 · BESPOKE GESTURES",
    },
    {
      src: "/pic%20123/Moments%20by%20bond%20(3).jpg%20(1).jpeg",
      alt: "Moments by Bond — White-glove personal delivery",
      caption: "03 · DELIVERED WITH CARE",
    },
  ];
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState<string | undefined>(undefined);
  const [askDrawerOpen, setAskDrawerOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  // Scroll-scrubbed entrance for Moments by Bond 3-image gallery (from far left, far right, and bottom)
  const momentsSectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress: momentsScroll } = useScroll({
    target: momentsSectionRef,
    offset: ["start end", "center center"],
  });
  const smoothMoments = useSpring(momentsScroll, {
    stiffness: 85,
    damping: 26,
    mass: 0.45,
  });
  const leftCardX = useTransform(smoothMoments, [0, 1], [-320, 0]);
  const rightCardX = useTransform(smoothMoments, [0, 1], [320, 0]);
  const sideCardOpacity = useTransform(smoothMoments, [0, 0.35, 1], [0, 0.75, 1]);

  const { scrollYProgress: bottomCardScroll } = useScroll({
    target: momentsSectionRef,
    offset: ["start 85%", "end 88%"],
  });
  const smoothBottom = useSpring(bottomCardScroll, {
    stiffness: 85,
    damping: 26,
    mass: 0.45,
  });
  const bottomCardY = useTransform(smoothBottom, [0, 1], [240, 0]);
  const bottomCardOpacity = useTransform(smoothBottom, [0, 0.35, 1], [0, 0.8, 1]);

  const easeEditorial = [0.22, 1, 0.36, 1] as const;

  const handleOpenBooking = (serviceTitle?: string) => {
    setPreselectedService(serviceTitle || "Private Arrival & Departure");
    setBookModalOpen(true);
  };

  return (
    <main className="min-h-screen flex flex-col bg-[#E4EEEC] text-[#16211E] w-full max-w-full overflow-x-clip">
      <Navbar contact={footerContent} />

      {/* Solid Dark Forest Header Backdrop for Fixed Navbar */}
      <div className="w-full h-20 sm:h-24 bg-[#141C1A] shrink-0" aria-hidden="true" />

      {/* 1. Eight Core Services — Alternating 2-Column Editorial Layout (matching Homepage) */}
      <section
        aria-label="Core chauffeur services"
        className="w-full py-16 sm:py-22 lg:py-26 px-6 sm:px-10 lg:px-12 bg-[#E4EEEC] text-[#16211E] border-b border-[#1F4D3F]/10"
      >
        <div className="max-w-7xl mx-auto">
          {/* Masked Line-by-Line Editorial Page Header */}
          <div className="text-center mx-auto max-w-3xl mb-7 sm:mb-9">
            <motion.span
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.6, ease: easeEditorial }}
              className="block text-[11px] font-semibold uppercase tracking-[0.28em] text-[#1F4D3F] mb-3.5"
            >
              Our Services
            </motion.span>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[56px] font-medium text-[#1F4D3F] tracking-[-0.015em] leading-[1.08]">
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={prefersReducedMotion ? { y: 0 } : { y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.78, delay: prefersReducedMotion ? 0 : 0.06, ease: easeEditorial }}
                  className="block"
                >
                  Private Mobility,
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={prefersReducedMotion ? { y: 0 } : { y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.78, delay: prefersReducedMotion ? 0 : 0.16, ease: easeEditorial }}
                  className="block"
                >
                  Thoughtfully Arranged.
                </motion.span>
              </span>
            </h1>
          </div>

          {/* Clean Editorial Statement — Aligned Full-Width with Services Grid */}
          <div className="w-full mb-10 sm:mb-14">
            <motion.div
              initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.9, delay: prefersReducedMotion ? 0 : 0.18, ease: easeEditorial }}
              className="h-px w-full bg-[#1F4D3F]/18 origin-left"
              aria-hidden="true"
            />

            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.75, delay: prefersReducedMotion ? 0 : 0.22, ease: easeEditorial }}
              className="w-full text-left py-6 sm:py-8"
            >
              <p className="font-editorial text-xl sm:text-2xl lg:text-[26px] font-medium text-[#1F4D3F] tracking-[-0.005em] leading-[1.3] mb-3.5">
                Every journey carries something that matters.
              </p>

              <p className="text-[15px] sm:text-[16px] font-normal leading-[1.8] tracking-[0.004em] text-[#1E2E29]">
                A traveller coming home. A guest seeing the South Island for the first time. A couple on the morning they have planned for months. The road may be the same, but the journey never is. Bond is built around that difference. We plan with care, welcome you personally and serve with discretion. Whether it is a chauffeur for the day, a journey through the mountains or a gift delivered when you cannot be there, the intention is the same: to look after what matters to you.
              </p>

              <p className="mt-4 font-editorial text-lg sm:text-[20px] font-medium text-[#1F4D3F] tracking-[0.005em]">
                Every journey. Considered.
              </p>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.9, delay: prefersReducedMotion ? 0 : 0.26, ease: easeEditorial }}
              className="h-px w-full bg-[#1F4D3F]/18 origin-left"
              aria-hidden="true"
            />
          </div>

          <div className="space-y-16 sm:space-y-24 lg:space-y-28">
            {serviceList.map((service, idx) => {
              const isImageLeft = idx % 2 === 1;

              return (
                <article
                  key={service.id}
                  id={service.id}
                  className="scroll-mt-28 grid grid-cols-1 lg:grid-cols-2 items-center gap-8 sm:gap-10 lg:gap-16 xl:gap-20 group"
                >
                  {/* Text Column: second on mobile, alternating on desktop */}
                  <motion.div
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.22 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.72,
                      delay: prefersReducedMotion ? 0 : 0.08,
                      ease: easeEditorial,
                    }}
                    className={`order-2 flex flex-col items-start max-w-lg ${
                      isImageLeft ? "lg:order-2 lg:pl-4" : "lg:order-1 lg:pr-4"
                    }`}
                  >
                    <ServiceSticker label={service.title} className="mb-4" />
                    <h3 className="text-2xl sm:text-[28px] lg:text-[32px] font-editorial font-medium text-[#1F4D3F] tracking-[-0.005em] leading-[1.22] mb-2">
                      {service.title}
                    </h3>
                    {service.lead && service.lead !== service.description && (
                      <p className="text-[15px] sm:text-[16px] font-semibold text-[#1F4D3F] leading-[1.45] tracking-[0.005em] mb-3">
                        {service.lead}
                      </p>
                    )}
                    <p className="text-[14.5px] sm:text-[15px] font-normal leading-[1.7] tracking-[0.008em] text-[#1E2E29] mb-5">
                      {service.description}
                    </p>

                    <ul className="space-y-1.5 mb-7 border-l border-[#1F4D3F]/30 pl-4">
                      {service.items.map((item) => (
                        <li
                          key={item}
                          className="text-xs sm:text-sm text-[#2C3D38] font-normal leading-snug"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={() => handleOpenBooking(service.title)}
                      className="inline-flex items-center gap-2.5 h-11 px-7 rounded-none bg-[#1F4D3F] hover:bg-[#173B30] text-[#DDE8E7] text-[11px] font-semibold uppercase tracking-[0.18em] transition-[background-color,box-shadow,transform] duration-200 hover:shadow-[0_10px_24px_rgba(31,77,63,0.22)] active:scale-[0.98] cursor-pointer"
                    >
                      <span>Arrange Your Journey</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </button>
                  </motion.div>

                  {/* Image Column: first on mobile, alternating on desktop */}
                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 18, clipPath: "inset(6% 0% 0% 0%)" }
                    }
                    whileInView={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)" }
                    }
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.85,
                      ease: easeEditorial,
                    }}
                    className={`order-1 w-full ${
                      isImageLeft ? "lg:order-1" : "lg:order-2"
                    }`}
                  >
                    <div className="w-full aspect-[16/10] overflow-hidden rounded-none bg-[#141C1A]/10 outline outline-1 -outline-offset-1 outline-black/10">
                      <motion.img
                        src={service.image}
                        alt={service.title}
                        initial={prefersReducedMotion ? { scale: 1 } : { scale: 1.07 }}
                        whileInView={{ scale: 1 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.95,
                          ease: easeEditorial,
                        }}
                        className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  </motion.div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Beyond the Journey — Dedicated Moments by Bond Showcase (Center Copy + Left, Right & Bottom Sharp Gallery Cards) */}
      <section
        ref={momentsSectionRef}
        id="moments-by-bond"
        aria-label="Beyond the Journey — Moments by Bond"
        className="w-full py-20 sm:py-24 lg:py-28 px-6 sm:px-10 lg:px-12 bg-[#F6F9F8] text-[#16211E] border-b border-[#1F4D3F]/10 overflow-x-clip"
      >
        <div className="max-w-7xl mx-auto">
          {/* Top Triptych Row: Left Image — Centered Editorial Copy — Right Image */}
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10">
            {/* LEFT IMAGE CARD (glides smoothly from far left edge on scroll) */}
            <motion.figure
              style={
                prefersReducedMotion
                  ? undefined
                  : { x: leftCardX, opacity: sideCardOpacity }
              }
              className="order-2 lg:order-1 lg:col-span-3 hidden lg:block group will-change-transform"
            >
              <div className="relative p-2.5 bg-white border border-[#1F4D3F]/20 shadow-[0_24px_60px_-20px_rgba(20,28,26,0.22)] rounded-none">
                <span className="pointer-events-none absolute -top-px -left-px w-3.5 h-3.5 border-t-2 border-l-2 border-[#1F4D3F]" aria-hidden="true" />
                <span className="pointer-events-none absolute -bottom-px -right-px w-3.5 h-3.5 border-b-2 border-r-2 border-[#1F4D3F]" aria-hidden="true" />
                <div className="aspect-[3/4] w-full overflow-hidden rounded-none bg-[#E4EEEC]">
                  <img
                    src={MOMENTS_IMAGES[0].src}
                    alt={MOMENTS_IMAGES[0].alt}
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption className="pt-2.5 px-0.5 flex items-center justify-between text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#1F4D3F]/75">
                  <span>{MOMENTS_IMAGES[0].caption}</span>
                </figcaption>
              </div>
            </motion.figure>

            {/* CENTER CONTENT */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.8, ease: easeEditorial }}
              className="order-1 lg:order-2 lg:col-span-6 text-center px-2 sm:px-6 flex flex-col items-center"
            >
              <span className="block text-[11px] font-semibold uppercase tracking-[0.28em] text-[#1F4D3F] mb-3.5">
                {deliveryEyebrow}
              </span>

              <h2 className="font-editorial text-4xl sm:text-5xl lg:text-[54px] font-medium text-[#1F4D3F] tracking-[-0.015em] leading-[1.08]">
                {deliveryTitle}
              </h2>

              <motion.span
                initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.75, delay: prefersReducedMotion ? 0 : 0.14, ease: easeEditorial }}
                className="block w-14 h-px bg-[#1F4D3F]/40 my-6 origin-center"
                aria-hidden="true"
              />

              <h3 className="font-editorial text-2xl sm:text-[28px] lg:text-[32px] font-medium text-[#1F4D3F] tracking-[-0.005em] leading-[1.2] mb-2">
                {momentsTitle}
              </h3>

              <p className="text-[15.5px] sm:text-[16.5px] font-semibold text-[#1F4D3F] leading-[1.45] tracking-[0.004em] mb-4">
                {momentsLead}
              </p>

              <p className="text-[15px] sm:text-[16px] text-[#1E2E29] font-normal leading-[1.78] max-w-lg mx-auto mb-5">
                {momentsDescription}
              </p>

              <p className="text-xs sm:text-[13.5px] text-[#2C3D38] font-medium leading-relaxed max-w-md mx-auto py-3 px-5 border-y border-[#1F4D3F]/18 mb-7">
                {momentsDetails}
              </p>

              <button
                type="button"
                onClick={() => handleOpenBooking("Moments by Bond")}
                className="inline-flex items-center gap-2.5 h-11 px-8 rounded-none bg-[#1F4D3F] hover:bg-[#173B30] text-[#DDE8E7] text-[11px] font-semibold uppercase tracking-[0.18em] transition-[background-color,box-shadow,transform] duration-200 hover:shadow-[0_10px_24px_rgba(31,77,63,0.22)] active:scale-[0.98] cursor-pointer group"
              >
                <span>Curate a Moment</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </motion.div>

            {/* RIGHT IMAGE CARD (glides smoothly from far right edge on scroll) */}
            <motion.figure
              style={
                prefersReducedMotion
                  ? undefined
                  : { x: rightCardX, opacity: sideCardOpacity }
              }
              className="order-3 lg:order-3 lg:col-span-3 hidden lg:block lg:mt-10 group will-change-transform"
            >
              <div className="relative p-2.5 bg-white border border-[#1F4D3F]/20 shadow-[0_24px_60px_-20px_rgba(20,28,26,0.22)] rounded-none">
                <span className="pointer-events-none absolute -top-px -right-px w-3.5 h-3.5 border-t-2 border-r-2 border-[#1F4D3F]" aria-hidden="true" />
                <span className="pointer-events-none absolute -bottom-px -left-px w-3.5 h-3.5 border-b-2 border-l-2 border-[#1F4D3F]" aria-hidden="true" />
                <div className="aspect-[3/4] w-full overflow-hidden rounded-none bg-[#E4EEEC]">
                  <img
                    src={MOMENTS_IMAGES[1].src}
                    alt={MOMENTS_IMAGES[1].alt}
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption className="pt-2.5 px-0.5 flex items-center justify-between text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#1F4D3F]/75">
                  <span>{MOMENTS_IMAGES[1].caption}</span>
                </figcaption>
              </div>
            </motion.figure>
          </div>

          {/* Mobile / Tablet 2-Column Side-by-Side Row for Images 1 & 2 */}
          <div className="grid grid-cols-2 gap-3.5 sm:gap-5 mt-10 lg:hidden">
            {[MOMENTS_IMAGES[0], MOMENTS_IMAGES[1]].map((img, idx) => (
              <motion.figure
                key={img.caption}
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, x: idx === 0 ? -24 : 24, y: 12 }
                }
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.8, delay: prefersReducedMotion ? 0 : idx * 0.08, ease: easeEditorial }}
                className="group"
              >
                <div className="relative p-1.5 sm:p-2 bg-white border border-[#1F4D3F]/20 shadow-md rounded-none">
                  <span className="pointer-events-none absolute -top-px -left-px w-2.5 h-2.5 border-t-2 border-l-2 border-[#1F4D3F]" aria-hidden="true" />
                  <span className="pointer-events-none absolute -bottom-px -right-px w-2.5 h-2.5 border-b-2 border-r-2 border-[#1F4D3F]" aria-hidden="true" />
                  <div className="aspect-[3/4] w-full overflow-hidden rounded-none bg-[#E4EEEC]">
                    <img
                      src={img.src}
                      alt={img.alt}
                      className="w-full h-full object-cover object-center"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <figcaption className="pt-2 text-[8.5px] sm:text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#1F4D3F]/75 truncate">
                    {img.caption}
                  </figcaption>
                </div>
              </motion.figure>
            ))}
          </div>

          {/* BOTTOM FEATURE IMAGE CARD (rises smoothly from bottom edge on scroll) */}
          <motion.figure
            style={
              prefersReducedMotion
                ? undefined
                : { y: bottomCardY, opacity: bottomCardOpacity }
            }
            className="mt-6 sm:mt-8 lg:mt-12 max-w-3xl mx-auto group will-change-transform"
          >
            <div className="relative p-2 sm:p-2.5 bg-white border border-[#1F4D3F]/20 shadow-[0_28px_70px_-22px_rgba(20,28,26,0.24)] rounded-none">
              <span className="pointer-events-none absolute -top-px -left-px w-4 h-4 border-t-2 border-l-2 border-[#1F4D3F]" aria-hidden="true" />
              <span className="pointer-events-none absolute -top-px -right-px w-4 h-4 border-t-2 border-r-2 border-[#1F4D3F]" aria-hidden="true" />
              <span className="pointer-events-none absolute -bottom-px -left-px w-4 h-4 border-b-2 border-l-2 border-[#1F4D3F]" aria-hidden="true" />
              <span className="pointer-events-none absolute -bottom-px -right-px w-4 h-4 border-b-2 border-r-2 border-[#1F4D3F]" aria-hidden="true" />
              <div className="aspect-[16/9] sm:aspect-[21/10] w-full overflow-hidden rounded-none bg-[#E4EEEC]">
                <img
                  src={MOMENTS_IMAGES[2].src}
                  alt={MOMENTS_IMAGES[2].alt}
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption className="pt-2.5 px-1 flex items-center justify-between text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#1F4D3F]/75">
                <span>{MOMENTS_IMAGES[2].caption}</span>
                <span className="hidden sm:inline text-[#1F4D3F]/55">CHRISTCHURCH · SOUTH ISLAND</span>
              </figcaption>
            </div>
          </motion.figure>
        </div>
      </section>

      {/* 4. Clean Concierge CTA Band */}
      <section className="w-full py-18 lg:py-22 px-6 sm:px-10 lg:px-12 bg-[#141C1A] text-[#F6F9F8] border-b border-[#DDE8E7]/12">
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.72, ease: easeEditorial }}
          className="max-w-3xl mx-auto text-center"
        >
          <span className="block text-[11px] sm:text-xs font-semibold uppercase tracking-[0.26em] text-[#DDE8E7] mb-4">
            Private Concierge · 24/7
          </span>
          <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] font-normal text-[#F6F9F8] tracking-tight leading-[1.12] mb-4">
            Your Journey Begins Here.
          </h2>
          <p className="text-sm sm:text-base text-[#B7C8C4] font-light max-w-xl mx-auto leading-relaxed mb-8">
            Direct booking with all-inclusive fixed pricing, or speak directly with our 24/7 private concierge.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => handleOpenBooking()}
              className="h-12 px-8 rounded-none bg-[#DDE8E7] hover:bg-white text-[#141C1A] text-xs font-semibold uppercase tracking-[0.18em] inline-flex items-center gap-2.5 transition-colors cursor-pointer active:scale-[0.98]"
            >
              <span>Arrange Your Journey</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setAskDrawerOpen(true)}
              className="h-12 px-8 rounded-none border border-[#DDE8E7]/60 hover:border-[#DDE8E7] bg-transparent hover:bg-[#DDE8E7]/10 text-[#DDE8E7] text-xs font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer active:scale-[0.98]"
            >
              Ask Concierge
            </button>
          </div>
        </motion.div>
      </section>

      {askDrawerOpen && (
        <AskConciergeDrawer onClose={() => setAskDrawerOpen(false)} />
      )}

      <Footer content={footerContent} />

      {bookModalOpen && (
        <BookRideModal
          isOpen={bookModalOpen}
          onClose={() => setBookModalOpen(false)}
          defaultService={preselectedService}
        />
      )}
    </main>
  );
}

function AskConciergeDrawer({ onClose }: { onClose: () => void }) {
  const lenis = useLenis();
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    lenis?.stop();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      lenis?.start();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, lenis]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, email, phone: phone || null }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Unable to submit request. Please try again.");
        setIsSubmitting(false);
        return;
      }
      setIsSubmitting(false);
      setIsSuccess(true);
    } catch {
      setSubmitError("Network error. Please check your connection and try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ask Concierge"
      data-lenis-prevent
      className="fixed inset-0 z-[100] flex justify-end animate-in fade-in duration-200"
    >
      <div className="fixed inset-0 bg-black/75 backdrop-blur-md" onClick={onClose} />

      <div
        className="relative w-full max-w-md h-full bg-[#141C1A] border-l border-[#DDE8E7]/15 p-6 sm:p-8 shadow-2xl z-10 flex flex-col justify-between overflow-y-auto text-[#F6F9F8]"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between pb-6 border-b border-[#DDE8E7]/12 mb-8">
            <span className="font-serif text-lg text-[#F6F9F8]">Bond Chauffeur Concierge</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close concierge drawer"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-none bg-[#DDE8E7]/10 hover:bg-[#DDE8E7]/20 text-[#DDE8E7] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {isSuccess ? (
            <div className="py-12 text-center space-y-4 animate-in fade-in zoom-in-95 duration-300">
              <div className="w-16 h-16 rounded-full bg-[#1F4D3F]/40 text-[#DDE8E7] flex items-center justify-center mx-auto border border-[#DDE8E7]/25">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <h3 className="text-2xl font-editorial font-normal text-[#F6F9F8]">Request Received</h3>
              <p className="text-sm text-[#B7C8C4] leading-relaxed font-light">
                Thank you. Our private concierge dispatch team will review your inquiry and reply to{" "}
                <span className="text-[#F6F9F8] font-medium">{email}</span> shortly.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 min-h-[44px] px-8 py-2.5 rounded-none bg-[#DDE8E7] hover:bg-white text-[#141C1A] font-semibold text-xs uppercase tracking-[0.16em] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          ) : (
            <div>
              <h2 className="text-3xl sm:text-4xl font-editorial font-normal text-[#F6F9F8] mb-2">
                Ask Concierge
              </h2>
              <p className="text-xs sm:text-sm text-[#B7C8C4] font-light mb-6">
                Have a question, custom itinerary brief, or private delivery request? Ask away.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                {submitError && (
                  <div className="px-4 py-3 rounded-none bg-red-500/15 border border-red-500/30 text-xs text-red-200">
                    {submitError}
                  </div>
                )}
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#9EB0AC] mb-1.5 font-medium">
                    Your Message / Request *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="e.g. Need private airport pickup at Queenstown on Friday with luggage assistance..."
                    className="w-full px-4 py-3 rounded-none bg-[#1A2421] border border-[#DDE8E7]/15 focus:border-[#DDE8E7] outline-none text-sm text-[#F6F9F8] placeholder-[#9EB0AC]/60 resize-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#9EB0AC] mb-1.5 font-medium">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full px-4 py-3 rounded-none bg-[#1A2421] border border-[#DDE8E7]/15 focus:border-[#DDE8E7] outline-none text-sm text-[#F6F9F8] placeholder-[#9EB0AC]/60 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#9EB0AC] mb-1.5 font-medium">
                    Contact Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+64 21 000 0000"
                    className="w-full px-4 py-3 rounded-none bg-[#1A2421] border border-[#DDE8E7]/15 focus:border-[#DDE8E7] outline-none text-sm text-[#F6F9F8] placeholder-[#9EB0AC]/60 transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[44px] py-3.5 rounded-none bg-[#DDE8E7] hover:bg-white text-[#141C1A] font-semibold text-xs uppercase tracking-[0.16em] transition-colors shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
                >
                  {isSubmitting ? (
                    <span>Sending to Concierge...</span>
                  ) : (
                    <>
                      <span>Submit Concierge Request</span>
                      <Send className="w-4 h-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>

        <div className="pt-6 border-t border-[#DDE8E7]/12 text-xs text-[#9EB0AC] flex items-center justify-between">
          <span>Bond Chauffeur Concierge</span>
          <span>Discreet &amp; Secure</span>
        </div>
      </div>
    </div>
  );
}
