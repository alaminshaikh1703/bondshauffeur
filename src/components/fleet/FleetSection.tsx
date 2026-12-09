"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Users,
  Briefcase,
  Sparkles,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CarFront,
  Globe,
  Leaf,
  Wine,
} from "lucide-react";
import { FadeIn } from "@/components/ui/FadeIn";
import { BookRideModal } from "@/components/ui/BookRideModal";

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
  isEco?: boolean;
  image: string;
  modalValue: string;
  features: VehicleFeature[];
}

interface FleetCategoryGroup {
  id: "premium" | "standard" | "green";
  label: string;
  vehicles: FleetVehicle[];
}

const STUDIO_BG_IMAGE = "/images/image_1534x705_1.png";

const FLEET_CATEGORIES: FleetCategoryGroup[] = [
  {
    id: "premium",
    label: "PREMIUM",
    vehicles: [
      {
        id: "first",
        name: "First",
        description:
          "Indulge in the ultimate luxury experience with the FIRST booking class. Enjoy flagship limousine vehicles and our finest chauffeur service to make every journey unforgettable.",
        guests: 3,
        luggage: 2,
        image: "/images/First.png",
        modalValue: "First Class (Mercedes S-Class, Audi A8, BMW 7 Series)",
        features: [
          { icon: "car", text: "Mercedes S-Class, Audi A8, BMW 7 Series or similar." },
          { icon: "globe", text: "Chauffeur with excellent English language skills." },
          { icon: "amenities", text: "Complimentary bottle of water and eJournals." },
        ],
      },
      {
        id: "business",
        name: "Business",
        description:
          "For discerning business travelers, the BUSINESS booking class offers a superior experience — featuring an executive sedan, a professionally trained chauffeur, and thoughtful touches so you arrive relaxed and in style.",
        guests: 3,
        luggage: 2,
        image: "/images/Business.png",
        modalValue: "Business Class (Mercedes E-Class, Audi A6, BMW 5 Series)",
        features: [
          { icon: "car", text: "Mercedes E-Class, Audi A6, BMW 5 Series or similar." },
          { icon: "globe", text: "Chauffeur with excellent English language skills." },
          { icon: "amenities", text: "Complimentary bottle of water and onboard Wi-Fi." },
        ],
      },
      {
        id: "business-xl",
        name: "Business XL",
        description:
          "The BUSINESS XL booking class offers a spacious vehicle for larger parties and luggage, doubling as a private mobile meeting room so you can work, take calls, or relax on the move.",
        guests: 6,
        luggage: 4,
        image: "/images/Business_XL.png",
        modalValue: "Business XL (Mercedes V-Class, VW Multivan)",
        features: [
          { icon: "car", text: "Mercedes-Benz V-Class, VW Multivan or similar." },
          { icon: "globe", text: "Chauffeur with excellent English language skills." },
          { icon: "amenities", text: "Complimentary bottle of water and eJournals." },
        ],
      },
    ],
  },
  {
    id: "standard",
    label: "STANDARD",
    vehicles: [
      {
        id: "ride",
        name: "Ride",
        description:
          "Arrive reliably and comfortably with our RIDE booking class. Enjoy a refined journey in a modern executive vehicle backed by every standard of Bond Chauffeur.",
        guests: 3,
        luggage: 2,
        image: "/images/Ride.png",
        modalValue: "Ride (BMW 3 Series, Audi A3, VW Passat)",
        features: [
          { icon: "car", text: "BMW 3 Series, Audi A3, VW Passat or similar." },
          { icon: "globe", text: "Vetted professional chauffeur with local route expertise." },
        ],
      },
      {
        id: "ride-xl",
        name: "Ride XL",
        description:
          "Need extra room? Upgrade to the RIDE XL booking class for generous seating and expanded luggage space for families, teams, and airport transfers.",
        guests: 6,
        luggage: 4,
        image: "/images/Ride_XL.png",
        modalValue: "Ride XL (VW Multivan, Mercedes Vito, Renault Trafic)",
        features: [
          { icon: "car", text: "VW Multivan, Mercedes-Benz Vito, Renault Trafic or similar." },
          { icon: "globe", text: "Vetted professional chauffeur with flight & route tracking." },
        ],
      },
    ],
  },
  {
    id: "green",
    label: "GREEN",
    vehicles: [
      {
        id: "green",
        name: "Green",
        description:
          "Travel sustainably without compromising comfort. Our GREEN booking class pairs low-emission hybrid and electric vehicles with smooth, quiet chauffeur service.",
        guests: 3,
        luggage: 2,
        isEco: true,
        image: "/images/Green.png",
        modalValue: "Green (Toyota Corolla Hybrid, Tesla Model 3)",
        features: [
          { icon: "car", text: "Toyota Corolla Hybrid, Tesla Model 3, Polestar 2 or similar." },
          { icon: "eco", text: "Low-emission hybrid or 100% electric eco-friendly travel." },
        ],
      },
      {
        id: "business-green",
        name: "Business Green",
        description:
          "Executive prestige meets zero-emission mobility. The BUSINESS GREEN class delivers whisper-quiet flagship electric sedans for sustainable VIP travel.",
        guests: 3,
        luggage: 2,
        isEco: true,
        image: "/images/Business_Green.png",
        modalValue: "Business Green (Mercedes-Benz EQS, BMW i7)",
        features: [
          { icon: "car", text: "Mercedes-Benz EQS, BMW i7, Porsche Taycan or similar." },
          { icon: "globe", text: "Chauffeur with excellent English language skills." },
          { icon: "eco", text: "100% electric luxury with complimentary water and Wi-Fi." },
        ],
      },
    ],
  },
];

