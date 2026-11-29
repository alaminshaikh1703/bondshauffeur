"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { ArrowRight, Check, PhoneCall } from "lucide-react";
import { ESCAPE_SITE_URL, getEscapeDestinationUrl } from "@/config/site";

interface ForecastDay {
  label: string;
  dayName: string;
  windSpeed: string;
  windDirection: string;
  condition: string;
  seaState: string;
  temp: string;
  tide: string;
}

const FORECAST_DAYS: ForecastDay[] = [
  {
    label: "Today",
    dayName: "SAT",
    windSpeed: "moderate",
    windDirection: "NNE 5.0 m/s",
    condition: "partly cloudy",
    seaState: "slight",
    temp: "12°",
    tide: "0.575 M",
  },
  {
    label: "SUN",
    dayName: "SUN",
    windSpeed: "gentle",
    windDirection: "NE 4.2 m/s",
    condition: "clear skies",
    seaState: "calm",
    temp: "14°",
    tide: "0.520 M",
  },
  {
    label: "MON",
    dayName: "MON",
    windSpeed: "moderate",
    windDirection: "ENE 5.8 m/s",
    condition: "sunny intervals",
    seaState: "slight",
    temp: "13°",
    tide: "0.610 M",
  },
  {
    label: "TUE",
    dayName: "TUE",
    windSpeed: "fresh",
    windDirection: "N 7.1 m/s",
    condition: "overcast",
    seaState: "moderate",
    temp: "10°",
    tide: "0.740 M",
  },
  {
    label: "WED",
    dayName: "WED",
    windSpeed: "calm",
    windDirection: "NNW 3.2 m/s",
    condition: "clear sky",
    seaState: "glassy",
    temp: "15°",
    tide: "0.480 M",
  },
  {
    label: "THU",
    dayName: "THU",
    windSpeed: "light air",
    windDirection: "NW 3.9 m/s",
    condition: "high clouds",
    seaState: "calm",
    temp: "16°",
    tide: "0.510 M",
  },
  {
    label: "FRI",
    dayName: "FRI",
    windSpeed: "moderate",
    windDirection: "NNE 4.8 m/s",
    condition: "alpine breeze",
    seaState: "slight",
    temp: "14°",
    tide: "0.590 M",
  },
];

const TIMELINE_SLICES = [
  { time: "00:00", icon: "moon" },
  { time: "03:00", icon: "moon" },
  { time: "06:00", icon: "cloud" },
  { time: "09:00", icon: "cloud-sun" },
  { time: "12:00", icon: "sun" },
  { time: "15:00", icon: "cloud-sun" },
  { time: "18:00", icon: "cloud" },
  { time: "21:00", icon: "cloud-moon" },
];

