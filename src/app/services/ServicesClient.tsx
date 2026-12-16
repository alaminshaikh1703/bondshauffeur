"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  X,
  Send,
  CheckCircle2,
} from "lucide-react";
import { useLenis } from "lenis/react";
import { Navbar } from "@/components/Navbar";
import { ServiceSticker } from "@/components/ui/ServiceSticker";
import type { DeliveryContent, FooterContent } from "@/lib/siteContent";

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

interface SimpleDeliveryService {
  id: string;
  title: string;
  description: string;
  tagline: string;
  ctaLabel: string;
  modalService: string;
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

const DELIVERY_SERVICES: SimpleDeliveryService[] = [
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
];

export default function ServicesClient({
  heroConfig: _heroConfig,
  services,
  deliveryContent,
  footerContent,
}: {
  heroConfig?: ServicesHeroConfig | null;
  services?: CoreService[];
  deliveryContent?: DeliveryContent;
  footerContent?: FooterContent;
}) {
  void _heroConfig;
  const serviceList = services && services.length > 0 ? services : CORE_SERVICES;
  const deliveryEyebrow = deliveryContent?.eyebrow || "Thoughtful Details";
  const deliveryTitle = deliveryContent?.title || "Beyond the Journey.";
  const deliveryItems =
    deliveryContent?.items && deliveryContent.items.length > 0
      ? deliveryContent.items
      : DELIVERY_SERVICES;
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState<string | undefined>(undefined);
  const [askDrawerOpen, setAskDrawerOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const easeEditorial = [0.22, 1, 0.36, 1] as const;

  const handleOpenBooking = (serviceTitle?: string) => {
    setPreselectedService(serviceTitle || "Private Arrival & Departure");
    setBookModalOpen(true);
  };

  return (
    <main className="min-h-screen flex flex-col bg-[#E4EEEC] text-[#16211E] w-full max-w-full overflow-x-clip">
      <Navbar />

      {/* Solid Dark Forest Header Backdrop for Fixed Navbar */}
      <div className="w-full h-20 sm:h-24 bg-[#141C1A] shrink-0" aria-hidden="true" />

      {/* 1. Eight Core Services — Alternating 2-Column Editorial Layout (matching Homepage) */}
      <section
        aria-label="Core chauffeur services"
        className="w-full py-16 sm:py-22 lg:py-26 px-6 sm:px-10 lg:px-12 bg-[#E4EEEC] text-[#16211E] border-b border-[#1F4D3F]/10"
      >
        <div className="max-w-7xl mx-auto">
          {/* Masked Line-by-Line Editorial Page Header */}
          <div className="text-center mx-auto max-w-3xl mb-14 sm:mb-18 lg:mb-20">
            <motion.span
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.6, ease: easeEditorial }}
              className="block text-[11px] font-semibold uppercase tracking-[0.28em] text-[#1F4D3F] mb-4"
            >
              Our Services
            </motion.span>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[58px] font-medium text-[#1F4D3F] tracking-[-0.015em] leading-[1.08]">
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

          {/* Modern Editorial Narrative — A More Considered Way to Travel */}
          <div className="mb-18 sm:mb-24 lg:mb-28">
            <motion.div
              initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.9, delay: prefersReducedMotion ? 0 : 0.2, ease: easeEditorial }}
              className="h-px w-full bg-[#1F4D3F]/20 origin-left"
              aria-hidden="true"
            />

