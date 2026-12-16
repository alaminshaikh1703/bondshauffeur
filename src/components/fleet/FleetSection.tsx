"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Users,
  Briefcase,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Zap,
  Droplets,
  Wifi,
} from "lucide-react";
import { FadeIn } from "@/components/ui/FadeIn";
import type { FleetContent } from "@/lib/siteContent";

const BookRideModal = dynamic(
  () => import("@/components/ui/BookRideModal").then((m) => m.BookRideModal),
  { ssr: false }
);

type FeatureIconKey = "car" | "globe" | "amenities" | "eco";

interface VehicleFeature {
  icon: FeatureIconKey;
  text: string;
}

interface FleetVehicle {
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
  features: VehicleFeature[];
}

const THOUGHTFUL_INCLUSIONS = [
  { icon: Zap, text: "Device charging" },
  { icon: Droplets, text: "Complimentary water" },
  { icon: Wifi, text: "Wi-Fi, if equipped" },
];

interface FleetCategoryGroup {
  id: "executive-sedan" | "luxury-suv" | "executive-van";
  label: string;
  vehicles: FleetVehicle[];
}

const STUDIO_BG_IMAGE = "/images/image_1534x705_1.png";

const FLEET_CATEGORIES: FleetCategoryGroup[] = [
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
        features: [],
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
        features: [],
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
        features: [],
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
        features: [],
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
        features: [],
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
        features: [],
      },
    ],
  },
];

