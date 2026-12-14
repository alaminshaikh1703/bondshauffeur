"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useLenis } from "lenis/react";

const SESSION_KEY = "bond_preloader_seen";

export function Preloader() {
  const pathname = usePathname();
  const lenis = useLenis();
  const [isExiting, setIsExiting] = useState(false);
  const [isRemoved, setIsRemoved] = useState(false);

  const isBlocking = pathname === "/" && !isExiting && !isRemoved;

  useEffect(() => {
    if (!isBlocking) return;
    document.body.style.overflow = "hidden";
    lenis?.stop();
    return () => {
      document.body.style.overflow = "";
      lenis?.start();
    };
  }, [isBlocking, lenis]);

  useEffect(() => {
    if (pathname !== "/") {
      setIsRemoved(true);
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || sessionStorage.getItem(SESSION_KEY) === "1") {
      setIsRemoved(true);
      return;
    }

    sessionStorage.setItem(SESSION_KEY, "1");

    const exitTimer = setTimeout(() => {
      setIsExiting(true);
    }, 850);

    const removeTimer = setTimeout(() => {
      setIsRemoved(true);
    }, 1350);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(removeTimer);
    };
  }, [pathname]);

  if (pathname !== "/" || isRemoved) return null;

  return (
    <div
      id="bond-preloader"
      className={`fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#141C1A] transition-opacity duration-500 ease-out select-none ${
        isExiting ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      aria-hidden={isExiting}
    >
      <div
        className={`flex flex-col items-center justify-center transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isExiting ? "scale-95 opacity-0 -translate-y-2" : "scale-100 opacity-100 translate-y-0"
        }`}
      >
        <div className="relative w-20 sm:w-24 aspect-[246/148] flex items-center justify-center">
          <svg
            viewBox="0 0 246 148"
            className="w-full h-full drop-shadow-[0_0_12px_rgba(221,232,231,0.18)]"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M0 0 L173 0 L221 48 L197 72 L246 122 L222 148 L208 148 L231 124 L124 124 L74 74 L183 74 L207 49 L48 48 Z"
              fill="#DDE8E7"
              opacity="0.95"
            />
          </svg>
        </div>

        <p className="mt-5 text-xs sm:text-sm font-sans font-normal tracking-[0.32em] uppercase text-[#F6F9F8]">
          BOND CHAUFFEUR
        </p>

        <div className="w-36 sm:w-44 h-[1.5px] bg-[#DDE8E7]/20 rounded-full overflow-hidden mt-6 relative">
          <div className="h-full bg-[#DDE8E7] rounded-full preloader-bar" />
        </div>
      </div>

      <style jsx>{`
        .preloader-bar {
          width: 100%;
          transform-origin: left;
          animation: preloaderFill 820ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes preloaderFill {
          from {
            transform: scaleX(0);
          }
          to {
            transform: scaleX(1);
          }
        }
      `}</style>
    </div>
  );
}

export default Preloader;