            {/* Top Statement Band: Eyebrow Left + Display Pull-Lead Right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12 pt-9 sm:pt-12 pb-9 sm:pb-12 items-baseline">
              <motion.div
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.68, delay: prefersReducedMotion ? 0 : 0.24, ease: easeEditorial }}
                className="lg:col-span-4"
              >
                <h2 className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.24em] text-[#1F4D3F]">
                  A More Considered Way to Travel
                </h2>
              </motion.div>

              <motion.div
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.76, delay: prefersReducedMotion ? 0 : 0.3, ease: easeEditorial }}
                className="lg:col-span-8"
              >
                <p className="font-editorial text-2xl sm:text-[30px] lg:text-[36px] font-medium leading-[1.22] tracking-[-0.01em] text-[#1F4D3F] max-w-3xl">
                  At Bond, we believe a well-arranged journey should feel effortless.
                </p>
              </motion.div>
            </div>

            {/* 2x2 Architectural Story Grid — Clean, Airy, Scannable */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 lg:gap-x-16 gap-y-8 lg:gap-y-10">
              {[
                {
                  num: "01",
                  text: "From the moment you are collected to the moment you arrive, every detail deserves attention. The timing, the route, the comfort, the welcome and the thoughtful touches that make travelling feel personal.",
                },
                {
                  num: "02",
                  text: "Based in Christchurch, known as the Garden City, Bond is a private mobility and concierge house bringing together personal chauffeur services, considered travel arrangements and bespoke journeys across New Zealand's South Island.",
                },
                {
                  num: "03",
                  text: "Bond is built around a simple belief: private travel should feel personal, considered and effortless. We believe exceptional service is found in the details that others might overlook — the way a journey is planned, the care taken with each collection and the understanding of what matters to you.",
                },
                {
                  num: "04",
                  text: "Whether travelling for business, arriving for a special occasion or discovering somewhere extraordinary, our approach remains the same: thoughtful planning, discreet service and care in every detail.",
                },
              ].map((chapter, idx) => (
                <motion.div
                  key={chapter.num}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.68,
                    delay: prefersReducedMotion ? 0 : 0.1 + idx * 0.08,
                    ease: easeEditorial,
                  }}
                  className="group relative pt-5 border-t border-[#1F4D3F]/15 hover:border-[#1F4D3F]/45 transition-colors duration-300"
                >
                  <span className="block text-[10px] font-semibold tracking-[0.22em] text-[#1F4D3F]/65 mb-2.5 tabular-nums">
                    {chapter.num}
                  </span>
                  <p className="text-[14.5px] sm:text-[15.5px] font-normal leading-[1.78] tracking-[0.004em] text-[#1E2E29]">
                    {chapter.text}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Editorial Closing Signature Bar */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.7, delay: prefersReducedMotion ? 0 : 0.18, ease: easeEditorial }}
              className="mt-10 sm:mt-12 pt-6 pb-2 border-t border-b border-[#1F4D3F]/18 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <p className="font-editorial text-lg sm:text-[21px] font-medium text-[#1F4D3F] tracking-[-0.005em]">
                Bond Chauffeur. Every journey. Considered.
              </p>
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#1F4D3F]/75">
                Christchurch · South Island · New Zealand
              </span>
            </motion.div>
          </div>

          <div className="space-y-16 sm:space-y-24 lg:space-y-28">
            {serviceList.map((service, idx) => {
              const isImageLeft = idx % 2 === 1;

              return (
                <article
                  key={service.id}
                  className="grid grid-cols-1 lg:grid-cols-2 items-center gap-8 sm:gap-10 lg:gap-16 xl:gap-20 group"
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

      {/* 3. Thoughtful Details — Moments by Bond & Bond Private Delivery (Minimal & Sharp) */}
      <section
        aria-label="Bespoke delivery services"
        className="w-full py-18 lg:py-24 px-6 sm:px-10 lg:px-12 bg-[#F6F9F8] text-[#16211E] border-b border-[#1F4D3F]/10"
      >
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.7, ease: easeEditorial }}
            className="max-w-xl mb-14 lg:mb-16"
          >
            <span className="block text-[11px] sm:text-xs font-semibold uppercase tracking-[0.26em] text-[#1F4D3F] mb-3.5">
              {deliveryEyebrow}
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-normal text-[#1F4D3F] tracking-tight leading-[1.12]">
              {deliveryTitle}
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20">
            {deliveryItems.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.72,
                  delay: prefersReducedMotion ? 0 : idx * 0.12,
                  ease: easeEditorial,
                }}
                className="border-t border-[#1F4D3F] pt-7 flex flex-col items-start justify-between"
              >
                <div>
                  <h3 className="text-2xl sm:text-[26px] font-editorial font-normal text-[#1F4D3F] tracking-tight mb-3">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-[15px] text-[#1E2E29] font-normal leading-relaxed mb-3">
                    {item.description}
                  </p>
                  <p className="text-xs sm:text-sm italic text-[#2C3D38] mb-7">
                    {item.tagline}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenBooking(item.modalService)}
                  className="inline-flex items-center gap-2 border-b border-[#1F4D3F]/40 hover:border-[#1F4D3F] pb-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1F4D3F] transition-colors cursor-pointer group"
                >
                  <span>{item.ctaLabel}</span>
                  <ArrowRight
                    className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </motion.div>
            ))}
          </div>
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
