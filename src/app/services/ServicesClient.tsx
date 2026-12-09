"use client";

import React, { useState, useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Plane,
  Briefcase,
  Clock,
  Navigation,
  Mountain,
  Sparkles,
  Check,
  X,
  Calendar,
  Send,
  MessageSquare,
  CheckCircle2,
  Gift,
  Gem,
  Package,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
} from "lucide-react";
import { useLenis } from "lenis/react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FadeIn } from "@/components/ui/FadeIn";
import { BookRideModal } from "@/components/ui/BookRideModal";

interface CoreService {
  number: string;
  id: string;
  title: string;
  subtitle: string;
  image: string;
  icon: React.ElementType;
  items: string[];
}

interface DeliveryServiceCard {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  tagline: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  modalService: string;
  eyebrowIcon: React.ElementType;
  highlights: {
    icon: React.ElementType;
    text: string;
  }[];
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
    number: "01",
    id: "private-arrival-departure",
    title: "Private Arrival & Departure",
    subtitle: "Airport and accommodation transfers",
    image: "https://images.pexels.com/photos/29299967/pexels-photo-29299967.jpeg?auto=compress&cs=tinysrgb&w=800",
    icon: Plane,
    items: [
      "Private Airport Transfers",
      "Meet & Greet Arrivals",
      "Hotel & Residence Transfers",
      "Departure Transfers",
      "Inter-Airport Transfers",
    ],
  },
  {
    number: "02",
    id: "executive-corporate-mobility",
    title: "Executive & Corporate Mobility",
    subtitle: "Business and professional transportation",
    image: "/sedan.webp",
    icon: Briefcase,
    items: [
      "Executive Chauffeur Service",
      "Corporate Travel Accounts",
      "Executive Roadshows",
      "Business Meeting Transfers",
      "VIP Guest & Delegation Transport",
    ],
  },
  {
    number: "03",
    id: "chauffeur-at-your-disposal",
    title: "Chauffeur at Your Disposal",
    subtitle: "Hourly and dedicated private hire",
    image: "https://images.unsplash.com/photo-1563720223185-11003d516935?q=75&w=800&auto=format&fit=crop",
    icon: Clock,
    items: [
      "Hourly Chauffeur",
      "Half-Day Private Hire",
      "Full-Day Private Hire",
      "Dedicated Chauffeur Standby",
      "Multi-Stop Appointments",
    ],
  },
  {
    number: "04",
    id: "intercity-private-journeys",
    title: "Intercity & Private Journeys",
    subtitle: "Long-distance private transportation",
    image: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?q=75&w=800&auto=format&fit=crop",
    icon: Navigation,
    items: [
      "City-to-City Journeys",
      "Christchurch to Queenstown",
      "Christchurch to Aoraki / Mount Cook",
      "Queenstown to Wānaka",
      "Multi-Destination Transfers",
    ],
  },
  {
    number: "05",
    id: "private-excursions-bespoke-journeys",
    title: "Private Excursions & Bespoke Journeys",
    subtitle: "Curated experiences across New Zealand",
    image: "https://images.unsplash.com/photo-1507699622108-4be3abd695ad?q=75&w=800&auto=format&fit=crop",
    icon: Mountain,
    items: [
      "Private Day Excursions",
      "Scenic Touring",
      "Multi-Day Private Journeys",
      "Tailored South Island Itineraries",
      "Private Sightseeing",
    ],
  },
  {
    number: "06",
    id: "private-lifestyle-special-occasions",
    title: "Private Lifestyle & Special Occasions",
    subtitle: "Personal arrangements and special travel requirements",
    image: "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?q=75&w=800&auto=format&fit=crop",
    icon: Sparkles,
    items: [
      "Wedding & Celebration Chauffeur",
      "Private Event Transportation",
      "Family & School Transfers",
      "Dining & Shopping Chauffeur",
      "Wellness & Retreat Transfers",
    ],
  },
];