export function FleetSection({ content }: { content?: FleetContent }) {
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [vehicleIndex, setVehicleIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [bookModalOpen, setBookModalOpen] = useState(false);

  const categories =
    content?.categories && content.categories.length > 0
      ? content.categories
      : FLEET_CATEGORIES;
  const studioBgImage = content?.studioBgImage || STUDIO_BG_IMAGE;
  const eyebrow = content?.eyebrow || "The Fleet";
  const title = content?.title || "The Fleet, Considered.";
  const subtitle =
    content?.subtitle ||
    "Each vehicle is chosen for how it feels inside: quiet, comfortable and private.";

  const shouldReduceMotion = useReducedMotion();
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);

  const activeCategory = categories[categoryIndex] || categories[0];
  const vehicles = activeCategory.vehicles;
  const activeVehicle = vehicles[vehicleIndex] || vehicles[0];

  // Preload all vehicle PNGs so the first tap/swipe transitions instantaneously
  useEffect(() => {
    categories.forEach((cat) => {
      cat.vehicles.forEach((v) => {
        const img = new window.Image();
        img.src = v.image;
      });
    });
  }, [categories]);

  const handleCategoryChange = useCallback(
    (newIndex: number) => {
      if (newIndex === categoryIndex) return;
      setDirection(newIndex > categoryIndex ? 1 : -1);
      setCategoryIndex(newIndex);
      setVehicleIndex(0);
    },
    [categoryIndex]
  );

  const handleSelectVehicle = useCallback(
    (newIndex: number) => {
      if (newIndex === vehicleIndex) return;
      setDirection(newIndex > vehicleIndex ? 1 : -1);
      setVehicleIndex(newIndex);
    },
    [vehicleIndex]
  );

  const handlePrev = useCallback(() => {
    if (vehicleIndex <= 0) return;
    setDirection(-1);
    setVehicleIndex((prev) => prev - 1);
  }, [vehicleIndex]);

  const handleNext = useCallback(() => {
    if (vehicleIndex >= vehicles.length - 1) return;
    setDirection(1);
    setVehicleIndex((prev) => prev + 1);
  }, [vehicleIndex, vehicles.length]);

  const handleCarStageTap = useCallback(() => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    if (vehicles.length <= 1) return;
    setDirection(1);
    setVehicleIndex((prev) => (prev + 1) % vehicles.length);
  }, [vehicles.length]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    didSwipeRef.current = false;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      didSwipeRef.current = true;
      if (dx < 0) {
        if (vehicleIndex < vehicles.length - 1) {
          handleNext();
        } else if (vehicles.length > 1) {
          setDirection(1);
          setVehicleIndex(0);
        }
      } else {
        if (vehicleIndex > 0) {
          handlePrev();
        } else if (vehicles.length > 1) {
          setDirection(-1);
          setVehicleIndex(vehicles.length - 1);
        }
      }
    }
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    }
  };

  const carVariants = {
    enter: (dir: number) =>
      shouldReduceMotion
        ? { opacity: 0, x: 0, scale: 1 }
        : { x: dir >= 0 ? "52%" : "-52%", opacity: 0, scale: 0.96 },
    center: {
      x: "0%",
      opacity: 1,
      scale: 1,
      transition: shouldReduceMotion
        ? { duration: 0.15 }
        : { duration: 0.58, ease: [0.22, 1, 0.36, 1] as const },
    },
    exit: (dir: number) =>
      shouldReduceMotion
        ? { opacity: 0, x: 0, scale: 1, transition: { duration: 0.15 } }
        : {
            x: dir >= 0 ? "-52%" : "52%",
            opacity: 0,
            scale: 0.96,
            transition: { duration: 0.44, ease: [0.4, 0, 0.2, 1] as const },
          },
  };

  const infoVariants = {
    enter: (dir: number) =>
      shouldReduceMotion
        ? { opacity: 0, x: 0 }
        : { opacity: 0, x: dir >= 0 ? 16 : -16 },
    center: {
      opacity: 1,
      x: 0,
      transition: shouldReduceMotion
        ? { duration: 0.15 }
        : { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const },
    },
    exit: (dir: number) =>
      shouldReduceMotion
        ? { opacity: 0, x: 0, transition: { duration: 0.15 } }
        : {
            opacity: 0,
            x: dir >= 0 ? -16 : 16,
            transition: { duration: 0.22, ease: [0.4, 0, 0.2, 1] as const },
          },
  };

  return (
    <section
      id="fleet"
      className="fleet-section py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-[#141C1A] text-[#F6F9F8] border-b border-[#DDE8E7]/12 relative overflow-hidden"
    >
      {/* Subtle Ambient Radial Highlight */}
      <div
        className="absolute top-0 right-1/4 w-[500px] h-[350px] pointer-events-none -z-10"
        style={{
          background: "radial-gradient(circle, rgba(221, 232, 231, 0.06), transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto">
        {/* Section Title */}
        <FadeIn className="text-center mx-auto max-w-2xl mb-10 sm:mb-12">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.26em] text-[#DDE8E7] mb-3.5">
            {eyebrow}
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-editorial font-medium tracking-[-0.01em] leading-[1.14] text-[#F6F9F8] mb-3.5">
            {title}
          </h2>
          <p className="text-[15px] sm:text-base text-[#B7C8C4] font-normal leading-[1.7] tracking-[0.004em] max-w-xl mx-auto">
            {subtitle}
          </p>
        </FadeIn>

        {/* 3-Column Uppercase Category Tabs with Sliding Baseline Indicator */}
        <div
          role="tablist"
          aria-label="Fleet categories"
          className="grid grid-cols-3 border-b border-[#DDE8E7]/15 relative"
        >
          {categories.map((category, idx) => {
            const isActive = idx === categoryIndex;
            return (
              <button
                key={category.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                aria-controls="fleet-studio-stage"
                onClick={() => handleCategoryChange(idx)}
                className={`relative py-3.5 sm:py-4 text-xs sm:text-sm md:text-base font-bold tracking-[0.14em] uppercase transition-colors duration-200 cursor-pointer focus-visible:outline-none ${
                  isActive
                    ? "text-[#DDE8E7]"
                    : "text-[#9EB0AC] hover:text-[#F6F9F8]"
                }`}
              >
                <span>{category.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="fleetActiveTabIndicator"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute bottom-0 inset-x-0 h-[3px] bg-[#DDE8E7] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Still Studio Stage Card */}
        <div
          id="fleet-studio-stage"
          role="tabpanel"
          tabIndex={0}
          aria-label={`${activeCategory.label} fleet showcase`}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onKeyDown={handleStageKeyDown}
          className="relative w-full mt-6 sm:mt-8 rounded-none overflow-hidden border border-[#DDE8E7]/12 shadow-[0_24px_70px_-15px_rgba(0,0,0,0.7)] bg-[#1A2421] touch-pan-y select-none min-h-[600px] sm:min-h-[610px] lg:min-h-0 lg:h-[510px] xl:h-[545px] flex flex-col justify-between p-6 sm:p-8 lg:p-11"
        >
          {/* Layer 0: Stationary Studio Background (Never Remounted / Never Animated) */}
          <img
            src={studioBgImage}
            alt=""
            aria-hidden="true"
            draggable={false}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-[72%_center] lg:object-center pointer-events-none select-none"
          />

          {/* Directional Readability Scrim */}
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#141C1A]/85 via-[#141C1A]/35 to-[#141C1A]/70 lg:bg-gradient-to-r lg:from-[#141C1A]/88 lg:via-[#141C1A]/40 lg:to-transparent pointer-events-none"
            aria-hidden="true"
          />

          {/* Layer 1: Left Info Block */}
          <div className="lg:w-[45%] xl:w-[43%] relative z-20 min-h-[255px] sm:min-h-[245px] lg:min-h-0 flex flex-col justify-start">
            <AnimatePresence initial={false} mode="wait" custom={direction}>
              <motion.div
                key={activeVehicle.id}
                custom={direction}
                variants={infoVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="flex flex-col items-start"
              >
                <h3 className="text-2xl sm:text-3xl lg:text-[34px] font-editorial font-medium text-[#F6F9F8] leading-[1.2] mb-2.5 tracking-[-0.005em]">
                  {activeVehicle.name}
                </h3>

                <p className="text-xs sm:text-sm text-[#B7C8C4] font-normal leading-[1.68] tracking-[0.008em] max-w-md mb-4">
                  {activeVehicle.description}
                </p>

                {/* Capacity Pills (keeping original pill design) */}
                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <span
                    className="bg-[#DDE8E7] text-[#141C1A] rounded-full px-3 py-1 text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm tabular-nums"
                    title="Passengers"
                  >
                    <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{activeVehicle.passengersLabel || `${activeVehicle.guests}`}</span>
                  </span>
                  <span
                    className="bg-[#DDE8E7] text-[#141C1A] rounded-full px-3 py-1 text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm tabular-nums"
                    title="Luggage"
                  >
                    <Briefcase className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{activeVehicle.luggageLabel || `${activeVehicle.luggage}`}</span>
                  </span>
                </div>

                {/* Thoughtful Inclusions (shared across all vehicle classes) */}
                <div className="w-full">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-[#DDE8E7]/75 mb-2.5">
                    Thoughtful Inclusions
                  </span>
                  <div className="space-y-2">
                    {THOUGHTFUL_INCLUSIONS.map((item, idx) => {
                      const IconComponent = item.icon;
                      return (
                        <div key={idx} className="flex items-center gap-2.5">
                          <span className="w-7 h-7 rounded-none bg-[#DDE8E7]/10 border border-[#DDE8E7]/15 backdrop-blur-md flex items-center justify-center shrink-0 text-[#DDE8E7]">
                            <IconComponent className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                          <span className="text-xs sm:text-[13px] text-[#DDE8E7]/95 font-medium leading-snug">
                            {item.text}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-2.5 text-[11px] text-[#B7C8C4]/80 leading-snug">
                    *Luggage capacity to be confirmed for the allocated vehicle
                  </p>
                </div>

                {/* Compact Reserve CTA */}
                <button
                  type="button"
                  onClick={() => setBookModalOpen(true)}
                  className="mt-5 inline-flex items-center gap-2 h-11 px-7 rounded-none bg-[#DDE8E7] hover:bg-white text-[#141C1A] text-xs uppercase tracking-[0.16em] font-semibold transition-[background-color,transform] duration-200 shadow-lg shadow-black/25 active:scale-[0.98] cursor-pointer"
                >
                  <span>Reserve {activeVehicle.name}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Layer 1b: Right/Lower Car Stage (Tap or Swipe to Shift Car) */}
          <div
            onClick={handleCarStageTap}
            role="button"
            tabIndex={0}
            aria-label={`${activeVehicle.name} — tap to view next vehicle`}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleCarStageTap();
              }
            }}
            className="relative w-full h-[170px] sm:h-[215px] my-3 lg:my-0 lg:h-full lg:w-[60%] lg:absolute lg:inset-y-0 lg:right-0 flex items-end justify-center lg:pb-[68px] xl:pb-[78px] lg:pr-8 xl:pr-12 z-10 cursor-pointer"
          >
            <AnimatePresence initial={false} custom={direction}>
              <motion.div
                key={activeVehicle.id}
                custom={direction}
                variants={carVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="absolute inset-0 flex items-end justify-center lg:pb-[68px] xl:pb-[78px] lg:pr-8 xl:pr-12 pointer-events-none"
              >
                <img
                  src={activeVehicle.image}
                  alt={`${activeVehicle.name} chauffeur vehicle`}
                  draggable={false}
                  className="w-[92%] max-w-[360px] sm:max-w-[460px] lg:max-w-[540px] xl:max-w-[600px] h-auto object-contain select-none pointer-events-none drop-shadow-[0_14px_24px_rgba(0,0,0,0.55)]"
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Layer 2: Bottom Controls Bar */}
          <div className="relative z-20 flex items-center justify-between pt-2 lg:mt-auto">
            {/* Bottom-left Pagination Dots */}
            <div className="flex items-center gap-0.5" role="group" aria-label="Vehicle pagination">
              {vehicles.map((v, idx) => {
                const isDotActive = idx === vehicleIndex;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleSelectVehicle(idx)}
                    aria-label={`View ${v.name}`}
                    aria-current={isDotActive ? "true" : undefined}
                    className="p-1.5 cursor-pointer flex items-center justify-center"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 ${
                        isDotActive
                          ? "w-5 bg-[#DDE8E7]"
                          : "w-1.5 bg-[#DDE8E7]/35 hover:bg-[#DDE8E7]/70"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Bottom-right Circular Arrow Navigation */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handlePrev}
                disabled={vehicleIndex === 0}
                aria-label="Previous vehicle"
                className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-[background-color,transform] duration-200 ${
                  vehicleIndex === 0
                    ? "bg-[#DDE8E7]/10 text-[#DDE8E7]/35 border border-[#DDE8E7]/15 cursor-not-allowed"
                    : "bg-[#DDE8E7] hover:bg-white text-[#141C1A] shadow-lg shadow-black/35 active:scale-95 cursor-pointer"
                }`}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={vehicleIndex === vehicles.length - 1}
                aria-label="Next vehicle"
                className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-[background-color,transform] duration-200 ${
                  vehicleIndex === vehicles.length - 1
                    ? "bg-[#DDE8E7]/10 text-[#DDE8E7]/35 border border-[#DDE8E7]/15 cursor-not-allowed"
                    : "bg-[#DDE8E7] hover:bg-white text-[#141C1A] shadow-lg shadow-black/35 active:scale-95 cursor-pointer"
                }`}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {bookModalOpen && (
        <BookRideModal
          isOpen={bookModalOpen}
          onClose={() => setBookModalOpen(false)}
          defaultVehicle={activeVehicle.modalValue}
        />
      )}
    </section>
  );
}

export default FleetSection;
