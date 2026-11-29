"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SignInModal, BookRideModal } from "@/components/ui/Modals";
import { RollingMenuButton } from "@/components/ui/RollingMenuButton";
import { LuxuryMenuDrawer } from "@/components/ui/LuxuryMenuDrawer";
import { ESCAPE_SITE_URL } from "@/config/site";

export function Navbar() {
  const isTravelPage = false;
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const [bookModalOpen, setBookModalOpen] = useState(false);

  // High-performance scroll listener with hysteresis and RAF throttling
  useEffect(() => {
    let ticking = false;

    const handleScroll = (scrollPos?: number) => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScroll = typeof scrollPos === "number" ? scrollPos : window.scrollY;
          const thresholdEnter = isTravelPage ? 15 : 40;
          const thresholdExit = isTravelPage ? 8 : 15;

          setIsScrolled((prev) => {
            if (!prev && currentScroll > thresholdEnter) return true;
            if (prev && currentScroll <= thresholdExit) return false;
            return prev;
          });
          ticking = false;
        });
        ticking = true;
      }
    };

    const onScroll = () => handleScroll(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    handleScroll(window.scrollY);

    let unbindLenis: (() => void) | null = null;
    const bindLenis = () => {
      const lenis = (window as unknown as { __lenis?: { on: (ev: string, cb: (e: any) => void) => void; off: (ev: string, cb: (e: any) => void) => void }; lenis?: { on: (ev: string, cb: (e: any) => void) => void; off: (ev: string, cb: (e: any) => void) => void } })?.__lenis || (window as unknown as { lenis?: { on: (ev: string, cb: (e: any) => void) => void; off: (ev: string, cb: (e: any) => void) => void } })?.lenis;
      if (lenis?.on) {
        const lenisCb = (e: any) => handleScroll(typeof e?.scroll === "number" ? e.scroll : window.scrollY);
        lenis.on("scroll", lenisCb);
        unbindLenis = () => lenis.off("scroll", lenisCb);
      }
    };
    bindLenis();
    const lenisTimer = setTimeout(bindLenis, 600);

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (unbindLenis) unbindLenis();
      clearTimeout(lenisTimer);
    };
  }, [isTravelPage]);

  // Lock scroll when drawer is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
      (window as unknown as { lenis?: { stop: () => void; start: () => void } })?.lenis?.stop?.();
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") setMenuOpen(false);
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = "";
        (window as unknown as { lenis?: { stop: () => void; start: () => void } })?.lenis?.start?.();
        window.removeEventListener("keydown", handleKeyDown);
      };
    } else {
      document.body.style.overflow = "";
      (window as unknown as { lenis?: { stop: () => void; start: () => void } })?.lenis?.start?.();
    }
  }, [menuOpen]);

  const handleBookNow = () => {
    setMenuOpen(false);
    setBookModalOpen(true);
  };

  return (
    <>
      {/* 
        High-Performance Navigation Bar:
        Fixed outer wrapper with zero layout transitions.
        Inner capsule island animates smoothly on scroll with 100% GPU-accelerated styling.
      */}
      <header
        className={`fixed top-0 inset-x-0 z-[70] pointer-events-none select-none transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isTravelPage && isScrolled
            ? "-translate-y-full opacity-0 pointer-events-none"
            : "translate-y-0 opacity-100"
        }`}
      >
        <div
          id="main-navbar"
          className={`mx-auto flex items-center justify-between pointer-events-auto transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] transform-gpu ${
            isScrolled
              ? isTravelPage
                ? "opacity-0 pointer-events-none"
                : "mt-3 sm:mt-4 w-[92%] sm:w-[480px] max-w-[500px] h-14 sm:h-16 px-5 sm:px-6 rounded-full bg-[#0B0E14]/92 backdrop-blur-2xl border border-white/20 shadow-2xl text-white"
              : "mt-0 w-full max-w-7xl h-20 sm:h-24 px-6 sm:px-10 rounded-none bg-transparent border-transparent text-white shadow-none"
          }`}
        >
          {/* Left: Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 sm:gap-2.5 shrink-0 group focus:outline-none"
            aria-label="Bond Chauffeur New Zealand Homepage"
          >
            <svg
              viewBox="0 0 246 148"
              className={`w-auto fill-current transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] shrink-0 ${
                isScrolled
                  ? "h-[20px] sm:h-[22px] text-[#C5A059] group-hover:opacity-85"
                  : "h-[24px] sm:h-[28px] text-[#C5A059] group-hover:opacity-90"
              }`}
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="xMidYMid meet"
              aria-hidden="true"
            >
              <path d="M0 0 L173 0 L221 48 L197 72 L246 122 L222 148 L208 148 L231 124 L124 124 L74 74 L183 74 L207 49 L48 48 Z" />
            </svg>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <span
                className={`font-serif tracking-tight transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] leading-none whitespace-nowrap text-white ${
                  isScrolled
                    ? "text-base sm:text-lg"
                    : "text-xl sm:text-2xl lg:text-[26px]"
                }`}
              >
                Bond Chauffeur
              </span>
              {/* <span
                className={`text-[9px] sm:text-[10px] tracking-widest uppercase font-semibold text-[#C5A059] bg-[#C5A059]/10 px-1.5 sm:px-2 py-0.5 rounded-full border border-[#C5A059]/30 transition-opacity ${
                  isScrolled ? "hidden sm:inline-block" : "inline-block"
                }`}
              >
                NZ
              </span> */}
            </div>
          </Link>

          {/* Right Section */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            {/* Quick Nav Links (Fades out cleanly when scrolled, without layout jump) */}
            <div
              className={`flex items-center gap-2 sm:gap-3 transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isScrolled
                  ? "opacity-0 max-w-0 pointer-events-none scale-95 overflow-hidden"
                  : "opacity-100 max-w-[650px] scale-100 pointer-events-auto"
              }`}
            >
              <Link
                href="/services"
                className="hidden md:inline-flex items-center px-4 py-2 text-xs uppercase tracking-widest font-medium text-white/80 hover:text-white rounded-full hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                Chauffeur Services
              </Link>

              <a
                href={ESCAPE_SITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden lg:inline-flex items-center gap-1 px-4 py-2 text-xs uppercase tracking-widest font-medium text-white/80 hover:text-white rounded-full hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                <span>Bond Escape</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-75" />
              </a>

              <button
                type="button"
                onClick={handleBookNow}
                className="hidden sm:inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-full bg-[#C5A059] text-[#0B0E14] hover:bg-[#D4AF37] text-xs uppercase tracking-widest font-semibold transition-all shadow-md shadow-[#C5A059]/20 hover:shadow-[#C5A059]/35 cursor-pointer whitespace-nowrap active:scale-95"
              >
                <span>Book Ride</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>

            {/* Signature Rolling Pill Button */}
            <div className="shrink-0">
              <RollingMenuButton
                isOpen={menuOpen}
                onClick={() => setMenuOpen(!menuOpen)}
                isScrolled={isScrolled}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Full-Screen Editorial Curtain Drawer */}
      <LuxuryMenuDrawer
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        onBookRide={handleBookNow}
      />

      {/* Modals */}
      <SignInModal isOpen={signInOpen} onClose={() => setSignInOpen(false)} />
      <BookRideModal
        isOpen={bookModalOpen}
        onClose={() => setBookModalOpen(false)}
      />
    </>
  );
}

export { Navbar as Header };
export default Navbar;