const DELIVERY_SERVICES: DeliveryServiceCard[] = [
  {
    id: "moments-by-bond",
    eyebrow: "Beyond the Journey",
    title: "Moments by Bond",
    description:
      "Flowers, anniversary surprises, birthday gifts, hotel welcome arrangements, and personalised deliveries.",
    tagline: "A personal gesture, beautifully delivered.",
    image: "/moments.jpg",
    imageAlt: "Moments by Bond floral arrangements and bespoke gift deliveries",
    ctaLabel: "Curate a Special Delivery",
    modalService: "Moments by Bond — Bespoke Delivery",
    eyebrowIcon: Sparkles,
    highlights: [
      { icon: Gift, text: "Beautiful bouquets, gifts, and special deliveries" },
      { icon: Briefcase, text: "Hand-delivered with elegance and personalisation" },
      { icon: Gem, text: "Ideal for anniversaries, surprises, or when words aren’t enough" },
    ],
  },
  {
    id: "bond-private-delivery",
    eyebrow: "Personal Collection & Delivery",
    title: "Bond Private Delivery",
    description:
      "Personal collection and white-glove door-to-door delivery for confidential documents, luggage, boutique purchases, and high-value items.",
    tagline: "Collected personally. Delivered with total discretion.",
    image: "/lifestyle.webp",
    imageAlt: "Bond Private Delivery chauffeur-assisted collection and hand-to-hand delivery",
    ctaLabel: "Arrange Private Delivery",
    modalService: "Bond Private Delivery",
    eyebrowIcon: Package,
    highlights: [
      { icon: Package, text: "Direct personal collection and hand-to-hand delivery" },
      { icon: ShieldCheck, text: "Documents, luggage, luxury retail & high-value items" },
      { icon: Clock, text: "Live dispatch updates by vetted Bond chauffeurs" },
    ],
  },
];

