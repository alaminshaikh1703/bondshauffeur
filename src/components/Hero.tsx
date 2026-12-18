"use client";

import React from "react";
import Image from "next/image";
import { BookingWidget } from "@/components/booking/BookingWidget";

export interface HeroMediaProps {
  mediaType?: "image" | "video" | string;
  mediaUrl?: string;
  posterUrl?: string | null;
  headline?: string;
  subheadline?: string;
  overlayOpacity?: number;
}

export function Hero({ config }: { config?: HeroMediaProps | null }) {
  const mediaType = config?.mediaType === "video" ? "video" : "image";
  const mediaUrl = config?.mediaUrl || "/hero-bg.webp";
  const headline = config?.headline || "Every journey. Considered.";
  const subheadline =
    config?.subheadline ||
    "Private airport transfers, chauffeur at your disposal and bespoke journeys across Christchurch and New Zealand's South Island.";
  const overlayOpacity =
    typeof config?.overlayOpacity === "number" ? config.overlayOpacity / 100 : 0.4;

  return (
    <section className="hero-section relative z-10 min-h-[100svh] sm:min-h-[860px] lg:min-h-[960px] w-full flex flex-col justify-end pt-20 sm:pt-24 pb-5 sm:pb-16 bg-transparent">
      {/* 1. Hero Luxury Background: Supports Image or Uploaded MP4/WebM Video */}
      <div
        className="hero-fixed-bg fixed top-0 left-0 w-full h-screen -z-10 pointer-events-none select-none overflow-hidden"
        aria-hidden="true"
      >
        {mediaType === "video" ? (
          <video
            src={mediaUrl}
            poster={config?.posterUrl || "/hero-bg.webp"}
            autoPlay
            muted
            loop
            playsInline
            className="hero-bg object-cover object-[50%_22%] sm:object-center w-full h-full"
          />
        ) : (
          <Image
            src={mediaUrl}
            alt="Luxury chauffeur opening executive sedan door for passenger in New Zealand"
            fill
            priority={true}
            quality={90}
            unoptimized={mediaUrl.startsWith("/api/uploads/")}
            sizes="100vw"
            className="hero-bg object-cover object-[50%_22%] sm:object-center w-full h-full transform-none filter-none"
          />
        )}
        <div
          className="absolute inset-0 bg-[#141C1A] pointer-events-none"
          style={{ opacity: overlayOpacity * 0.55 }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141C1A] via-[#141C1A]/60 to-[#141C1A]/20 sm:via-[#141C1A]/35 sm:to-[#141C1A]/25 pointer-events-none" />
      </div>

      {/* 2. Hero Content & Booking Widget Grouped Together in the Lower Viewport */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 flex flex-col items-center">
        <div className="hero-content w-full text-center mx-auto mb-4 sm:mb-8 will-change-transform">
          <h1 className="text-[30px] sm:text-5xl md:text-6xl lg:text-[68px] leading-[1.12] sm:leading-[1.1] tracking-[0.01em] sm:tracking-tight font-editorial text-[#F6F9F8] font-normal max-w-4xl mx-auto drop-shadow-[0_4px_24px_rgba(0,0,0,0.75)] text-center">
            {headline}
          </h1>
          <p className="mt-2 sm:mt-2.5 text-[13px] sm:text-base md:text-lg leading-[1.5] tracking-[0.01em] text-[#DDE8E7]/95 font-normal sm:font-light max-w-[330px] sm:max-w-xl mx-auto drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)]">
            {subheadline}
          </p>
        </div>

        <div className="hero-booking-wrapper w-full">
          <div className="booking-card w-full will-change-transform">
            <BookingWidget />
          </div>
        </div>
      </div>
    </section>
  );
}

export { Hero as HeroSection };
export default Hero;
