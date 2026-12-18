"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useLenis } from "lenis/react";
import { RollingMenuButton } from "@/components/ui/RollingMenuButton";
import { ESCAPE_SITE_URL } from "@/config/site";
import type { FooterContent } from "@/lib/siteContent";

const BookRideModal = dynamic(
  () => import("@/components/ui/BookRideModal").then((m) => m.BookRideModal),
  { ssr: false }
);
const LuxuryMenuDrawer = dynamic(
  () => import("@/components/ui/LuxuryMenuDrawer").then((m) => m.LuxuryMenuDrawer),
  { ssr: false }
);

export function Navbar({ contact }: { contact?: FooterContent } = {}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bookModalOpen, setBookModalOpen] = useState(false);

  // Lightweight Lenis scroll listener with clean hysteresis (zero layout reads)
  const lenis = useLenis(({ scroll }) => {
    setIsScrolled((prev) => {
      if (!prev && scroll > 60) return true;
      if (prev && scroll <= 25) return false;
      return prev;
    });
  });

  // Fallback passive window scroll listener (for reduced-motion / non-Lenis environments)
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled((prev) => {
        if (!prev && y > 60) return true;
        if (prev && y <= 25) return false;
        return prev;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Pause Lenis and lock scroll while menu drawer is open
  useEffect(() => {
    if (!menuOpen) return;

    document.body.style.overflow = "hidden";
    lenis?.stop();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      lenis?.start();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen, lenis]);

  const handleBookNow = () => {
    setMenuOpen(false);
    setBookModalOpen(true);
  };

  const morphEase = "cubic-bezier(0.22, 1, 0.36, 1)";
  const morphDuration = "680ms";

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-[70] pointer-events-none select-none px-4 sm:px-6">
        <div
          id="main-navbar"
          style={{
            maxWidth: isScrolled ? "440px" : "1240px",
            height: isScrolled ? "60px" : "76px",
            borderRadius: isScrolled ? "30px" : "0px",
            transform: isScrolled ? "translate3d(0, 14px, 0)" : "translate3d(0, 0, 0)",
            backgroundColor: isScrolled ? "rgba(20, 28, 26, 0.94)" : "rgba(20, 28, 26, 0)",
            borderColor: isScrolled ? "rgba(221, 232, 231, 0.16)" : "rgba(221, 232, 231, 0)",
            boxShadow: isScrolled
              ? "0 20px 44px -10px rgba(0, 0, 0, 0.55)"
              : "0 0 0 0 rgba(0, 0, 0, 0)",
            backdropFilter: isScrolled ? "blur(12px)" : "blur(0px)",
            WebkitBackdropFilter: isScrolled ? "blur(12px)" : "blur(0px)",
            transition: [
              `max-width ${morphDuration} ${morphEase}`,
              `height ${morphDuration} ${morphEase}`,
              `border-radius ${morphDuration} ${morphEase}`,
              `transform ${morphDuration} ${morphEase}`,
              `background-color ${morphDuration} ${morphEase}`,
              `border-color ${morphDuration} ${morphEase}`,
              `box-shadow ${morphDuration} ${morphEase}`,
              `backdrop-filter ${morphDuration} ${morphEase}`,
              `-webkit-backdrop-filter ${morphDuration} ${morphEase}`,
            ].join(", "),
          }}
          className="relative mx-auto flex items-center justify-between w-full px-5 sm:px-6 border overflow-hidden pointer-events-auto text-[#F6F9F8] will-change-[transform,max-width]"
        >
          {/* Left: Brand Logo (smooth GPU scale synchronized with bar morph) */}
          <Link
            href="/"
            style={{
              transform: isScrolled ? "scale(0.86)" : "scale(1)",
              transition: `transform ${morphDuration} ${morphEase}`,
            }}
            className="flex items-center gap-2 sm:gap-2.5 shrink-0 group focus:outline-none origin-left"
            aria-label="Bond Chauffeur New Zealand Homepage"
          >
            <svg
              viewBox="0 0 246 148"
              className="h-[24px] sm:h-[26px] w-auto fill-current text-[#DDE8E7] group-hover:opacity-90 transition-opacity duration-200 shrink-0"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="xMidYMid meet"
              aria-hidden="true"
            >
              <path d="M0 0 L173 0 L221 48 L197 72 L246 122 L222 148 L208 148 L231 124 L124 124 L74 74 L183 74 L207 49 L48 48 Z" />
            </svg>

            <span className="font-serif tracking-tight leading-none whitespace-nowrap text-[#F6F9F8] text-xl sm:text-2xl">
              Bond Chauffeur
            </span>
          </Link>

          {/* Right Section: Asymmetric link choreography — fades out fast on shrink (zero collision), glides in smoothly on expand */}
          <div className="relative flex items-center shrink-0">
            <div
              aria-hidden={isScrolled}
              style={{
                opacity: isScrolled ? 0 : 1,
                transform: isScrolled ? "translate3d(12px, -50%, 0)" : "translate3d(0, -50%, 0)",
                transition: isScrolled
                  ? "opacity 160ms ease-out 0ms, transform 180ms ease-out 0ms"
                  : `opacity 340ms ${morphEase} 240ms, transform 380ms ${morphEase} 220ms`,
              }}
              className={`absolute right-[calc(100%+12px)] top-1/2 flex items-center gap-2 sm:gap-3 will-change-[transform,opacity] ${
                isScrolled ? "pointer-events-none" : "pointer-events-auto"
              }`}
            >
              <Link
                href="/services"
                tabIndex={isScrolled ? -1 : 0}
                className="hidden md:inline-flex items-center px-4 py-2 text-xs uppercase tracking-widest font-medium text-[#DDE8E7]/95 hover:text-white rounded-full hover:bg-[#DDE8E7]/10 transition-colors whitespace-nowrap"
              >
                Chauffeur Services
              </Link>

              <Link
                href="/#fleet"
                tabIndex={isScrolled ? -1 : 0}
                onClick={(e) => {
                  if (typeof window !== "undefined" && window.location.pathname === "/") {
                    const el = document.getElementById("fleet");
                    if (el) {
                      e.preventDefault();
                      if (lenis) {
                        lenis.scrollTo(el, { offset: -72, duration: 1.1 });
                      } else {
                        el.scrollIntoView({ behavior: "smooth" });
                      }
                    }
                  }
                }}
                className="hidden lg:inline-flex items-center px-4 py-2 text-xs uppercase tracking-widest font-medium text-[#DDE8E7]/95 hover:text-white rounded-full hover:bg-[#DDE8E7]/10 transition-colors whitespace-nowrap"
              >
                Fleet
              </Link>

              <a
                href={ESCAPE_SITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={isScrolled ? -1 : 0}
                className="hidden lg:inline-flex items-center gap-1 px-4 py-2 text-xs uppercase tracking-widest font-medium text-[#DDE8E7]/95 hover:text-white rounded-full hover:bg-[#DDE8E7]/10 transition-colors whitespace-nowrap"
              >
                <span>Bond Escape</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-80" />
              </a>

              <button
                type="button"
                tabIndex={isScrolled ? -1 : 0}
                onClick={handleBookNow}
                className="hidden sm:inline-flex items-center gap-1.5 h-10 sm:h-11 px-5 sm:px-6 rounded-full bg-[#DDE8E7] text-[#141C1A] hover:bg-white text-xs uppercase tracking-[0.16em] font-semibold transition-[background-color,transform,box-shadow] duration-200 shadow-sm hover:shadow-md cursor-pointer whitespace-nowrap active:scale-[0.98]"
              >
                <span>Book Ride</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>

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

      {menuOpen && (
        <LuxuryMenuDrawer
          isOpen={menuOpen}
          onClose={() => setMenuOpen(false)}
          onBookRide={handleBookNow}
          contact={contact}
        />
      )}

      {bookModalOpen && (
        <BookRideModal
          isOpen={bookModalOpen}
          onClose={() => setBookModalOpen(false)}
        />
      )}
    </>
  );
}

export { Navbar as Header };
export default Navbar;
