"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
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
import { BookRideModal } from "@/components/ui/BookRideModal";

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
          ? "Hourly & By-the-Hour Hire"
          : pickup.toLowerCase().includes("airport") || dropoff.toLowerCase().includes("airport")
          ? "Airport Transfer (Flight Tracked)"
          : "City-to-City Long Distance",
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
          className="flex items-center justify-center sm:justify-start gap-2 mb-3"
          role="tablist"
          aria-label="Booking transfer options"
        >
          <div className="luxury-segmented-control inline-flex items-center p-1.5 border border-white/20 bg-[#0B0E14]/95 backdrop-blur-2xl rounded-full shadow-2xl">
            {/* "One way" Button */}
            <button
              type="button"
              role="tab"
              aria-selected={mode === "transfer"}
              onClick={(e) => {
                e.preventDefault();
                setMode("transfer");
              }}
              className={`px-5 sm:px-6 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer select-none ${
                mode === "transfer"
                  ? "bg-[#1A222E] text-white border border-white/25 shadow-md shadow-black/60 font-semibold"
                  : "text-[#94A3B8] hover:text-white hover:bg-white/10 border border-transparent"
              }`}
            >
              One way transfer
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
              className={`px-5 sm:px-6 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer select-none ${
                mode === "hourly"
                  ? "bg-[#1A222E] text-white border border-white/25 shadow-md shadow-black/60 font-semibold"
                  : "text-[#94A3B8] hover:text-white hover:bg-white/10 border border-transparent"
              }`}
            >
              Hourly standby
            </button>
          </div>
        </div>

        {/* 2. Main Luxury Glassmorphic Booking Container (High Opacity for maximum contrast & readability) */}
        <div className="luxury-glass-card bg-[#0B0E14]/95 backdrop-blur-3xl border border-white/20 shadow-[0_24px_70px_-10px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,255,255,0.12)] rounded-2xl p-4 sm:p-5 lg:p-6 text-white w-full transition-all duration-300">
          {/* Dynamic Input Grid: Cleanly stacked on mobile, fluid multi-column on desktop */}
          <form onSubmit={handleSubmit} className="w-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 lg:gap-3.5 items-end">
              {/* Column 1: 'Pickup location' */}
              <div ref={pickupRef} className={`col-span-1 lg:col-span-3 relative ${pickupOpen ? "z-50" : "z-10"}`}>
                <div className="bg-[#131922]/90 hover:bg-[#1A222E]/95 focus-within:bg-[#1A222E] focus-within:ring-1 focus-within:ring-[#C5A059] focus-within:border-[#C5A059]/50 border border-white/15 hover:border-white/25 rounded-xl px-3.5 py-2.5 transition-all shadow-inner shadow-black/20">
                  <label
                    htmlFor="pickup-location-input"
                    className="block text-[11px] uppercase tracking-wider text-[#A0AEC0] font-semibold mb-1 text-left"
                  >
                    Pickup location
                  </label>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#C5A059] shrink-0" />
                    <div className="relative flex-1 min-w-0 overflow-hidden">
                      {!pickup && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none select-none absolute inset-0 flex items-center overflow-hidden [mask-image:linear-gradient(to_right,black_0%,black_85%,transparent_100%)]"
                        >
                          <div className="pickup-placeholder-marquee text-white/45 text-sm sm:text-base leading-6 whitespace-nowrap">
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
                        className="relative z-10 w-full bg-transparent text-white text-sm sm:text-base leading-6 focus:outline-none"
                        autoComplete="off"
                      />
                    </div>
                  </div>
                </div>

                {/* Pickup Suggestions Popover */}
                {pickupOpen && (
                  <div
                    data-lenis-prevent
                    className="absolute left-0 right-0 top-[calc(100%+8px)] sm:top-auto sm:bottom-[calc(100%+10px)] sm:left-0 sm:right-auto sm:min-w-[340px] bg-[#0D121B] sm:bg-[#131922] border border-white/20 rounded-xl p-3 z-50 max-h-[280px] sm:max-h-64 overflow-y-auto overscroll-contain scrollbar-none shadow-[0_20px_50px_rgba(0,0,0,0.9)]"
                  >
                    <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/10 sm:border-none mb-1 sm:mb-0">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#C5A059]">
                        New Zealand Locations
                      </span>
                      <button
                        type="button"
                        onClick={() => setPickupOpen(false)}
                        className="sm:hidden p-1 rounded-full text-white/60 hover:text-white cursor-pointer"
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
                        className="w-full text-left px-3 py-2.5 rounded-lg bg-[#C5A059]/10 hover:bg-[#C5A059]/20 border border-[#C5A059]/30 transition-colors cursor-pointer group flex items-start gap-2.5 mb-1.5 disabled:opacity-75"
                      >
                        {isLocating ? (
                          <Loader2 className="w-4 h-4 text-[#C5A059] mt-0.5 shrink-0 animate-spin" />
                        ) : (
                          <LocateFixed className="w-4 h-4 text-[#C5A059] mt-0.5 shrink-0 group-hover:scale-110 transition-transform" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-[#F4E8D1] truncate">
                            {isLocating ? "Pinpointing your location..." : "Use Current Location"}
                          </div>
                          <div className="text-xs text-[#C5A059]/90 truncate">
                            {isLocating
                              ? "Accessing device GPS for effortless pickup"
                              : "Auto-fill your exact pickup address via GPS"}
                          </div>
                        </div>
                      </button>

                      {locationError && (
                        <p className="px-3 py-1.5 text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-500/20 rounded-lg mb-1.5">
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
                              className={`w-full text-left px-3 py-2.5 sm:py-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer group flex items-start gap-2.5 border ${
                                isSelected
                                  ? "border-[#0F63BD] bg-[#0F63BD]/20 shadow-sm"
                                  : "border-transparent"
                              }`}
                            >
                              {loc.type === "airport" ? (
                                <Plane className="w-4 h-4 text-[#AECFF3] mt-0.5 shrink-0" />
                              ) : loc.type === "hotel" ? (
                                <Building2 className="w-4 h-4 text-[#C5A059] mt-0.5 shrink-0" />
                              ) : (
                                <MapPin className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="text-sm font-medium text-white group-hover:text-white transition-colors truncate">
                                  {loc.title}
                                </div>
                                <div className="text-xs text-[#94A3B8] truncate">{loc.subtitle}</div>
                              </div>
                            </button>
                          );
                        })
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPickupOpen(false)}
                          className="w-full text-left px-3 py-2.5 sm:py-2 rounded-lg hover:bg-white/10 text-xs text-neutral-300 cursor-pointer"
                        >
                          Use address: <span className="text-white font-medium">&quot;{pickup}&quot;</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Column 2: In "One way" mode: 'Drop-off location'; in "By the hour" mode: 'Duration' */}
              {mode === "transfer" ? (
                <div ref={dropoffRef} className={`col-span-1 lg:col-span-3 relative ${dropoffOpen ? "z-50" : "z-10"}`}>
                  <div className="bg-[#131922]/90 hover:bg-[#1A222E]/95 focus-within:bg-[#1A222E] focus-within:ring-1 focus-within:ring-[#C5A059] focus-within:border-[#C5A059]/50 border border-white/15 hover:border-white/25 rounded-xl px-3.5 py-2.5 transition-all shadow-inner shadow-black/20">
                    <label
                      htmlFor="dropoff-location-input"
                      className="block text-[11px] uppercase tracking-wider text-[#A0AEC0] font-semibold mb-1 text-left"
                    >
                      Drop-off location
                    </label>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#AECFF3] shrink-0" />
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
                        className="w-full bg-transparent text-white placeholder-white/45 text-sm sm:text-base leading-6 focus:outline-none"
                        autoComplete="off"
                      />
                    </div>
                  </div>

                  {/* Drop-off Suggestions Popover */}
                  {dropoffOpen && (
                    <div
                      data-lenis-prevent
                      className="absolute left-0 right-0 top-[calc(100%+8px)] sm:top-auto sm:bottom-[calc(100%+10px)] sm:left-0 sm:right-auto sm:min-w-[340px] bg-[#0D121B] sm:bg-[#131922] border border-white/20 rounded-xl p-3 z-50 max-h-[280px] sm:max-h-64 overflow-y-auto overscroll-contain scrollbar-none shadow-[0_20px_50px_rgba(0,0,0,0.9)]"
                    >
                      <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/10 sm:border-none mb-1 sm:mb-0">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#C5A059]">
                          Suggested Destination
                        </span>
                        <button
                          type="button"
                          onClick={() => setDropoffOpen(false)}
                          className="sm:hidden p-1 rounded-full text-white/60 hover:text-white cursor-pointer"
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
                                className={`w-full text-left px-3 py-2.5 sm:py-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer group flex items-start gap-2.5 border ${
                                  isSelected
                                    ? "border-[#0F63BD] bg-[#0F63BD]/20 shadow-sm"
                                    : "border-transparent"
                                }`}
                              >
                                {loc.type === "airport" ? (
                                  <Plane className="w-4 h-4 text-[#AECFF3] mt-0.5 shrink-0" />
                                ) : loc.type === "hotel" ? (
                                  <Building2 className="w-4 h-4 text-[#C5A059] mt-0.5 shrink-0" />
                                ) : (
                                  <MapPin className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                                )}
                                <div className="min-w-0 flex-1">
                                  <div className="text-sm font-medium text-white group-hover:text-white transition-colors truncate">
                                    {loc.title}
                                  </div>
                                  <div className="text-xs text-[#94A3B8] truncate">{loc.subtitle}</div>
                                </div>
                              </button>
                            );
                          })
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDropoffOpen(false)}
                            className="w-full text-left px-3 py-2.5 sm:py-2 rounded-lg hover:bg-white/10 text-xs text-neutral-300 cursor-pointer"
                          >
                            Use destination: <span className="text-white font-medium">&quot;{dropoff}&quot;</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div ref={durationRef} className={`col-span-1 lg:col-span-3 relative ${durationOpen ? "z-50" : "z-10"}`}>
                  <div
                    onClick={() => {
                      setDurationOpen(!durationOpen);
                      setPickupOpen(false);
                      setDropoffOpen(false);
                      setCalendarOpen(false);
                      setTimeOpen(false);
                    }}
                    className="bg-[#131922]/90 hover:bg-[#1A222E]/95 focus-within:bg-[#1A222E] border border-white/15 hover:border-white/25 rounded-xl px-3.5 py-2.5 cursor-pointer transition-all shadow-inner shadow-black/20"
                  >
                    <label className="block text-[11px] uppercase tracking-wider text-[#A0AEC0] font-semibold mb-1 text-left cursor-pointer">
                      Charter duration
                    </label>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 truncate">
                        <Clock className="w-4 h-4 text-[#C5A059] shrink-0" />
                        <span className="text-white text-sm sm:text-base leading-6 font-normal truncate">
                          {duration}
                        </span>
                      </div>
                      {durationOpen ? (
                        <ChevronUp className="w-4 h-4 text-white/70 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-white/70 shrink-0" />
                      )}
                    </div>
                  </div>

                  {/* Duration Popover */}
                  {durationOpen && (
                    <div
                      data-lenis-prevent
                      className="absolute left-0 right-0 top-[calc(100%+8px)] sm:top-auto sm:bottom-[calc(100%+10px)] sm:left-0 sm:right-auto sm:w-72 bg-[#0D121B] sm:bg-[#131922] border border-white/20 rounded-xl p-3 z-50 max-h-[260px] sm:max-h-60 overflow-y-auto overscroll-contain scrollbar-none shadow-[0_20px_50px_rgba(0,0,0,0.9)]"
                    >
                      <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/10 sm:border-none mb-1 sm:mb-0">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#C5A059]">
                          Select Duration
                        </span>
                        <button
                          type="button"
                          onClick={() => setDurationOpen(false)}
                          className="sm:hidden p-1 rounded-full text-white/60 hover:text-white cursor-pointer"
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
                                  ? "bg-[#0F63BD] text-white border-[#0F63BD] font-medium shadow-md shadow-[#0F63BD]/25"
                                  : "text-white hover:bg-white/10 border-transparent"
                              }`}
                            >
                              <span className="truncate">{opt}</span>
                              {isSelected && <Check className="w-4 h-4 text-white shrink-0 ml-2" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Column 3: 'Date' selector with interactive calendar popover */}
              <div ref={dateRef} className={`col-span-1 sm:col-span-1 lg:col-span-2 relative ${calendarOpen ? "z-50" : "z-10"}`}>
                <div
                  onClick={() => {
                    setCalendarOpen(!calendarOpen);
                    setPickupOpen(false);
                    setDropoffOpen(false);
                    setDurationOpen(false);
                    setTimeOpen(false);
                  }}
                  className="bg-[#131922]/90 hover:bg-[#1A222E]/95 focus-within:bg-[#1A222E] border border-white/15 hover:border-white/25 rounded-xl px-3.5 py-2.5 cursor-pointer transition-all shadow-inner shadow-black/20"
                >
                  <label className="block text-[11px] uppercase tracking-wider text-[#A0AEC0] font-semibold mb-1 text-left cursor-pointer">
                    Ride date
                  </label>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 truncate">
                      <CalendarIcon className="w-4 h-4 text-[#C5A059] shrink-0" />
                      <span className="text-white text-sm sm:text-base leading-6 font-normal truncate">
                        {formattedDate}
                      </span>
                    </div>
                    {calendarOpen ? (
                      <ChevronUp className="w-4 h-4 text-white/70 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-white/70 shrink-0" />
                    )}
                  </div>
                </div>

                {/* Calendar Popover */}
                {calendarOpen && (
                  <div
                    data-lenis-prevent
                    className="absolute left-0 right-0 top-[calc(100%+8px)] sm:top-auto sm:bottom-[calc(100%+10px)] sm:left-0 sm:right-auto sm:w-80 bg-[#0D121B] sm:bg-[#131922] border border-white/20 rounded-xl p-4 z-50 shadow-[0_20px_50px_rgba(0,0,0,0.9)]"
                  >
                    <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/10 sm:border-none">
                      <span className="text-sm font-semibold text-white">
                        {MONTH_NAMES[calMonth]} {calYear}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={prevMonth}
                          disabled={isCurrentOrPastMonth}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 cursor-pointer transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                          aria-label="Previous month"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={nextMonth}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
                          aria-label="Next month"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setCalendarOpen(false)}
                          className="sm:hidden p-1.5 rounded-lg text-neutral-400 hover:text-white ml-1 cursor-pointer"
                          aria-label="Close"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-center mb-2">
                      {DAYS_OF_WEEK.map((d) => (
                        <span key={d} className="text-xs font-medium text-[#94A3B8]">
                          {d}
                        </span>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-center">
                      {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                        <span
                          key={`prev-${i}`}
                          className="h-9 sm:h-8 flex items-center justify-center text-xs text-white/20 select-none"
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
                            className={`h-9 sm:h-8 rounded-lg text-xs font-medium flex items-center justify-center transition-all ${
                              isPastDay
                                ? "text-white/20 cursor-not-allowed border border-transparent"
                                : isSelected
                                ? "bg-[#0F63BD] text-white font-semibold shadow-md shadow-[#0F63BD]/30 border border-[#0F63BD] cursor-pointer"
                                : "text-white hover:bg-white/10 border border-transparent cursor-pointer"
                            }`}
                          >
                            {dayNumber}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Column 4: 'Pickup time' selector */}
              <div ref={timeRef} className={`col-span-1 sm:col-span-1 lg:col-span-2 relative ${timeOpen ? "z-50" : "z-10"}`}>
                <div
                  onClick={() => {
                    setTimeOpen(!timeOpen);
                    setPickupOpen(false);
                    setDropoffOpen(false);
                    setDurationOpen(false);
                    setCalendarOpen(false);
                  }}
                  className="bg-[#131922]/90 hover:bg-[#1A222E]/95 focus-within:bg-[#1A222E] border border-white/15 hover:border-white/25 rounded-xl px-3.5 py-2.5 cursor-pointer transition-all shadow-inner shadow-black/20"
                >
                  <label className="block text-[11px] uppercase tracking-wider text-[#A0AEC0] font-semibold mb-1 text-left cursor-pointer">
                    Pickup time
                  </label>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 truncate">
                      <Clock className="w-4 h-4 text-[#C5A059] shrink-0" />
                      <span
                        className={`text-sm sm:text-base leading-6 truncate ${
                          pickupTime ? "text-white font-medium" : "text-white/45"
                        }`}
                      >
                        {pickupTime || "Choose time"}
                      </span>
                    </div>
                    {timeOpen ? (
                      <ChevronUp className="w-4 h-4 text-white/70 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-white/70 shrink-0" />
                    )}
                  </div>
                </div>

                {/* Time Selection Popover */}
                {timeOpen && (
                  <div
                    data-lenis-prevent
                    className="absolute left-0 right-0 bottom-[calc(100%+8px)] sm:bottom-[calc(100%+10px)] sm:left-0 sm:right-auto sm:w-56 bg-[#0D121B] sm:bg-[#131922] border border-white/20 rounded-xl p-3 z-50 max-h-[260px] sm:max-h-60 overflow-y-auto overscroll-contain scrollbar-none shadow-[0_20px_50px_rgba(0,0,0,0.9)]"
                  >
                    <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/10 sm:border-none mb-1 sm:mb-0">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#C5A059]">
                        Select Pickup Time
                      </span>
                      <button
                        type="button"
                        onClick={() => setTimeOpen(false)}
                        className="sm:hidden p-1 rounded-full text-white/60 hover:text-white cursor-pointer"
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
                          className="w-full text-left px-3 py-1.5 rounded-lg text-xs text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer border border-transparent mb-1"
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
                                ? "bg-[#0F63BD] text-white border-[#0F63BD] font-medium shadow-md shadow-[#0F63BD]/25"
                                : "text-white hover:bg-white/10 border-transparent"
                            }`}
                          >
                            <span>{t}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-white shrink-0 ml-2" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Button: Touch-friendly min-h-[48px] CTA */}
              <div className="col-span-1 sm:col-span-2 lg:col-span-2 flex items-end pt-1 lg:pt-0">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="luxury-btn-primary w-full h-[46px] min-h-[46px] sm:h-[48px] px-5 rounded-xl font-medium text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-[#0F63BD]/35 hover:shadow-[#0F63BD]/50 active:scale-[0.98] disabled:opacity-75 cursor-pointer whitespace-nowrap"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0" />
                  ) : (
                    <>
                      <span className="whitespace-nowrap">Reserve Ride</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Interactive Book Now Modal rendered via Portal with pre-filled inputs */}
      <BookRideModal
        isOpen={bookModalOpen}
        onClose={() => setBookModalOpen(false)}
        initialValues={modalInitialValues}
      />
    </>
  );
}
