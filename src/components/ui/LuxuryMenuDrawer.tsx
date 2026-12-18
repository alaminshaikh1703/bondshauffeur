"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useLenis } from "lenis/react";
import {
  Phone,
  Mail,
  Instagram,
  Linkedin,
  Facebook,
  ArrowUpRight,
  ArrowRight,
  X,
} from "lucide-react";
import { ESCAPE_SITE_URL, SITE_CONTACT } from "@/config/site";
import type { FooterContent } from "@/lib/siteContent";

interface LuxuryMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onBookRide: () => void;
  contact?: FooterContent;
}

interface NavLinkItem {
  title: string;
  subtitle: string;
  href?: string;
  external?: boolean;
  targetId?: string;
  action?: "book" | "scroll" | "navigate";
}

const MAIN_PAGES: NavLinkItem[] = [
  {
    title: "Home",
    subtitle: "A more considered world of private travel.",
    href: "/",
    action: "navigate",
  },
  {
    title: "Chauffeur Services",
    subtitle: "Private Arrivals, Chauffeur Hire & Bespoke Journeys",
    href: "/services",
    action: "navigate",
  },
   {
    title: "The Fleet",
    subtitle: "Executive Sedan, SUV & Executive Van",
    targetId: "fleet",
    action: "scroll",
  },
  {
    title: "Bond Escape",
    subtitle: "	Private New Zealand journeys & wellness escapes",
    href: "https://bondescape.com/",
    external: true,
    action: "navigate",
  },
 
  {
    title: "The Bond Approach",
    subtitle: "Personal attention, considered & discreet",
    targetId: "standards",
    action: "scroll",
  },
];

