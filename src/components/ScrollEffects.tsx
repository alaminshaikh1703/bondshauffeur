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
      (context) => {
        const { isMobile } = context.conditions as {
          isDesktop: boolean;
          isMobile: boolean;
        };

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

        // 3. Sanctuary horizontal right-to-left pinned slide sequence
        const sanctuarySection = document.querySelector(".sanctuary-section");
        const slide1 = document.querySelector(".sanctuary-slide-1");
        const slide2 = document.querySelector(".sanctuary-slide-2");
        const slide3 = document.querySelector(".sanctuary-slide-3");

        if (sanctuarySection) {
          const sanctuaryHeadingElements = gsap.utils.toArray<HTMLElement>([
            ".sanctuary-title",
            ".sanctuary-subtitle",
          ]);

          if (sanctuaryHeadingElements.length > 0) {
            gsap.fromTo(
              sanctuaryHeadingElements,
              { opacity: 0, y: 26 },
              {
                opacity: 1,
                y: 0,
                duration: 0.7,
                ease: "power3.out",
                stagger: 0.12,
                scrollTrigger: {
                  trigger: sanctuarySection,
                  start: "top 75%",
                  once: true,
                },
              }
            );
          }

          if (slide1 && slide2 && slide3) {
            gsap.set(slide1, { xPercent: 0, yPercent: 0 });
            gsap.set(slide2, { xPercent: 100, yPercent: 0 });
            gsap.set(slide3, { xPercent: 100, yPercent: 0 });

            const slideEase = isMobile ? "power1.inOut" : "none";

            const sanctuaryTl = gsap.timeline({
              scrollTrigger: {
                trigger: sanctuarySection,
                start: "top top",
                end: isMobile ? "+=140%" : "+=260%",
                pin: true,
                pinSpacing: true,
                scrub: true,
                anticipatePin: 1,
                invalidateOnRefresh: true,
              },
            });

            if (document.querySelector(".sanctuary-heading-block")) {
              sanctuaryTl.to(".sanctuary-heading-block", {
                y: -40,
                opacity: 0,
                ease: "power1.inOut",
                duration: 0.4,
              });
            }

            // Slide 1 exits left while Slide 2 enters from right
            sanctuaryTl.addLabel("slide2");
            sanctuaryTl.to(slide1, { xPercent: -100, ease: slideEase, duration: 1 }, "slide2");
            sanctuaryTl.to(slide2, { xPercent: 0, ease: slideEase, duration: 1 }, "slide2");

            // Slide 2 exits left while Slide 3 enters from right
            sanctuaryTl.addLabel("slide3");
            sanctuaryTl.to(slide2, { xPercent: -100, ease: slideEase, duration: 1 }, "slide3");
            sanctuaryTl.to(slide3, { xPercent: 0, ease: slideEase, duration: 1 }, "slide3");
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