export default function ServicesClient({
  heroConfig,
}: {
  heroConfig?: ServicesHeroConfig | null;
}) {
  const heroMediaType = heroConfig?.mediaType === "video" ? "video" : "image";
  const heroMediaUrl = heroConfig?.mediaUrl || "/images/services-hero-bg.jpg";
  const heroSubheadline =
    heroConfig?.subheadline ||
    "Where your time is honoured, your comfort is curated, and every journey across New Zealand is quietly exceptional.";

  const [expandedServiceId, setExpandedServiceId] = useState<string | null>(null);
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState<string | undefined>(undefined);
  const [askDrawerOpen, setAskDrawerOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const handleOpenBooking = (serviceTitle?: string) => {
    setPreselectedService(serviceTitle || "Private Arrival & Departure");
    setBookModalOpen(true);
  };

  return (
    <main className="min-h-screen flex flex-col bg-[#0B0E14] text-white w-full max-w-full overflow-x-clip">
      <Navbar />

      {/* 1. Clean Hero */}
      <section className="relative isolate w-full min-h-[420px] sm:min-h-[480px] lg:min-h-[540px] flex items-end pt-36 sm:pt-44 lg:pt-52 pb-14 sm:pb-20 overflow-hidden">
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none">
          {heroMediaType === "video" ? (
            <video
              src={heroMediaUrl}
              poster={heroConfig?.posterUrl || "/images/services-hero-bg.jpg"}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover object-[72%_20%] sm:object-[68%_20%] lg:object-[center_20%]"
            />
          ) : (
            <img
              src={heroMediaUrl}
              alt="Bond Chauffeur New Zealand"
              className="w-full h-full object-cover object-[72%_20%] sm:object-[68%_20%] lg:object-[center_20%]"
              fetchPriority="high"
              loading="eager"
              decoding="async"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/hero-bg.webp";
              }}
            />
          )}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to right, rgba(11, 14, 20, 0.82) 0%, rgba(11, 14, 20, 0.56) 42%, rgba(11, 14, 20, 0.14) 72%, rgba(11, 14, 20, 0.05) 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, rgba(11, 14, 20, 0.45) 0%, rgba(11, 14, 20, 0) 24%, rgba(11, 14, 20, 0) 68%, rgba(11, 14, 20, 0.78) 90%, #0B0E14 100%)",
            }}
          />
        </div>

        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 w-full relative z-10">
          <FadeIn>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/15 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" aria-hidden="true" />
              <span className="text-[11px] sm:text-xs font-semibold tracking-wider uppercase text-[#C5A059]">
                Signature Offerings
              </span>
            </div>

            <h1 className="text-4xl sm:text-6xl md:text-[68px] lg:text-[74px] font-editorial font-light tracking-tight leading-[1.06] text-white max-w-4xl mb-6">
              {heroConfig?.headline ? (
                heroConfig.headline
              ) : (
                <>
                  What we curate, <br />
                  <span className="font-semibold text-[#C5A059]">discreetly</span>.
                </>
              )}
            </h1>

            <p className="text-base sm:text-xl leading-relaxed font-light text-[#CBD5E1] max-w-2xl">
              {heroSubheadline}
            </p>
          </FadeIn>
        </div>
      </section>

      {/* Hairline Section Divider */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 w-full mb-12 sm:mb-16">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      </div>

      {/* 2. Six Core Chauffeur Services (Expandable on Click) */}
      <section aria-label="Core chauffeur services" className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 w-full mb-16 sm:mb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
          {CORE_SERVICES.map((service) => {
            const IconComp = service.icon;
            const isExpanded = expandedServiceId === service.id;

            return (
              <article
                key={service.id}
                className={`group rounded-2xl border bg-[#11161F] overflow-hidden flex flex-col transition-colors duration-300 shadow-xl ${
                  isExpanded
                    ? "border-[#C5A059]/60"
                    : "border-white/10 hover:border-[#C5A059]/40"
                }`}
              >
                {/* Initially visible: Full-bleed photograph with gradual modern fade */}
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={`service-details-${service.id}`}
                  onClick={() =>
                    setExpandedServiceId(isExpanded ? null : service.id)
                  }
                  className="relative block w-full aspect-[4/3] sm:aspect-[16/11] text-left cursor-pointer focus-visible:outline-none overflow-hidden bg-[#11161F]"
                >
                  <img
                    src={service.image}
                    alt={service.title}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                  />

                  {/* Multi-stop gradual opacity fade into #11161F */}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(to bottom, rgba(17, 22, 31, 0) 0%, rgba(17, 22, 31, 0.04) 35%, rgba(17, 22, 31, 0.28) 58%, rgba(17, 22, 31, 0.72) 78%, rgba(17, 22, 31, 0.96) 93%, #11161F 100%)",
                    }}
                    aria-hidden="true"
                  />

                  {/* Top-right subtle icon badge */}
                  <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#0B0E14]/45 backdrop-blur-md border border-white/15 flex items-center justify-center text-[#C5A059]">
                    <IconComp className="w-4 h-4" aria-hidden="true" />
                  </div>

                  {/* Bottom anchored title & expand trigger */}
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-semibold tracking-[0.22em] text-[#C5A059] block mb-1">
                        {service.number}
                      </span>
                      <h2 className="text-xl sm:text-[22px] font-editorial font-normal text-white leading-snug">
                        {service.title}
                      </h2>
                    </div>

                    <div
                      className={`w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center shrink-0 transition-colors duration-200 ${
                        isExpanded
                          ? "bg-[#C5A059]/20 border-[#C5A059]/50 text-[#C5A059]"
                          : "bg-white/10 border-white/15 text-white/80 group-hover:text-white"
                      }`}
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-300 ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </button>

                {/* Expandable Details Panel */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      id={`service-details-${service.id}`}
                      initial={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      animate={shouldReduceMotion ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0.12 }
                          : { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
                      }
                      className="overflow-hidden bg-[#11161F]"
                    >
                      <div className="px-5 sm:px-6 pt-1 pb-6">
                        <p className="text-sm text-[#94A3B8] font-light">
                          {service.subtitle}
                        </p>

                        <div className="h-px bg-white/10 my-4" />

                        <ul className="space-y-2.5">
                          {service.items.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2.5 text-sm text-white/85 leading-snug"
                            >
                              <Check
                                className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-6 pt-4 border-t border-white/10">
                          <button
                            type="button"
                            onClick={() => handleOpenBooking(service.title)}
                            className="min-h-[44px] w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-[#C5A059] text-white hover:text-[#0B0E14] border border-white/10 hover:border-[#C5A059] text-xs sm:text-sm font-medium transition-colors duration-200 cursor-pointer"
                          >
                            <span>Arrange {service.title}</span>
                            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. 50% / 50% Split Signature Delivery Services */}
      <section aria-label="Bespoke delivery services" className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 w-full mb-16 sm:mb-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {DELIVERY_SERVICES.map((card) => {
            const EyebrowIcon = card.eyebrowIcon;
            return (
              <article
                key={card.id}
                className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-white/15 bg-[#11161F] flex flex-col justify-between min-h-[460px] group isolate shadow-2xl"
              >
                {/* Background photograph with crisp contrast scrim */}
                <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none">
                  <img
                    src={card.image}
                    alt={card.imageAlt}
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/90 to-[#0B0E14]/45" />
                </div>

                {/* Top Eyebrow */}
                <div className="relative z-10 p-6 sm:p-8 pb-0">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0B0E14]/75 border border-white/15">
                    <EyebrowIcon className="w-3.5 h-3.5 text-[#C5A059]" aria-hidden="true" />
                    <span className="text-[10px] sm:text-xs font-semibold tracking-[0.18em] uppercase text-white/95">
                      {card.eyebrow}
                    </span>
                  </div>
                </div>

                {/* Bottom Content & Highlights */}
                <div className="relative z-10 p-6 sm:p-8 pt-10 flex flex-col">
                  <h2 className="text-2xl sm:text-3xl font-editorial font-normal text-white tracking-tight">
                    {card.title}
                  </h2>

                  <p className="text-sm text-[#CBD5E1] font-light leading-relaxed mt-2.5 max-w-xl">
                    {card.description}
                  </p>

                  <p className="text-xs sm:text-sm font-medium italic text-[#C5A059] mt-2 mb-5">
                    {card.tagline}
                  </p>

                  <div className="space-y-2.5">
                    {card.highlights.map((highlight) => {
                      const HighlightIcon = highlight.icon;
                      return (
                        <div
                          key={highlight.text}
                          className="flex items-center gap-3 p-2.5 rounded-xl bg-[#0B0E14]/75 border border-white/10"
                        >
                          <div className="w-8 h-8 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-[#C5A059] shrink-0">
                            <HighlightIcon className="w-4 h-4" aria-hidden="true" />
                          </div>
                          <span className="text-xs sm:text-sm text-white/90 leading-snug">
                            {highlight.text}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-6">
                    <button
                      type="button"
                      onClick={() => handleOpenBooking(card.modalService)}
                      className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#C5A059] hover:bg-[#D4AF37] text-[#0B0E14] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>{card.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setAskDrawerOpen(true)}
                      className="min-h-[44px] px-5 py-2.5 rounded-full border border-white/25 hover:border-white/50 bg-white/5 hover:bg-white/10 text-white text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4 text-[#C5A059]" aria-hidden="true" />
                      <span>Ask Concierge</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Direct Concierge CTA Banner */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 w-full pb-20">
        <div className="p-6 sm:p-10 rounded-3xl bg-[#11161F] border border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-2xl">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#C5A059] mb-1.5">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Bespoke Concierge Dispatch</span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl text-white font-normal">
              Ready to curate your New Zealand journey?
            </h2>
            <p className="text-sm text-[#94A3B8] font-light mt-1">
              Direct booking with all-inclusive fixed pricing, or connect with our 24/7 concierge.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setAskDrawerOpen(true)}
              className="min-h-[44px] px-6 py-3 rounded-full border border-white/25 hover:border-white/50 text-white hover:bg-white/10 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              Ask a Question
            </button>

            <button
              type="button"
              onClick={() => handleOpenBooking()}
              className="min-h-[44px] px-7 py-3 rounded-full bg-[#C5A059] hover:bg-[#D4AF37] text-[#0B0E14] text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Calendar className="w-4 h-4" aria-hidden="true" />
              <span>Arrange Your Journey</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {askDrawerOpen && (
        <AskConciergeDrawer onClose={() => setAskDrawerOpen(false)} />
      )}

      <Footer />

      <BookRideModal
        isOpen={bookModalOpen}
        onClose={() => setBookModalOpen(false)}
        defaultService={preselectedService}
      />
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
        className="relative w-full max-w-md h-full bg-[#0B0E14] border-l border-white/15 p-6 sm:p-8 shadow-2xl z-10 flex flex-col justify-between overflow-y-auto text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between pb-6 border-b border-white/10 mb-8">
            <span className="font-serif text-lg text-white">Bond Chauffeur Concierge</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close concierge drawer"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {isSuccess ? (
            <div className="py-12 text-center space-y-4 animate-in fade-in zoom-in-95 duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <h3 className="text-2xl font-editorial font-normal text-white">Request Received</h3>
              <p className="text-sm text-[#94A3B8] leading-relaxed font-light">
                Thank you. Our private concierge dispatch team will review your inquiry and reply to{" "}
                <span className="text-white font-medium">{email}</span> shortly.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 min-h-[44px] px-8 py-2.5 rounded-full bg-[#C5A059] text-[#0B0E14] font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          ) : (
            <div>
              <h2 className="text-3xl sm:text-4xl font-editorial font-normal text-white mb-2">Ask Concierge</h2>
              <p className="text-xs sm:text-sm text-[#94A3B8] font-light mb-6">
                Have a question, custom itinerary brief, or private delivery request? Ask away.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                {submitError && (
                  <div className="px-4 py-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-200">
                    {submitError}
                  </div>
                )}
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#94A3B8] mb-1.5 font-medium">
                    Your Message / Request *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="e.g. Need private airport pickup at Queenstown on Friday with luggage assistance..."
                    className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/15 focus:border-[#C5A059] outline-none text-sm text-white placeholder-white/35 resize-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#94A3B8] mb-1.5 font-medium">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/15 focus:border-[#C5A059] outline-none text-sm text-white placeholder-white/35 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#94A3B8] mb-1.5 font-medium">
                    Contact Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+64 21 000 0000"
                    className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/15 focus:border-[#C5A059] outline-none text-sm text-white placeholder-white/35 transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[44px] py-3.5 rounded-full bg-[#C5A059] hover:bg-[#D4AF37] text-[#0B0E14] font-semibold text-xs sm:text-sm transition-colors shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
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

        <div className="pt-6 border-t border-white/10 text-xs text-white/40 flex items-center justify-between">
          <span>Bond Chauffeur Concierge</span>
          <span>Discreet &amp; Secure</span>
        </div>
      </div>
    </div>
  );
}
