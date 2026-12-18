"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronDown,
  ChevronUp,
  Check,
  Plane,
  Building2,
  MapPin,
  Calendar as CalendarIcon,
  Clock,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  X,
  LocateFixed,
  Loader2,
} from "lucide-react";

const BookRideModal = dynamic(
  () => import("@/components/ui/BookRideModal").then((m) => m.BookRideModal),
  { ssr: false }
);

type BookingMode = "transfer" | "hourly";

interface NZLocation {
  title: string;
  subtitle: string;
  type: "airport" | "hotel" | "city";
}

const NZ_LOCATIONS: NZLocation[] = [
  {
    title: "Christchurch International Airport (CHC)",
    subtitle: "Durey Road, Christchurch Airport",
    type: "airport",
  },
  {
    title: "The George",
    subtitle: "50 Park Terrace, Christchurch Central City, Christchurch 8013",
    type: "hotel",
  },
   {
    title: "Queenstown Airport (ZQN)",
    subtitle: "Sir Henry Wigley Drive, Frankton, Queenstown",
    type: "airport",
  },
  {
    title: "Auckland Airport (AKL)",
    subtitle: "Ray Emery Drive, Māngere, Auckland",
    type: "airport",
  },
 
  {
    title: "Wellington International Airport (WLG)",
    subtitle: "Stewart Duff Drive, Rongotai, Wellington",
    type: "airport",
  },
  
  {
    title: "Park Hyatt Auckland",
    subtitle: "99 Halsey Street, Auckland CBD",
    type: "hotel",
  },
  {
    title: "The Rees Hotel & Luxury Apartments",
    subtitle: "377 Frankton Road, Queenstown",
    type: "hotel",
  },
  {
    title: "InterContinental Wellington",
    subtitle: "2 Grey Street, Wellington Central",
    type: "hotel",
  },
  {
    title: "Auckland CBD / Viaduct Harbour",
    subtitle: "Quay Street & Customs St, Auckland",
    type: "city",
  },
  {
    title: "Queenstown Central / Lake Wakatipu",
    subtitle: "The Mall & Beach St, Queenstown",
    type: "city",
  },
  {
    title: "Wellington Central / Lambton Quay",
    subtitle: "Lambton Quay, Wellington Central",
    type: "city",
  },
  {
    title: "Christchurch City Centre / Cathedral Square",
    subtitle: "Cathedral Square, Christchurch",
    type: "city",
  },
];

const DURATION_OPTIONS = [
  "2 hours (40 km included)",
  "3 hours (60 km included)",
  "4 hours (80 km included)",
  "5 hours (100 km included)",
  "6 hours (120 km included)",
  "8 hours (160 km included)",
  "10 hours (200 km included)",
  "12 hours (240 km included)",
  "24 hours (480 km included)",
];

const TIME_OPTIONS = [
  "12:00 AM", "12:30 AM", "01:00 AM", "01:30 AM", "02:00 AM", "02:30 AM",
  "03:00 AM", "03:30 AM", "04:00 AM", "04:30 AM", "05:00 AM", "05:30 AM",
  "06:00 AM", "06:30 AM", "07:00 AM", "07:30 AM", "08:00 AM", "08:30 AM",
  "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
  "12:00 PM", "12:30 PM", "01:00 PM", "01:30 PM", "02:00 PM", "02:30 PM",
  "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM",
  "06:00 PM", "06:30 PM", "07:00 PM", "07:30 PM", "08:00 PM", "08:30 PM",
  "09:00 PM", "09:30 PM", "10:00 PM", "10:30 PM", "11:00 PM", "11:30 PM",
];