export function LuxuryMenuDrawer({
  isOpen,
  onClose,
  onBookRide,
  contact,
}: LuxuryMenuDrawerProps) {
  const router = useRouter();
  const lenis = useLenis();
  const phoneDisplay = contact?.phoneDisplay || SITE_CONTACT.phoneDisplay;
  const phoneHref = contact?.phoneHref || SITE_CONTACT.phoneHref;
  const email = contact?.email || SITE_CONTACT.email;
  const emailHref = contact?.emailHref || SITE_CONTACT.emailHref;

  // Handle escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleActionClick = (
    item: { href?: string; targetId?: string; action?: "book" | "scroll" | "navigate" }
  ) => {
    onClose();
    if (item.action === "book") {
      setTimeout(() => onBookRide(), 120);
    } else if (item.href) {
      // standard next/link
    } else if (item.targetId) {
      if (typeof window !== "undefined" && window.location.pathname !== "/") {
        router.push(`/#${item.targetId}`);
        return;
      }
      setTimeout(() => {
        const el = document.getElementById(item.targetId!);
        if (el) {
          if (lenis) {
            lenis.scrollTo(el, { offset: -88, duration: 1.1 });
          } else {
            el.scrollIntoView({ behavior: "smooth" });
          }
        }
      }, 140);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation Menu"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[100] flex flex-col justify-between overflow-y-auto select-none bg-[#141C1A]"
        >
          {/* Hardware-Accelerated Curtain Slide */}
          <motion.div
            initial={{ y: "-100%" }}
            animate={{ y: "0%" }}
            exit={{ y: "-100%" }}
            transition={{
              duration: 0.38,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="fixed inset-0 -z-10 bg-[#141C1A]"
          />

          {/* Top Header Row inside the Drawer */}
          <div className="w-full max-w-7xl mx-auto px-6 sm:px-12 py-5 sm:py-7 flex items-center justify-between border-b border-[#DDE8E7]/12 shrink-0">
            <Link
              href="/"
              onClick={onClose}
              className="flex items-center gap-2.5 group focus:outline-none"
            >
              <svg
                viewBox="0 0 246 148"
                className="h-6 sm:h-7 w-auto fill-current text-[#DDE8E7] group-hover:opacity-85 transition-opacity"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M0 0 L173 0 L221 48 L197 72 L246 122 L222 148 L208 148 L231 124 L124 124 L74 74 L183 74 L207 49 L48 48 Z" />
              </svg>
              <span className="font-serif text-xl sm:text-2xl text-[#F6F9F8] font-normal tracking-tight">
                Bond Chauffeur{" "}
                <span className="text-[10px] tracking-widest uppercase font-sans font-medium text-[#DDE8E7] ml-1.5 px-2.5 py-0.5 rounded-full border border-[#DDE8E7]/25 bg-[#DDE8E7]/10 whitespace-nowrap">
                  New Zealand
                </span>
              </span>
            </Link>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="group inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-none bg-[#DDE8E7]/10 hover:bg-[#DDE8E7]/20 text-[#F6F9F8] active:scale-[0.98] border border-[#DDE8E7]/25 text-xs sm:text-sm font-medium tracking-wider uppercase transition-colors duration-200 cursor-pointer"
            >
              <span>Close</span>
              <X className="w-4 h-4 transition-transform duration-200 group-hover:rotate-90 stroke-[2.2]" />
            </button>
          </div>

          {/* Main Content Area */}
          <div className="w-full max-w-7xl mx-auto px-6 sm:px-12 py-8 sm:py-14 flex-1 flex flex-col justify-center">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              {/* Left Column: Modern & Minimal Navigation (Refined Minimal Typography) */}
              <div className="lg:col-span-7 flex flex-col space-y-4 max-w-xl">
                <span className="text-[10px] font-medium tracking-[0.25em] uppercase text-[#DDE8E7] pb-2 border-b border-[#DDE8E7]/15 w-full">
                  EXPLORE BOND CHAUFFEUR
                </span>

                <div className="flex flex-col">
                  {MAIN_PAGES.map((item, idx) => (
                    <motion.div
                      key={item.title}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{
                        duration: 0.28,
                        delay: 0.03 + idx * 0.025,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      {item.href && item.external ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={onClose}
                          className="group flex items-start sm:items-baseline justify-between py-3.5 border-b border-[#DDE8E7]/10 hover:border-[#DDE8E7]/35 transition-colors"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-3.5">
                            <span className="text-base sm:text-lg lg:text-xl font-serif text-[#F6F9F8] group-hover:text-[#DDE8E7] transition-colors tracking-tight">
                              {item.title}
                            </span>
                            <span className="text-xs text-[#9EB0AC] font-light group-hover:text-[#B7C8C4] transition-colors mt-0.5 sm:mt-0">
                              {item.subtitle}
                            </span>
                          </div>
                          <ArrowUpRight className="w-4 h-4 text-[#DDE8E7]/80 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200 shrink-0 ml-3 mt-1 sm:mt-0" />
                        </a>
                      ) : item.href ? (
                        <Link
                          href={item.href}
                          onClick={onClose}
                          className="group flex items-start sm:items-baseline justify-between py-3.5 border-b border-[#DDE8E7]/10 hover:border-[#DDE8E7]/35 transition-colors"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-3.5">
                            <span className="text-base sm:text-lg lg:text-xl font-serif text-[#F6F9F8] group-hover:text-[#DDE8E7] transition-colors tracking-tight">
                              {item.title}
                            </span>
                            <span className="text-xs text-[#9EB0AC] font-light group-hover:text-[#B7C8C4] transition-colors mt-0.5 sm:mt-0">
                              {item.subtitle}
                            </span>
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#9EB0AC] opacity-70 group-hover:opacity-100 group-hover:text-[#DDE8E7] group-hover:translate-x-1 transition-[transform,opacity,color] duration-200 shrink-0 ml-3 mt-1 sm:mt-0" />
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleActionClick(item)}
                          className="w-full text-left group flex items-start sm:items-baseline justify-between py-3.5 border-b border-[#DDE8E7]/10 hover:border-[#DDE8E7]/35 transition-colors cursor-pointer"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-3.5">
                            <span className="text-base sm:text-lg lg:text-xl font-serif text-[#F6F9F8] group-hover:text-[#DDE8E7] transition-colors tracking-tight">
                              {item.title}
                            </span>
                            <span className="text-xs text-[#9EB0AC] font-light group-hover:text-[#B7C8C4] transition-colors mt-0.5 sm:mt-0">
                              {item.subtitle}
                            </span>
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#9EB0AC] opacity-70 group-hover:opacity-100 group-hover:text-[#DDE8E7] group-hover:translate-x-1 transition-[transform,opacity,color] duration-200 shrink-0 ml-3 mt-1 sm:mt-0" />
                        </button>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Right Column: Kept Concierge Card */}
              <motion.div
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.36, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5 flex flex-col justify-between gap-6 p-6 sm:p-8 rounded-none bg-[#1A2421] border border-[#DDE8E7]/12"
              >
                <div>
                  <span className="text-[10px] font-semibold tracking-widest uppercase text-[#DDE8E7] block mb-1.5">
                    Private Chauffeur & Charter
                  </span>
                  <h4 className="font-serif text-2xl text-[#F6F9F8] mb-3">
                    Ready to Begin Your Journey?
                  </h4>
                  <p className="text-xs sm:text-sm text-[#B7C8C4] leading-relaxed font-light mb-6">
                    Direct door-to-door luxury transfers, airport protocol, and bespoke South & North Island curated travel experiences.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onBookRide();
                    }}
                    className="w-full py-3.5 px-6 rounded-none bg-[#DDE8E7] hover:bg-white text-[#141C1A] font-semibold text-xs uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2 shadow-sm transition-colors duration-200 cursor-pointer active:scale-[0.98]"
                  >
                    <span>Arrange Your Journey</span>
                    <ArrowUpRight className="w-4 h-4 stroke-[2.2]" />
                  </button>
                </div>

                <div className="pt-5 border-t border-[#DDE8E7]/12 flex flex-col gap-3.5">
                  {/* Phone */}
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-[#9EB0AC] block mb-0.5">
                      {SITE_CONTACT.phoneRegionLabel}
                    </span>
                    <a
                      href={phoneHref}
                      className="inline-flex items-center gap-2 text-sm sm:text-base font-medium text-[#F6F9F8] hover:text-[#DDE8E7] transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#DDE8E7]" />
                      <span>{phoneDisplay}</span>
                    </a>
                  </div>

                  {/* Mail */}
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-[#9EB0AC] block mb-0.5">
                      Private Inquiries
                    </span>
                    <a
                      href={emailHref}
                      className="inline-flex items-center gap-2 text-sm sm:text-base font-medium text-[#F6F9F8] hover:text-[#DDE8E7] transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#DDE8E7]" />
                      <span>{email}</span>
                    </a>
                  </div>

                  {/* Socials */}
                  <div className="pt-1">
                    <span className="text-[10px] uppercase tracking-widest text-[#9EB0AC] block mb-2">
                      Connect With Us
                    </span>
                    <div className="flex items-center gap-2.5">
                      <a
                        href="https://instagram.com"
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Instagram"
                        className="w-9 h-9 rounded-full flex items-center justify-center bg-[#DDE8E7]/10 hover:bg-[#DDE8E7]/20 text-[#DDE8E7] hover:text-white border border-[#DDE8E7]/15 transition-colors duration-200"
                      >
                        <Instagram className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href="https://linkedin.com"
                        target="_blank"
                        rel="noreferrer"
                        aria-label="LinkedIn"
                        className="w-9 h-9 rounded-full flex items-center justify-center bg-[#DDE8E7]/10 hover:bg-[#DDE8E7]/20 text-[#DDE8E7] hover:text-white border border-[#DDE8E7]/15 transition-colors duration-200"
                      >
                        <Linkedin className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href="https://facebook.com"
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Facebook"
                        className="w-9 h-9 rounded-full flex items-center justify-center bg-[#DDE8E7]/10 hover:bg-[#DDE8E7]/20 text-[#DDE8E7] hover:text-white border border-[#DDE8E7]/15 transition-colors duration-200"
                      >
                        <Facebook className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Footer Bar */}
          <div className="w-full max-w-7xl mx-auto px-6 sm:px-12 py-4 border-t border-[#DDE8E7]/12 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#9EB0AC] shrink-0">
            <div>Bond Chauffeur New Zealand • Private Chauffeur &amp; Bespoke Travel</div>
            <div>© {new Date().getFullYear()} All rights reserved.</div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default LuxuryMenuDrawer;
