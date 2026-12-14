"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function ScrollEffects() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        isMobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
      },
      () => {
        // 1. Hero content fade & subtle lift while Services section curtains up over the Hero
        const heroSection = document.querySelector(".hero-section");
        if (heroSection) {
          gsap.to(".hero-content, .hero-booking-wrapper", {
            y: -60,
            opacity: 0,
            ease: "none",
            scrollTrigger: {
              trigger: heroSection,
              start: "25% top",
              end: "85% top",
              scrub: true,
            },
          });

          ScrollTrigger.create({
            trigger: heroSection,
            start: "top top",
            end: "bottom top",
            onLeave: () => gsap.set(".hero-fixed-bg", { autoAlpha: 0 }),
            onEnterBack: () => gsap.set(".hero-fixed-bg", { autoAlpha: 1 }),
          });
        }

        // 2. Services headline entrance (GPU transform + opacity only)
        const servicesHeadingBlock = document.querySelector(".services-heading-block");
        if (servicesHeadingBlock) {
          const headingElements = gsap.utils.toArray<HTMLElement>([
            ".services-title",
            ".services-subtitle",
          ]);

          if (headingElements.length > 0) {
            gsap.fromTo(
              headingElements,
              { opacity: 0, y: 32 },
              {
                opacity: 1,
                y: 0,
                duration: 0.75,
                ease: "power3.out",
                stagger: 0.12,
                scrollTrigger: {
                  trigger: servicesHeadingBlock,
                  start: "top 85%",
                  toggleActions: "play none none reverse",
                },
              }
            );
          }
        }
      }
    );

    const refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 120);
    const handleWindowLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", handleWindowLoad);

    return () => {
      clearTimeout(refreshTimer);
      window.removeEventListener("load", handleWindowLoad);
      mm.revert();
    };
  }, []);

  return null;
}

export { ScrollEffects };