const DAYS_OF_WEEK = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function BookingWidget() {
  const [mode, setMode] = useState<BookingMode>("transfer");
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [duration, setDuration] = useState("2 hours (40 km included)");

  // Date state
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState<Date>(today);
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());

  // Time state - defaults to empty with "Choose your time" placeholder
  const [pickupTime, setPickupTime] = useState("");

  // Popover / dropdown states
  const [pickupOpen, setPickupOpen] = useState(false);
  const [dropoffOpen, setDropoffOpen] = useState(false);
  const [durationOpen, setDurationOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [timeOpen, setTimeOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const applePopoverMotion = {
    initial: prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 },
    transition: prefersReducedMotion
      ? { duration: 0.12 }
      : { type: "spring" as const, bounce: 0, duration: 0.34 },
  };

  // References for outside click dismissal
  const pickupRef = useRef<HTMLDivElement>(null);
  const dropoffRef = useRef<HTMLDivElement>(null);
  const durationRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (pickupRef.current && !pickupRef.current.contains(e.target as Node)) {
        setPickupOpen(false);
      }
      if (dropoffRef.current && !dropoffRef.current.contains(e.target as Node)) {
        setDropoffOpen(false);
      }
      if (durationRef.current && !durationRef.current.contains(e.target as Node)) {
        setDurationOpen(false);
      }
      if (dateRef.current && !dateRef.current.contains(e.target as Node)) {
        setCalendarOpen(false);
      }
      if (timeRef.current && !timeRef.current.contains(e.target as Node)) {
        setTimeOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filtered NZ locations based on query
  const filteredPickupLocations = NZ_LOCATIONS.filter((loc) => {
    if (!pickup.trim()) return true;
    const q = pickup.toLowerCase();
    return (
      loc.title.toLowerCase().includes(q) || loc.subtitle.toLowerCase().includes(q)
    );
  });

  const filteredDropoffLocations = NZ_LOCATIONS.filter((loc) => {
    if (!dropoff.trim()) return true;
    const q = dropoff.toLowerCase();
    return (
      loc.title.toLowerCase().includes(q) || loc.subtitle.toLowerCase().includes(q)
    );
  });

  // Format date helper
  const formattedDate = selectedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  // Calendar calculations
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(calYear, calMonth, 1).getDay();
  const daysInPrevMonth = new Date(calYear, calMonth, 0).getDate();

  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const isCurrentOrPastMonth =
    calYear < today.getFullYear() ||
    (calYear === today.getFullYear() && calMonth <= today.getMonth());

  const prevMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCurrentOrPastMonth) return;
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear(calYear - 1);
    } else {
      setCalMonth(calMonth - 1);
    }
  };

  const nextMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear(calYear + 1);
    } else {
      setCalMonth(calMonth + 1);
    }
  };

  const handleSelectDay = (day: number) => {
    setSelectedDate(new Date(calYear, calMonth, day));
    setCalendarOpen(false);
  };

  const handleUseCurrentLocation = () => {
    if (isLocating) return;
    setLocationError(null);

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationError("Location access isn't supported by your browser. Please type your pickup address.");
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        let resolvedAddress = `Current Location (${latitude.toFixed(5)}, ${longitude.toFixed(5)})`;

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
            { headers: { Accept: "application/json" } }
          );
          if (res.ok) {
            const data = await res.json();
            const addr = data?.address;
            if (addr) {
              const street = [addr.house_number, addr.road].filter(Boolean).join(" ");
              const area = addr.suburb || addr.neighbourhood || addr.town || addr.village;
              const city = addr.city || addr.state_district || addr.county;
              const parts = [street || addr.amenity || addr.building, area, city].filter(Boolean);
              if (parts.length > 0) {
                resolvedAddress = parts.join(", ");
              } else if (data.display_name) {
                resolvedAddress = data.display_name.split(",").slice(0, 3).join(",").trim();
              }
            }
          }
        } catch {
          // Fallback to coordinates if reverse geocoding is unavailable
        }

        setPickup(resolvedAddress);
        setIsLocating(false);
        setPickupOpen(false);
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationError("Location permission denied. Allow GPS access or select a location below.");
        } else {
          setLocationError("Unable to detect your location right now. Please try again or type your address.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const formattedDateIso = selectedDate
    ? `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(selectedDate.getDate()).padStart(2, "0")}`
    : "";

  const modalInitialValues = useMemo(
    () => ({
      mode,
      pickupAddress: pickup,
      dropoffAddress:
        mode === "hourly"
          ? dropoff || `Hourly charter (${duration})`
          : dropoff,
      date: formattedDateIso,
      time: pickupTime,
      service:
        mode === "hourly"
          ? "Chauffeur at Your Disposal"
          : pickup.toLowerCase().includes("airport") || dropoff.toLowerCase().includes("airport")
          ? "Private Arrival & Departure"
          : "Intercity & Private Journeys",
      specialInstruction: mode === "hourly" ? `Hourly charter duration: ${duration}` : "",
    }),
    [mode, pickup, dropoff, duration, formattedDateIso, pickupTime]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);

    // Close any open popovers cleanly
    setPickupOpen(false);
    setDropoffOpen(false);
    setDurationOpen(false);
    setCalendarOpen(false);
    setTimeOpen(false);

    // Open Book Now modal with pre-filled inputs
    setTimeout(() => {
      setIsLoading(false);
      setBookModalOpen(true);
    }, 150);
  };

  return (
    <>
      <div id="booking-form" className="w-full mx-auto">
        {/* 1. Mode Switcher: Refined Segmented Control */}
        <div
          className="flex items-center justify-center sm:justify-start gap-2 mb-2.5 sm:mb-3"
          role="tablist"
          aria-label="Booking transfer options"
        >
          <div className="luxury-segmented-control inline-flex items-center p-1 sm:p-1.5 border border-white/20 bg-[#0B0E14]/95 backdrop-blur-2xl rounded-full shadow-2xl">
            {/* "One way" Button */}
            <button
              type="button"
              role="tab"
              aria-selected={mode === "transfer"}
              onClick={(e) => {
                e.preventDefault();
                setMode("transfer");
              }}
              className={`relative px-4 sm:px-6 py-1.5 sm:py-2.5 rounded-full text-[12px] sm:text-sm font-medium transition-colors duration-200 cursor-pointer select-none active:scale-[0.97] ${
                mode === "transfer"
                  ? "text-white font-semibold"
                  : "text-[#DDE8E7]/75 hover:text-white"
              }`}
            >
              {mode === "transfer" && (
                <motion.span
                  layoutId="bookingModeGlassPill"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.1 }
                      : { type: "spring", bounce: 0, duration: 0.38 }
                  }
                  className="absolute inset-0 rounded-full bg-white/[0.16] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_4px_14px_rgba(0,0,0,0.28)]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">One way transfer</span>
            </button>

            {/* "By the hour" Button */}
            <button
              type="button"
              role="tab"
              aria-selected={mode === "hourly"}
              onClick={(e) => {
                e.preventDefault();
                setMode("hourly");
              }}
              className={`relative px-4 sm:px-6 py-1.5 sm:py-2.5 rounded-full text-[12px] sm:text-sm font-medium transition-colors duration-200 cursor-pointer select-none active:scale-[0.97] ${
                mode === "hourly"
                  ? "text-white font-semibold"
                  : "text-[#DDE8E7]/75 hover:text-white"
              }`}
            >
              {mode === "hourly" && (
                <motion.span
                  layoutId="bookingModeGlassPill"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.1 }
                      : { type: "spring", bounce: 0, duration: 0.38 }
                  }
                  className="absolute inset-0 rounded-full bg-white/[0.16] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_4px_14px_rgba(0,0,0,0.28)]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">Hourly standby</span>
            </button>
          </div>
        </div>

        {/* 2. Main Apple Liquid Glass Booking Container */}
        <div className="luxury-glass-card p-2.5 sm:p-4 lg:p-5 text-[#F6F9F8] w-full">
          {/* Dynamic Input Grid: Compact 2-col Date/Time on mobile, fluid multi-column on desktop */}
          <form onSubmit={handleSubmit} className="w-full">
            <div className="grid grid-cols-2 lg:grid-cols-12 gap-2 sm:gap-3 items-end">
              {/* Column 1: 'Pickup location' */}
              <div ref={pickupRef} className={`col-span-2 sm:col-span-1 lg:col-span-3 relative ${pickupOpen ? "z-50" : "z-10"}`}>
                <div className="apple-glass-field rounded-[12px] sm:rounded-[14px] px-3 py-2 sm:px-3.5 sm:py-2.5">
                  <label
                    htmlFor="pickup-location-input"
                    className="block text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.12em] text-[#DDE8E7] font-semibold mb-0.5 sm:mb-1 text-left"
                  >
                    Pickup location
                  </label>
                  <div className="flex items-center gap-2 sm:gap-2.5">
                    <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-md bg-[#DDE8E7] text-[#1F4D3F] flex items-center justify-center shrink-0">
                      <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    </span>
                    <div className="relative flex-1 min-w-0 overflow-hidden">
                      {!pickup && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none select-none absolute inset-0 flex items-center overflow-hidden [mask-image:linear-gradient(to_right,black_0%,black_85%,transparent_100%)]"
                        >
                          <div className="pickup-placeholder-marquee text-white/65 text-[13px] sm:text-base leading-5 sm:leading-6 whitespace-nowrap">
                            <span className="pr-4">
                              Christchurch • Queenstown • Airport • Akaroa • Lake Tekapo •
                            </span>
                            <span className="pr-4">
                              Christchurch • Queenstown • Airport • Akaroa • Lake Tekapo •
                            </span>
                          </div>
                        </div>
                      )}
                      <input
                        id="pickup-location-input"
                        type="text"
                        value={pickup}
                        onChange={(e) => {
                          setPickup(e.target.value);
                          if (!pickupOpen) setPickupOpen(true);
                        }}
                        onFocus={() => {
                          setPickupOpen(true);
                          setDropoffOpen(false);
                          setDurationOpen(false);
                          setCalendarOpen(false);
                          setTimeOpen(false);
                        }}
                        placeholder=""
                        aria-label="Pickup location (Christchurch, Queenstown, Airport, Akaroa, Lake Tekapo)"
                        className="relative z-10 w-full bg-transparent text-white font-medium text-[13px] sm:text-base leading-5 sm:leading-6 focus:outline-none"
                        autoComplete="off"
                      />
                    </div>
                  </div>
                </div>

                {/* Pickup Suggestions Popover (Apple Liquid Glass + Anchored Spring) */}
                <AnimatePresence>
                {pickupOpen && (
                  <motion.div
                    {...applePopoverMotion}
                    data-lenis-prevent
                    className="apple-glass-popover origin-top sm:origin-bottom-left absolute left-0 right-0 top-[calc(100%+10px)] sm:top-auto sm:bottom-[calc(100%+12px)] sm:left-0 sm:right-auto sm:min-w-[340px] p-3 z-50 max-h-[280px] sm:max-h-64 overflow-y-auto overscroll-contain scrollbar-none"
                  >
                    <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#DDE8E7]/12 sm:border-none mb-1 sm:mb-0">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#DDE8E7]">
                        New Zealand Locations
                      </span>
                      <button
                        type="button"
                        onClick={() => setPickupOpen(false)}
                        className="sm:hidden p-1 rounded-full text-[#B7C8C4] hover:text-white cursor-pointer"
                        aria-label="Close"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-1">
                      {/* Featured First Option: Device GPS Current Location */}
                      <button
                        type="button"
                        onClick={handleUseCurrentLocation}
                        disabled={isLocating}
                        className="w-full text-left px-3 py-2.5 rounded-lg bg-[#1F4D3F]/35 hover:bg-[#1F4D3F]/55 border border-[#DDE8E7]/25 transition-colors cursor-pointer group flex items-start gap-2.5 mb-1.5 disabled:opacity-75"
                      >
                        {isLocating ? (
                          <Loader2 className="w-4 h-4 text-[#DDE8E7] mt-0.5 shrink-0 animate-spin" />
                        ) : (
                          <LocateFixed className="w-4 h-4 text-[#DDE8E7] mt-0.5 shrink-0 group-hover:scale-110 transition-transform" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-[#F6F9F8] truncate">
                            {isLocating ? "Pinpointing your location..." : "Use Current Location"}
                          </div>
                          <div className="text-xs text-[#B7C8C4] truncate">
                            {isLocating
                              ? "Accessing device GPS for effortless pickup"
                              : "Auto-fill your exact pickup address via GPS"}
                          </div>
                        </div>
                      </button>

                      {locationError && (
                        <p className="px-3 py-1.5 text-[11px] text-[#DDE8E7] bg-[#1F4D3F]/30 border border-[#DDE8E7]/20 rounded-lg mb-1.5">
                          {locationError}
                        </p>
                      )}

                      {filteredPickupLocations.length > 0 ? (
                        filteredPickupLocations.map((loc, idx) => {
                          const isSelected = pickup === loc.title;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setPickup(loc.title);
                                setPickupOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2.5 sm:py-2 rounded-lg hover:bg-[#DDE8E7]/10 transition-colors cursor-pointer group flex items-start gap-2.5 border ${
                                isSelected
                                  ? "border-[#DDE8E7]/45 bg-[#1F4D3F]/45 shadow-sm"
                                  : "border-transparent"
                              }`}
                            >
                              {loc.type === "airport" ? (
                                <Plane className="w-4 h-4 text-[#DDE8E7] mt-0.5 shrink-0" />
                              ) : loc.type === "hotel" ? (
                                <Building2 className="w-4 h-4 text-[#DDE8E7] mt-0.5 shrink-0" />
                              ) : (
                                <MapPin className="w-4 h-4 text-[#DDE8E7] mt-0.5 shrink-0" />
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="text-sm font-medium text-[#F6F9F8] truncate">
                                  {loc.title}
                                </div>
                                <div className="text-xs text-[#9EB0AC] truncate">{loc.subtitle}</div>
                              </div>
                            </button>
                          );
                        })
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPickupOpen(false)}
                          className="w-full text-left px-3 py-2.5 sm:py-2 rounded-lg hover:bg-[#DDE8E7]/10 text-xs text-[#B7C8C4] cursor-pointer"
                        >
                          Use address: <span className="text-[#F6F9F8] font-medium">&quot;{pickup}&quot;</span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}
                </AnimatePresence>
              </div>

              {/* Column 2: In "One way" mode: 'Drop-off location'; in "By the hour" mode: 'Duration' */}
              {mode === "transfer" ? (
                <div ref={dropoffRef} className={`col-span-2 sm:col-span-1 lg:col-span-3 relative ${dropoffOpen ? "z-50" : "z-10"}`}>
                  <div className="apple-glass-field rounded-[12px] sm:rounded-[14px] px-3 py-2 sm:px-3.5 sm:py-2.5">
                    <label
                      htmlFor="dropoff-location-input"
                      className="block text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.12em] text-[#DDE8E7] font-semibold mb-0.5 sm:mb-1 text-left"
                    >
                      Drop-off location
                    </label>
                    <div className="flex items-center gap-2 sm:gap-2.5">
                      <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-md bg-[#DDE8E7] text-[#1F4D3F] flex items-center justify-center shrink-0">
                        <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </span>
                      <input
                        id="dropoff-location-input"
                        type="text"
                        value={dropoff}
                        onChange={(e) => {
                          setDropoff(e.target.value);
                          if (!dropoffOpen) setDropoffOpen(true);
                        }}
                        onFocus={() => {
                          setDropoffOpen(true);
                          setPickupOpen(false);
                          setDurationOpen(false);
                          setCalendarOpen(false);
                          setTimeOpen(false);
                        }}
                        placeholder="Where would you like to journey?"
                        className="w-full bg-transparent text-white font-medium placeholder-white/65 text-[13px] sm:text-base leading-5 sm:leading-6 focus:outline-none"
                        autoComplete="off"
                      />
                    </div>
                  </div>

                  {/* Drop-off Suggestions Popover */}
                  <AnimatePresence>
                  {dropoffOpen && (
                    <motion.div
                      {...applePopoverMotion}
                      data-lenis-prevent
                      className="apple-glass-popover origin-top sm:origin-bottom-left absolute left-0 right-0 top-[calc(100%+10px)] sm:top-auto sm:bottom-[calc(100%+12px)] sm:left-0 sm:right-auto sm:min-w-[340px] p-3 z-50 max-h-[280px] sm:max-h-64 overflow-y-auto overscroll-contain scrollbar-none"
                    >
                      <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#DDE8E7]/12 sm:border-none mb-1 sm:mb-0">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#DDE8E7]">
                          Suggested Destination
                        </span>
                        <button
                          type="button"
                          onClick={() => setDropoffOpen(false)}
                          className="sm:hidden p-1 rounded-full text-[#B7C8C4] hover:text-white cursor-pointer"
                          aria-label="Close"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="space-y-1">
                        {filteredDropoffLocations.length > 0 ? (
                          filteredDropoffLocations.map((loc, idx) => {
                            const isSelected = dropoff === loc.title;
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  setDropoff(loc.title);
                                  setDropoffOpen(false);
                                }}
                                className={`w-full text-left px-3 py-2.5 sm:py-2 rounded-lg hover:bg-[#DDE8E7]/10 transition-colors cursor-pointer group flex items-start gap-2.5 border ${
                                  isSelected
                                    ? "border-[#DDE8E7]/45 bg-[#1F4D3F]/45 shadow-sm"
                                    : "border-transparent"
                                }`}
                              >
                                {loc.type === "airport" ? (
                                  <Plane className="w-4 h-4 text-[#DDE8E7] mt-0.5 shrink-0" />
                                ) : loc.type === "hotel" ? (
                                  <Building2 className="w-4 h-4 text-[#DDE8E7] mt-0.5 shrink-0" />
                                ) : (
                                  <MapPin className="w-4 h-4 text-[#DDE8E7] mt-0.5 shrink-0" />
                                )}
                                <div className="min-w-0 flex-1">
                                  <div className="text-sm font-medium text-[#F6F9F8] truncate">
                                    {loc.title}
                                  </div>
                                  <div className="text-xs text-[#9EB0AC] truncate">{loc.subtitle}</div>
                                </div>
                              </button>
                            );
                          })
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDropoffOpen(false)}
                            className="w-full text-left px-3 py-2.5 sm:py-2 rounded-lg hover:bg-[#DDE8E7]/10 text-xs text-[#B7C8C4] cursor-pointer"
                          >
                            Use destination: <span className="text-[#F6F9F8] font-medium">&quot;{dropoff}&quot;</span>
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}
                  </AnimatePresence>
                </div>
              ) : (
                <div ref={durationRef} className={`col-span-2 sm:col-span-1 lg:col-span-3 relative ${durationOpen ? "z-50" : "z-10"}`}>
                  <div
                    onClick={() => {
                      setDurationOpen(!durationOpen);
                      setPickupOpen(false);
                      setDropoffOpen(false);
                      setCalendarOpen(false);
                      setTimeOpen(false);
                    }}
                    className="apple-glass-field rounded-[12px] sm:rounded-[14px] px-3 py-2 sm:px-3.5 sm:py-2.5 cursor-pointer"
                  >
                    <label className="block text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.12em] text-[#DDE8E7] font-semibold mb-0.5 sm:mb-1 text-left cursor-pointer">
                      Charter duration
                    </label>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 sm:gap-2.5 truncate">
                        <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-md bg-[#DDE8E7] text-[#1F4D3F] flex items-center justify-center shrink-0">
                          <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        </span>
                        <span className="text-white text-[13px] sm:text-base leading-5 sm:leading-6 font-medium truncate">
                          {duration}
                        </span>
                      </div>
                      {durationOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#DDE8E7] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#DDE8E7] shrink-0" />
                      )}
                    </div>
                  </div>

                  {/* Duration Popover */}
                  <AnimatePresence>
                  {durationOpen && (
                    <motion.div
                      {...applePopoverMotion}
                      data-lenis-prevent
                      className="apple-glass-popover origin-top sm:origin-bottom-left absolute left-0 right-0 top-[calc(100%+10px)] sm:top-auto sm:bottom-[calc(100%+12px)] sm:left-0 sm:right-auto sm:w-72 p-3 z-50 max-h-[260px] sm:max-h-60 overflow-y-auto overscroll-contain scrollbar-none"
                    >
                      <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#DDE8E7]/12 sm:border-none mb-1 sm:mb-0">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#DDE8E7]">
                          Select Duration
                        </span>
                        <button
                          type="button"
                          onClick={() => setDurationOpen(false)}
                          className="sm:hidden p-1 rounded-full text-[#B7C8C4] hover:text-white cursor-pointer"
                          aria-label="Close"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="space-y-1">
                        {DURATION_OPTIONS.map((opt) => {
                          const isSelected = duration === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                setDuration(opt);
                                setDurationOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2.5 sm:py-2 rounded-lg text-sm flex items-center justify-between transition-colors cursor-pointer border ${
                                isSelected
                                  ? "bg-[#1F4D3F] text-[#F6F9F8] border-[#DDE8E7]/35 font-medium"
                                  : "text-[#F6F9F8] hover:bg-[#DDE8E7]/10 border-transparent"
                              }`}
                            >
                              <span className="truncate">{opt}</span>
                              {isSelected && <Check className="w-4 h-4 text-[#DDE8E7] shrink-0 ml-2" />}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                  </AnimatePresence>
                </div>
              )}

              {/* Column 3: 'Date' selector with interactive calendar popover */}
              <div ref={dateRef} className={`col-span-1 lg:col-span-2 relative ${calendarOpen ? "z-50" : "z-10"}`}>
                <div
                  onClick={() => {
                    setCalendarOpen(!calendarOpen);
                    setPickupOpen(false);
                    setDropoffOpen(false);
                    setDurationOpen(false);
                    setTimeOpen(false);
                  }}
                  className="apple-glass-field rounded-[12px] sm:rounded-[14px] px-2.5 py-2 sm:px-3.5 sm:py-2.5 cursor-pointer"
                >
                  <label className="block text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.12em] text-[#DDE8E7] font-semibold mb-0.5 sm:mb-1 text-left cursor-pointer">
                    Ride date
                  </label>
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
                      <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-md bg-[#DDE8E7] text-[#1F4D3F] flex items-center justify-center shrink-0">
                        <CalendarIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </span>
                      <span className="text-white text-[12.5px] sm:text-base leading-5 sm:leading-6 font-medium truncate">
                        {formattedDate}
                      </span>
                    </div>
                    {calendarOpen ? (
                      <ChevronUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#DDE8E7] shrink-0" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#DDE8E7] shrink-0" />
                    )}
                  </div>
                </div>

                {/* Calendar Popover */}
                <AnimatePresence>
                {calendarOpen && (
                  <motion.div
                    {...applePopoverMotion}
                    data-lenis-prevent
                    className="apple-glass-popover origin-bottom-left absolute left-0 bottom-[calc(100%+10px)] sm:bottom-[calc(100%+12px)] w-[min(calc(100vw-48px),320px)] sm:w-80 p-3.5 sm:p-4 z-50"
                  >
                    <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#DDE8E7]/12 sm:border-none">
                      <span className="text-sm font-semibold text-[#F6F9F8]">
                        {MONTH_NAMES[calMonth]} {calYear}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={prevMonth}
                          disabled={isCurrentOrPastMonth}
                          className="p-1.5 rounded-lg text-[#9EB0AC] hover:text-white hover:bg-[#DDE8E7]/10 cursor-pointer transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                          aria-label="Previous month"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={nextMonth}
                          className="p-1.5 rounded-lg text-[#9EB0AC] hover:text-white hover:bg-[#DDE8E7]/10 cursor-pointer transition-colors"
                          aria-label="Next month"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setCalendarOpen(false)}
                          className="sm:hidden p-1.5 rounded-lg text-[#9EB0AC] hover:text-white ml-1 cursor-pointer"
                          aria-label="Close"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-center mb-2">
                      {DAYS_OF_WEEK.map((d) => (
                        <span key={d} className="text-xs font-medium text-[#9EB0AC]">
                          {d}
                        </span>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-center">
                      {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                        <span
                          key={`prev-${i}`}
                          className="h-9 sm:h-8 flex items-center justify-center text-xs text-[#9EB0AC]/25 select-none"
                        >
                          {daysInPrevMonth - firstDayOfMonth + i + 1}
                        </span>
                      ))}

                      {Array.from({ length: daysInMonth }).map((_, i) => {
                        const dayNumber = i + 1;
                        const cellDate = new Date(calYear, calMonth, dayNumber);
                        const isPastDay = cellDate < todayStart;
                        const isSelected =
                          selectedDate.getDate() === dayNumber &&
                          selectedDate.getMonth() === calMonth &&
                          selectedDate.getFullYear() === calYear;

                        return (
                          <button
                            key={`day-${dayNumber}`}
                            type="button"
                            disabled={isPastDay}
                            onClick={() => handleSelectDay(dayNumber)}
                            className={`h-9 sm:h-8 rounded-lg text-xs font-medium flex items-center justify-center transition-colors ${
                              isPastDay
                                ? "text-[#9EB0AC]/25 cursor-not-allowed border border-transparent"
                                : isSelected
                                ? "bg-[#DDE8E7] text-[#141C1A] font-semibold border border-[#DDE8E7] cursor-pointer"
                                : "text-[#F6F9F8] hover:bg-[#DDE8E7]/12 border border-transparent cursor-pointer"
                            }`}
                          >
                            {dayNumber}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
                </AnimatePresence>
              </div>

              {/* Column 4: 'Pickup time' selector */}
              <div ref={timeRef} className={`col-span-1 lg:col-span-2 relative ${timeOpen ? "z-50" : "z-10"}`}>
                <div
                  onClick={() => {
                    setTimeOpen(!timeOpen);
                    setPickupOpen(false);
                    setDropoffOpen(false);
                    setDurationOpen(false);
                    setCalendarOpen(false);
                  }}
                  className="apple-glass-field rounded-[12px] sm:rounded-[14px] px-2.5 py-2 sm:px-3.5 sm:py-2.5 cursor-pointer"
                >
                  <label className="block text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.12em] text-[#DDE8E7] font-semibold mb-0.5 sm:mb-1 text-left cursor-pointer">
                    Pickup time
                  </label>
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
                      <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-md bg-[#DDE8E7] text-[#1F4D3F] flex items-center justify-center shrink-0">
                        <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </span>
                      <span
                        className={`text-[12.5px] sm:text-base leading-5 sm:leading-6 truncate ${
                          pickupTime ? "text-white font-medium" : "text-white/65"
                        }`}
                      >
                        {pickupTime || "Choose time"}
                      </span>
                    </div>
                    {timeOpen ? (
                      <ChevronUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#DDE8E7] shrink-0" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#DDE8E7] shrink-0" />
                    )}
                  </div>
                </div>

                {/* Time Selection Popover */}
                <AnimatePresence>
                {timeOpen && (
                  <motion.div
                    {...applePopoverMotion}
                    data-lenis-prevent
                    className="apple-glass-popover origin-bottom-right sm:origin-bottom-left absolute right-0 sm:left-0 sm:right-auto bottom-[calc(100%+10px)] sm:bottom-[calc(100%+12px)] w-[min(calc(100vw-48px),240px)] sm:w-56 p-3 z-50 max-h-[260px] sm:max-h-60 overflow-y-auto overscroll-contain scrollbar-none"
                  >
                    <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#DDE8E7]/12 sm:border-none mb-1 sm:mb-0">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#DDE8E7]">
                        Select Pickup Time
                      </span>
                      <button
                        type="button"
                        onClick={() => setTimeOpen(false)}
                        className="sm:hidden p-1 rounded-full text-[#B7C8C4] hover:text-white cursor-pointer"
                        aria-label="Close"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-1">
                      {pickupTime && (
                        <button
                          type="button"
                          onClick={() => {
                            setPickupTime("");
                            setTimeOpen(false);
                          }}
                          className="w-full text-left px-3 py-1.5 rounded-lg text-xs text-[#9EB0AC] hover:text-white hover:bg-[#DDE8E7]/10 transition-colors cursor-pointer border border-transparent mb-1"
                        >
                          Clear time (Choose time)
                        </button>
                      )}
                      {TIME_OPTIONS.map((t) => {
                        const isSelected = pickupTime === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => {
                              setPickupTime(t);
                              setTimeOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2.5 sm:py-2 rounded-lg text-sm flex items-center justify-between transition-colors cursor-pointer border ${
                              isSelected
                                ? "bg-[#1F4D3F] text-[#F6F9F8] border-[#DDE8E7]/35 font-medium"
                                : "text-[#F6F9F8] hover:bg-[#DDE8E7]/10 border-transparent"
                            }`}
                          >
                            <span>{t}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-[#DDE8E7] shrink-0 ml-2" />}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
                </AnimatePresence>
              </div>

              {/* Action Button: Pale Ice Sage (#DDE8E7) Idle -> Deep Forest Green (#1F4D3F) Hover */}
              <div className="col-span-2 lg:col-span-2 flex items-end pt-0.5 lg:pt-0">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-[46px] sm:h-[52px] min-h-[46px] sm:min-h-[48px] px-5 rounded-full bg-[#DDE8E7] hover:bg-[#1F4D3F] text-[#1F4D3F] hover:text-white font-semibold text-sm flex items-center justify-center gap-2 focus-visible:ring-2 focus-visible:ring-[#DDE8E7] transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] disabled:opacity-75 cursor-pointer whitespace-nowrap"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-[#1F4D3F]/30 border-t-[#1F4D3F] rounded-full animate-spin shrink-0" />
                  ) : (
                    <>
                      <span className="whitespace-nowrap">Reserve a Chauffeur</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Interactive Book Now Modal rendered via Portal with pre-filled inputs (lazy-loaded on open) */}
      {bookModalOpen && (
        <BookRideModal
          isOpen={bookModalOpen}
          onClose={() => setBookModalOpen(false)}
          initialValues={modalInitialValues}
        />
      )}
    </>
  );
}