const FEATURE_ICON_MAP: Record<FeatureIconKey, React.ComponentType<{ className?: string }>> = {
  car: CarFront,
  globe: Globe,
  amenities: Wine,
  eco: Leaf,
};

export function FleetSection() {
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [vehicleIndex, setVehicleIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [bookModalOpen, setBookModalOpen] = useState(false);

  const shouldReduceMotion = useReducedMotion();
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);

  const activeCategory = FLEET_CATEGORIES[categoryIndex] || FLEET_CATEGORIES[0];
  const vehicles = activeCategory.vehicles;
  const activeVehicle = vehicles[vehicleIndex] || vehicles[0];

  // Preload all 7 vehicle PNGs so the first tap/swipe transitions instantaneously
  useEffect(() => {
    FLEET_CATEGORIES.forEach((cat) => {
      cat.vehicles.forEach((v) => {
        const img = new window.Image();
        img.src = v.image;
      });
    });
  }, []);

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
      className="fleet-section py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-[#0B0E14] text-white border-b border-white/10 relative overflow-hidden"
    >
      {/* Subtle Ambient Radial Highlight */}
      <div
        className="absolute top-0 right-1/4 w-[500px] h-[350px] pointer-events-none -z-10"
        style={{
          background: "radial-gradient(circle, rgba(15, 99, 189, 0.08), transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="max-w-6xl mx-auto">
        {/* Section Title */}
        <FadeIn className="text-center mx-auto max-w-3xl mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-[#C5A059] mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Master Crafted Mobility</span>
          </div>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-editorial font-normal tracking-tight text-white mb-3">
            The Fleet Collection
          </h2>
          <p className="text-base sm:text-lg text-[#94A3B8] font-light leading-relaxed max-w-xl mx-auto">
            Only recent, high-end models equipped for ultimate acoustic comfort, privacy, and discretion.
          </p>
        </FadeIn>

        {/* 3-Column Uppercase Category Tabs with Sliding Baseline Indicator */}
        <div
          role="tablist"
          aria-label="Fleet categories"
          className="grid grid-cols-3 border-b border-white/15 relative"
        >
          {FLEET_CATEGORIES.map((category, idx) => {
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
                    ? "text-[#C5A059]"
                    : "text-[#94A3B8] hover:text-white"
                }`}
              >
                <span>{category.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="fleetActiveTabIndicator"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute bottom-0 inset-x-0 h-[3px] bg-white rounded-full"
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
          className="relative w-full mt-6 sm:mt-8 rounded-2xl sm:rounded-[22px] overflow-hidden border border-white/10 shadow-[0_24px_70px_-15px_rgba(0,0,0,0.85)] bg-[#0E131A] touch-pan-y select-none min-h-[600px] sm:min-h-[610px] lg:min-h-0 lg:h-[510px] xl:h-[545px] flex flex-col justify-between p-6 sm:p-8 lg:p-11"
        >
          {/* Layer 0: Stationary Studio Background (Never Remounted / Never Animated) */}
          <img
            src={STUDIO_BG_IMAGE}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover object-[72%_center] lg:object-center pointer-events-none select-none"
          />

          {/* Directional Readability Scrim */}
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#0B0E14]/82 via-[#0B0E14]/32 to-[#0B0E14]/65 lg:bg-gradient-to-r lg:from-[#0B0E14]/84 lg:via-[#0B0E14]/35 lg:to-transparent pointer-events-none"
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
                <h3 className="text-3xl sm:text-4xl lg:text-[42px] font-editorial font-normal text-white leading-tight mb-2.5 tracking-tight">
                  {activeVehicle.name}
                </h3>

                <p className="text-xs sm:text-sm text-white/80 font-light leading-relaxed max-w-md mb-4">
                  {activeVehicle.description}
                </p>

                {/* Capacity Pills */}
                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <span className="bg-white text-[#0B0E14] rounded-full px-2.5 py-1 text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm">
                    <Users className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{activeVehicle.guests}</span>
                  </span>
                  <span className="bg-white text-[#0B0E14] rounded-full px-2.5 py-1 text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm">
                    <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{activeVehicle.luggage}</span>
                  </span>
                  {activeVehicle.isEco && (
                    <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 rounded-full px-2.5 py-1 text-xs font-semibold inline-flex items-center gap-1.5 backdrop-blur-md">
                      <Leaf className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Eco</span>
                    </span>
                  )}
                </div>

                {/* Feature Rows */}
                <div className="space-y-2.5">
                  {activeVehicle.features.map((feat, idx) => {
                    const IconComponent = FEATURE_ICON_MAP[feat.icon];
                    return (
                      <div key={idx} className="flex items-center gap-3">
                        <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 border border-white/10 backdrop-blur-md flex items-center justify-center shrink-0 text-white/90">
                          <IconComponent className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                        </span>
                        <span className="text-xs sm:text-[13px] text-white/90 font-medium leading-snug">
                          {feat.text}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Compact Reserve CTA */}
                <button
                  type="button"
                  onClick={() => setBookModalOpen(true)}
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C5A059] hover:bg-[#D4AF37] text-[#0B0E14] text-xs sm:text-sm font-semibold transition-all shadow-lg shadow-black/35 active:scale-95 cursor-pointer"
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
                      className={`block h-1.5 rounded-full transition-all duration-300 ${
                        isDotActive
                          ? "w-5 bg-[#C5A059]"
                          : "w-1.5 bg-white/40 hover:bg-white/70"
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
                className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-all duration-200 ${
                  vehicleIndex === 0
                    ? "bg-white/15 text-white/35 border border-white/10 cursor-not-allowed"
                    : "bg-[#C5A059] hover:bg-[#D4AF37] text-[#0B0E14] shadow-lg shadow-black/40 active:scale-90 cursor-pointer"
                }`}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={vehicleIndex === vehicles.length - 1}
                aria-label="Next vehicle"
                className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-all duration-200 ${
                  vehicleIndex === vehicles.length - 1
                    ? "bg-white/15 text-white/35 border border-white/10 cursor-not-allowed"
                    : "bg-[#C5A059] hover:bg-[#D4AF37] text-[#0B0E14] shadow-lg shadow-black/40 active:scale-90 cursor-pointer"
                }`}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <BookRideModal
        isOpen={bookModalOpen}
        onClose={() => setBookModalOpen(false)}
        defaultVehicle={activeVehicle.modalValue}
      />
    </section>
  );
}

export default FleetSection;
