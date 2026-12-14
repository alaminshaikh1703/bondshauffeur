"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ServiceSticker } from "@/components/ui/ServiceSticker";

const BookRideModal = dynamic(
  () => import("@/components/ui/BookRideModal").then((m) => m.BookRideModal),
  { ssr: false }
);

interface ServiceCardData {
  category: string;
  title: string;
  body: string;
  image: string;
  href: string;
}

const SERVICE_CARDS: ServiceCardData[] = [
  {
    category: "Airport Transfers",
    title: "Airport Arrivals & Departures",
    body: "Seamless meet-and-greet at Queenstown, Auckland, Christchurch, and private jet terminals, with live flight tracking and 60 minutes complimentary wait.",
    image: "https://images.pexels.com/photos/29299967/pexels-photo-29299967.jpeg?auto=compress&cs=tinysrgb&w=1080",
    href: "/services",
  },
  {
    category: "Hourly & Standby Hire",
    title: "Chauffeur at Your Disposal",
    body: "One chauffeur, entirely at your disposal, for meetings, dinners, and everything in between.",
    image: "/lifestyle.webp",
    href: "/services",
  },
  {
    category: "City-to-City Journeys",
    title: "South Island Journeys",
    body: "Transform long-distance travel across New Zealand into unhurried, restorative time in the cabin.",
    image: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?q=80&w=1080&auto=format&fit=crop",
    href: "/services",
  },
  {
    category: "Enterprise Solutions",
    title: "Corporate & Private Clients",
    body: "A discreet, centralized executive chauffeur service for delegations, private events, and travel directors.",
    image: "https://images.unsplash.com/photo-1549880338-65ddcdfd017b?q=80&w=1080&auto=format&fit=crop",
    href: "/services",
  },
];

export function ServicesSection({ services }: { services?: ServiceCardData[] }) {
  const [bookingService, setBookingService] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const easeEditorial = [0.22, 1, 0.36, 1] as const;
  const cards = services && services.length > 0 ? services : SERVICE_CARDS;

  return (
    <>
      <section
        id="services"
        className="services-section relative z-20 py-24 lg:py-32 px-6 sm:px-10 lg:px-16 bg-[#E4EEEC] text-[#16211E] border-b border-[#1F4D3F]/10 overflow-hidden"
      >
        <div className="max-w-6xl mx-auto">
          {/* Editorial Centered Header */}
          <div className="services-heading-block text-center mx-auto max-w-2xl mb-16 sm:mb-20 lg:mb-24">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.26em] text-[#1F4D3F] mb-3.5">
              Our Services
            </span>
            <h2 className="services-title font-editorial text-3xl sm:text-4xl lg:text-[46px] font-medium text-[#1F4D3F] tracking-[-0.01em] leading-[1.14]">
              The art of arriving well.
            </h2>
            <p className="services-subtitle mt-4 text-[15px] sm:text-base text-[#33453F] font-normal leading-[1.7] tracking-[0.008em] max-w-xl mx-auto">
              Effortless journeys, tailored to the demands of discerning travelers.
            </p>
          </div>

          {/* Alternating 2-Column Editorial Rows */}
          <div className="space-y-16 sm:space-y-24 lg:space-y-28">
            {cards.map((card, idx) => {
              const isImageLeft = idx % 2 === 1;

              return (
                <div
                  key={idx}
                  className="grid grid-cols-1 lg:grid-cols-2 items-center gap-8 sm:gap-10 lg:gap-16 xl:gap-20 group"
                >
                  {/* Text Column (second on mobile, alternating on desktop) */}
                  <motion.div
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.22 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.72,
                      delay: prefersReducedMotion ? 0 : 0.08,
                      ease: easeEditorial,
                    }}
                    className={`order-2 flex flex-col items-start max-w-md ${
                      isImageLeft ? "lg:order-2 lg:pl-4" : "lg:order-1 lg:pr-4"
                    }`}
                  >
                    <ServiceSticker label={`${card.category} ${card.title}`} className="mb-4" />
                    <h3 className="text-2xl sm:text-[28px] lg:text-[32px] font-editorial font-medium text-[#1F4D3F] tracking-[-0.005em] leading-[1.22] mb-3.5">
                      {card.title}
                    </h3>
                    <p className="text-[14.5px] sm:text-[15px] font-normal leading-[1.7] tracking-[0.008em] text-[#33453F] mb-7">
                      {card.body}
                    </p>
                    <button
                      type="button"
                      onClick={() => setBookingService(card.title)}
                      className="inline-flex items-center gap-2.5 h-11 px-7 rounded-none bg-[#1F4D3F] hover:bg-[#173B30] text-[#DDE8E7] text-[11px] font-semibold uppercase tracking-[0.18em] transition-[background-color,box-shadow,transform] duration-200 hover:shadow-[0_10px_24px_rgba(31,77,63,0.22)] active:scale-[0.98] cursor-pointer"
                    >
                      <span>Arrange Your Journey</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </button>
                  </motion.div>

                  {/* Image Column (first on mobile, alternating on desktop) */}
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
                        src={card.image}
                        alt={card.title}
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
                </div>
              );
            })}
          </div>

          {/* Bottom View All Services Link */}
          <div className="mt-16 sm:mt-20 pt-10 border-t border-[#1F4D3F]/12 flex justify-center">
            <Link
              href="/services"
              className="inline-flex items-center gap-2.5 border-b border-[#1F4D3F]/40 hover:border-[#1F4D3F] pb-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#1F4D3F] transition-colors group"
            >
              <span>Explore All Chauffeur Services</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>

      {bookingService && (
        <BookRideModal
          isOpen={!!bookingService}
          onClose={() => setBookingService(null)}
          defaultService={bookingService || undefined}
        />
      )}
    </>
  );
}

export default ServicesSection;