export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [activeHourIdx, setActiveHourIdx] = useState(7); // default 21:00
  const [liveTemp, setLiveTemp] = useState<string>("12°");

  // Dynamic live date information
  const [dateInfo, setDateInfo] = useState({
    year: "2026",
    weekday: "Saturday",
    dayOrdinal: "28th",
    month: "November",
  });

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const updateMedia = () => setIsDesktop(mq.matches);
    updateMedia();
    mq.addEventListener("change", updateMedia);
    return () => mq.removeEventListener("change", updateMedia);
  }, []);

  useEffect(() => {
    const now = new Date();
    const nzDateParts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Pacific/Auckland",
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long",
    }).formatToParts(now);

    const year = nzDateParts.find((p) => p.type === "year")?.value || "2026";
    const weekday = nzDateParts.find((p) => p.type === "weekday")?.value || "Saturday";
    const month = nzDateParts.find((p) => p.type === "month")?.value || "November";
    const dayNum = parseInt(nzDateParts.find((p) => p.type === "day")?.value || "28", 10);

    const suffix =
      dayNum > 3 && dayNum < 21
        ? "th"
        : ["th", "st", "nd", "rd", "th", "th", "th", "th", "th", "th"][dayNum % 10] || "th";

    setDateInfo({
      year,
      weekday,
      dayOrdinal: `${dayNum}${suffix}`,
      month,
    });

    // Fetch real-time South Island temperature
    fetch("https://api.open-meteo.com/v1/forecast?latitude=-43.5321&longitude=172.6362&current=temperature_2m")
      .then((res) => res.json())
      .then((data) => {
        if (data?.current?.temperature_2m !== undefined) {
          setLiveTemp(`${Math.round(data.current.temperature_2m)}°`);
        }
      })
      .catch(() => {});
  }, []);

  // Scroll-linked choreography:
  // Progress 0 = footer locks full screen showing ONLY full-bleed clear bg image + left info
  // Progress 0 -> 1 = right panel slides smoothly from right (100%) to left (0%), while bg image pans subtly left
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 34,
    mass: 0.18,
  });

  const rightPanelX = useTransform(smoothProgress, [0, 1], ["100%", "0%"]);
  const bgPanX = useTransform(smoothProgress, [0, 1], ["0%", "-14%"]);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setSubscribed(true);
      setEmailInput("");
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  const activeForecast = FORECAST_DAYS[activeDayIdx] || FORECAST_DAYS[0];
  const displayedTemp = activeDayIdx === 0 ? liveTemp : activeForecast.temp;

  return (
    <footer
      ref={footerRef}
      id="footer"
      className="relative w-full font-sans lg:h-[220vh] bg-[#0B0E14]"
    >
      {/* Sticky Full-Screen Stage on Desktop; Natural Stack on Mobile/Tablet */}
      <div className="relative w-full lg:sticky lg:top-0 lg:h-screen lg:overflow-hidden flex flex-col lg:block">
        {/* ============================================================== */}
        {/* FULL-SCREEN CLEAR BACKGROUND IMAGE (NO BLACK SHADOW OVERLAY)   */}
        {/* ============================================================== */}
        <div className="relative lg:absolute lg:inset-0 w-full min-h-[640px] lg:min-h-0 lg:h-full overflow-hidden">
          <motion.div
            style={isDesktop ? { x: bgPanX } : undefined}
            className="absolute inset-y-0 left-0 w-full lg:w-[118%] h-full will-change-transform"
          >
            <img
              src="/travel8.jpg"
              alt="Bond Chauffeur South Island Coastline"
              className="w-full h-full object-cover object-center pointer-events-none select-none"
            />
          </motion.div>

          {/* ============================================================ */}
          {/* LEFT INFORMATION OVERLAY (Anchored on Left Half Over Image)  */}
          {/* ============================================================ */}
          <div className="relative z-10 w-full lg:w-1/2 h-full flex flex-col justify-between p-6 sm:p-10 lg:py-10 lg:px-12 xl:py-12 xl:px-16 text-white [text-shadow:0_1px_12px_rgba(0,0,0,0.38)]">
            {/* Top: Brand Header & Private Dispatch Subscription */}
            <div className="space-y-5">
              <Link
                href="/"
                aria-label="Bond Chauffeur Homepage"
                className="inline-flex items-center gap-3 group focus:outline-none w-max"
              >
                <svg
                  viewBox="0 0 250 150"
                  className="h-6 sm:h-7 w-auto fill-current text-white group-hover:opacity-85 transition-opacity shrink-0 drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)]"
                  xmlns="http://www.w3.org/2000/svg"
                  preserveAspectRatio="xMidYMid meet"
                  aria-hidden="true"
                >
                  <path d="M0 0 L173 0 L221 48 L197 72 L246 122 L222 148 L208 148 L231 124 L124 124 L74 74 L183 74 L207 49 L48 48 Z" />
                </svg>
                <span className="text-2xl sm:text-3xl font-serif tracking-tight text-white group-hover:opacity-85 transition-opacity leading-none">
                  Bond Chauffeur
                </span>
              </Link>

              {/* PRIVATE DISPATCH */}
              <div className="space-y-2 pt-1">
                <span className="text-[11px] font-medium uppercase tracking-[0.25em] text-white/90">
                  PRIVATE DISPATCH
                </span>
                <h3 className="text-xl sm:text-2xl xl:text-[28px] font-serif text-white font-normal leading-snug">
                  The Bond Journal
                </h3>
                <p className="text-xs sm:text-sm text-white/90 font-light max-w-lg leading-relaxed">
                  Receive confidential briefings, flight route updates, and regional expedition previews directly to your inbox.
                </p>

                <form onSubmit={handleSubscribe} className="pt-2.5 max-w-md">
                  <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="Enter your confidential email"
                      required
                      className="flex-1 bg-white/15 backdrop-blur-md border border-white/40 rounded-none px-4 py-3 text-sm text-white placeholder:text-white/80 focus:outline-none focus:border-white transition-colors"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 bg-[#FDFAF5] hover:bg-white text-black font-medium text-xs tracking-wider uppercase px-6 py-3 rounded-none transition-all hover:scale-[1.01] active:scale-[0.99] shrink-0 [text-shadow:none]"
                    >
                      <span>{subscribed ? "Subscribed" : "JOIN DISPATCH"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {subscribed && (
                    <p className="text-xs text-emerald-200 flex items-center gap-1.5 mt-2 animate-fadeIn">
                      <Check className="w-3.5 h-3.5" /> Thank you. Your dispatch subscription is confirmed.
                    </p>
                  )}
                </form>
              </div>
            </div>

            {/* Middle: Services & Fleet + Top Destinations + Concierge Hotline */}
            <div className="space-y-5 pt-6 lg:pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-lg">
                {/* SERVICES & FLEET */}
                <div className="space-y-2.5">
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white pb-1.5 border-b border-white/35">
                    SERVICES &amp; FLEET
                  </h4>
                  <ul className="space-y-1.5">
                    <li>
                      <Link
                        href="/chauffeur-service/"
                        className="text-xs sm:text-[13px] text-white/95 hover:text-white transition-colors"
                      >
                        Chauffeur Service
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/airport-transfer/"
                        className="text-xs sm:text-[13px] text-white/95 hover:text-white transition-colors"
                      >
                        Airport Transfers
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/city-to-city/"
                        className="text-xs sm:text-[13px] text-white/95 hover:text-white transition-colors"
                      >
                        City-to-City Long Distance
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/car-service/"
                        className="text-xs sm:text-[13px] text-white/95 hover:text-white transition-colors"
                      >
                        Hourly As-Directed Charter
                      </Link>
                    </li>
                  </ul>
                </div>

                {/* TOP DESTINATIONS */}
                <div className="space-y-2.5">
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white pb-1.5 border-b border-white/35">
                    TOP DESTINATIONS
                  </h4>
                  <ul className="space-y-1.5">
                    <li>
                      <a
                        href={getEscapeDestinationUrl("christchurch")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs sm:text-[13px] text-white/95 hover:text-white transition-colors"
                      >
                        Christchurch &amp; Canterbury
                      </a>
                    </li>
                    <li>
                      <a
                        href={getEscapeDestinationUrl("queenstown")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs sm:text-[13px] text-white/95 hover:text-white transition-colors"
                      >
                        Queenstown &amp; Southern Alps
                      </a>
                    </li>
                    <li>
                      <a
                        href={ESCAPE_SITE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs sm:text-[13px] text-white/95 hover:text-white transition-colors"
                      >
                        Bond Escape — All Destinations ↗
                      </a>
                    </li>
                  </ul>
                </div>
              </div>

              {/* DIRECT 24/7 CONCIERGE HOTLINE */}
              <div className="p-3.5 sm:p-4 rounded-none bg-white/10 border border-white/35 backdrop-blur-md max-w-lg">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white mb-1.5">
                  <PhoneCall className="w-3.5 h-3.5 text-[#E8C882]" />
                  <span>DIRECT 24/7 CONCIERGE HOTLINE</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-white/95">
                  <a href="tel:+6434428888" className="hover:text-white font-mono">
                    +64 (03) 442 8888 (South Island)
                  </a>
                  <a href="mailto:dispatch@bondchauffeur.co.nz" className="hover:text-white">
                    dispatch@bondchauffeur.co.nz
                  </a>
                </div>
              </div>
            </div>

            {/* Bottom Row: Copyright & Social Channels */}
            <div className="pt-5 mt-6 lg:mt-0 border-t border-white/30 flex flex-wrap items-center justify-between gap-4 text-xs text-white/90">
              <p className="font-light">
                © {dateInfo.year} Bond Chauffeur Ltd. All rights reserved.
              </p>

              {/* Social Icons */}
              <div className="flex items-center gap-3.5 text-white/90">
                <a
                  href="https://www.facebook.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="hover:text-white hover:scale-110 transition-all"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                </a>
                <a
                  href="https://www.instagram.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="hover:text-white hover:scale-110 transition-all"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
                <a
                  href="https://twitter.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X (Twitter)"
                  className="hover:text-white hover:scale-110 transition-all"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
                <a
                  href="https://www.linkedin.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="hover:text-white hover:scale-110 transition-all"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                    <rect x="2" y="9" width="4" height="12" />
                    <circle cx="4" cy="4" r="2" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* RIGHT SIDE: Slides Smoothly from Right to Left on Scroll       */}
        {/* Exact Reference Calendar & Weather Panel (No Partner Logos)    */}
        {/* ============================================================== */}
        <motion.div
          style={isDesktop ? { x: rightPanelX } : undefined}
          className="relative lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2 z-20 bg-[#F4F1EA] text-[#5C544C] p-6 sm:p-10 lg:py-10 lg:px-12 xl:py-14 xl:px-16 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-[#DFD9CE] will-change-transform"
        >
          {/* Top-Right Pill Buttons */}
          <div className="flex items-center justify-end gap-2">
            <a
              href="#contact"
              className="px-4 py-1.5 rounded-full bg-white border border-[#E2DDD3] text-[11px] text-[#5C544C] hover:border-[#5C544C] transition-colors whitespace-nowrap"
            >
              bond&apos;s letters
            </a>
            <a
              href="#contact"
              className="px-4 py-1.5 rounded-full bg-[#8D857B] hover:bg-[#5C544C] text-white text-[11px] font-medium transition-colors whitespace-nowrap"
            >
              book now
            </a>
          </div>

          {/* Center-Top: Giant Year + Stacked Date */}
          <div className="flex items-center justify-center gap-6 sm:gap-8 py-6 lg:py-4">
            <span className="text-6xl sm:text-7xl xl:text-[92px] font-light text-[#6B6259] tracking-tight leading-none select-none">
              {dateInfo.year}
            </span>

            <div className="flex flex-col text-[#6B6259] text-base sm:text-lg xl:text-xl font-light leading-snug">
              <span className="text-sm sm:text-base text-[#7D756C]">{dateInfo.weekday}</span>
              <span>{dateInfo.dayOrdinal}</span>
              <span>{dateInfo.month}</span>
            </div>
          </div>

          {/* Horizontal Day Selector Bar */}
          <div className="border-y border-[#DFD9CE] py-3 flex items-center justify-between sm:justify-center sm:gap-5 xl:gap-7 overflow-x-auto no-scrollbar">
            {FORECAST_DAYS.map((day, idx) => {
              const isActive = activeDayIdx === idx;
              return (
                <button
                  key={day.label}
                  type="button"
                  onClick={() => setActiveDayIdx(idx)}
                  className={`px-3.5 py-1 rounded-full text-xs transition-all cursor-pointer select-none whitespace-nowrap ${
                    isActive
                      ? "bg-[#D9D4CB] text-[#4F4841] font-medium"
                      : "text-[#928A80] hover:text-[#4F4841] font-normal"
                  }`}
                >
                  {day.label}
                </button>
              );
            })}
          </div>

          {/* Weather & Marine Conditions Panel */}
          <div className="py-8 lg:py-6 space-y-8 sm:space-y-10">
            {/* Row 1: Wind, Sky Condition, Sea State */}
            <div className="grid grid-cols-3 gap-4 text-center items-center">
              {/* Wind */}
              <div className="flex flex-col items-center justify-center space-y-2">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#857D73" strokeWidth="1.15">
                  <path d="M4 8h11a2.5 2.5 0 1 0-2.5-2.5" />
                  <path d="M2 12h16a3 3 0 1 1-3 3" />
                  <path d="M5 16h8a2 2 0 1 0-2-2" />
                </svg>
                <span className="text-[11px] text-[#857D73] font-light lowercase">
                  {activeForecast.windSpeed}
                </span>
              </div>

              {/* Sky / Partly Cloudy */}
              <div className="flex flex-col items-center justify-center space-y-2">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#857D73" strokeWidth="1.15">
                  <path d="M12 4v2m0 12v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2" />
                  <path d="M17.5 19H9a5 5 0 0 1-1-9.9 6 6 0 0 1 11.5 2.9A4 4 0 0 1 17.5 19Z" />
                </svg>
                <span className="text-[11px] text-[#857D73] font-light lowercase">
                  {activeForecast.condition}
                </span>
              </div>

              {/* Sea State */}
              <div className="flex flex-col items-center justify-center space-y-2">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#857D73" strokeWidth="1.15">
                  <path d="M2 9c2-1 3 1 5 0s3-1 5 0 3 1 5 0 3-1 5 0" />
                  <path d="M2 14c2-1 3 1 5 0s3-1 5 0 3 1 5 0 3-1 5 0" />
                </svg>
                <span className="text-[11px] text-[#857D73] font-light lowercase">
                  {activeForecast.seaState}
                </span>
              </div>
            </div>

            {/* Row 2: Compass Wind Direction, Featured Temperature, Tide Height */}
            <div className="grid grid-cols-3 gap-4 text-center items-center">
              {/* Compass & Wind Direction */}
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#857D73]">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#857D73" strokeWidth="1.15">
                  <circle cx="12" cy="12" r="9.5" />
                  <polygon points="12 5 14.5 12 12 10.5 9.5 12" fill="#857D73" />
                </svg>
                <span>{activeForecast.windDirection}</span>
              </div>

              {/* Large Temperature */}
              <div className="flex items-center justify-center">
                <span className="text-4xl sm:text-5xl font-serif font-light text-[#6B6259] tracking-tight">
                  {displayedTemp}
                </span>
              </div>

              {/* Tide Height */}
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#857D73]">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#857D73" strokeWidth="1.15">
                  <path d="M5 4v16M9 7H5M8 10.5H5M9 14H5M8 17.5H5" />
                  <path d="M13 13c1.8-1 2.8 1 4.6 0s2.8 1 4.4 0" />
                </svg>
                <span>{activeForecast.tide}</span>
              </div>
            </div>
          </div>

          {/* Bottom Section: Hourly Forecast Timeline (No Partner Logos) */}
          <div className="border-t border-[#DFD9CE] pt-6 pb-2">
            <div className="relative flex items-center justify-between px-2 sm:px-6">
              {TIMELINE_SLICES.map((slice, idx) => {
                const isSelected = activeHourIdx === idx;
                return (
                  <button
                    key={slice.time}
                    type="button"
                    onClick={() => setActiveHourIdx(idx)}
                    aria-label={`Forecast at ${slice.time}`}
                    className="flex flex-col items-center space-y-2.5 group cursor-pointer focus:outline-none"
                  >
                    <div
                      className={`transition-colors ${
                        isSelected ? "text-[#5C544C]" : "text-[#9C948A] group-hover:text-[#5C544C]"
                      }`}
                    >
                      {slice.icon === "moon" && (
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                        </svg>
                      )}
                      {slice.icon === "cloud" && (
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                          <path d="M17.5 19H9a5 5 0 0 1-1-9.9 6 6 0 0 1 11.5 2.9A4 4 0 0 1 17.5 19Z" />
                        </svg>
                      )}
                      {slice.icon === "cloud-sun" && (
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                          <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41" />
                          <path d="M17 18H9a4 4 0 0 1-.8-7.9 5 5 0 0 1 9.6 1.9A3 3 0 0 1 17 18Z" />
                        </svg>
                      )}
                      {slice.icon === "sun" && (
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                          <circle cx="12" cy="12" r="4" />
                          <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2" />
                        </svg>
                      )}
                      {slice.icon === "cloud-moon" && (
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                          <path d="M14 4a5 5 0 0 0 6 6" />
                          <path d="M16 18H8a4 4 0 0 1-.8-7.9 5 5 0 0 1 9.6 1.9A3 3 0 0 1 16 18Z" />
                        </svg>
                      )}
                    </div>

                    <span
                      className={`h-3.5 flex items-center justify-center transition-opacity ${
                        isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-40"
                      }`}
                    >
                      <span className="w-3.5 h-3.5 rounded-full border border-[#8D857B] flex items-center justify-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#8D857B]" />
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Time Label */}
            <div className="flex justify-end pt-1 pr-2 sm:pr-6">
              <span className="text-[11px] text-[#857D73] font-mono tracking-wider">
                {TIMELINE_SLICES[activeHourIdx]?.time || "21:00"}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}

export default Footer;
