"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { PartnersContent } from "@/lib/siteContent";

export function PartnersSection({ content }: { content?: PartnersContent }) {
  const prefersReducedMotion = useReducedMotion();
  const easeEditorial = [0.22, 1, 0.36, 1] as const;

  const eyebrow = content?.eyebrow || "Trusted Collaborations";
  const title = content?.title || "Our Partners";
  const items = content?.items || [];

  if (items.length === 0) return null;

  return (
    <section
      id="partners"
      aria-label={title}
      className="relative z-20 w-full py-14 sm:py-18 lg:py-20 px-6 sm:px-10 lg:px-12 bg-[#F6F9F8] text-[#16211E] border-b border-[#1F4D3F]/10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        {/* Centered Header */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.72, ease: easeEditorial }}
          className="text-center mx-auto max-w-2xl mb-10 sm:mb-12"
        >
          {eyebrow && (
            <span className="block text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#1F4D3F]/80 mb-2.5">
              {eyebrow}
            </span>
          )}
          <h2 className="font-editorial text-2xl sm:text-3xl lg:text-[34px] font-medium text-[#1F4D3F] tracking-[-0.01em] leading-[1.18]">
            {title}
          </h2>
        </motion.div>

        {/* Partner Logos / Wordmarks Row with Crisp Hairline Dividers */}
        <div className="flex flex-wrap items-center justify-center gap-y-6 gap-x-6 sm:gap-x-0">
          {items.map((partner, idx) => {
            const inner = (
              <div className="flex items-center justify-center px-5 sm:px-10 lg:px-12 py-2 opacity-90 hover:opacity-100 transition-[opacity,transform] duration-300 ease-out hover:-translate-y-0.5">
                {partner.logoUrl ? (
                  <img
                    src={partner.logoUrl}
                    alt={partner.name}
                    loading="lazy"
                    decoding="async"
                    className="h-16 sm:h-20 lg:h-24 w-auto max-w-[240px] object-contain mix-blend-multiply"
                  />
                ) : (
                  <span className="font-editorial text-lg sm:text-xl font-medium text-[#1F4D3F] tracking-[0.02em] whitespace-nowrap">
                    {partner.name}
                  </span>
                )}
              </div>
            );

            return (
              <React.Fragment key={partner.id || idx}>
                {idx > 0 && (
                  <motion.span
                    initial={prefersReducedMotion ? { scaleY: 1 } : { scaleY: 0 }}
                    whileInView={{ scaleY: 1 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.55,
                      delay: prefersReducedMotion ? 0 : 0.08 + idx * 0.06,
                      ease: easeEditorial,
                    }}
                    className="hidden sm:block w-px h-12 sm:h-14 bg-[#1F4D3F]/18 shrink-0 origin-center"
                    aria-hidden="true"
                  />
                )}
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.68,
                    delay: prefersReducedMotion ? 0 : 0.06 + idx * 0.08,
                    ease: easeEditorial,
                  }}
                >
                  {partner.websiteUrl ? (
                    <a
                      href={partner.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={partner.name}
                      className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4D3F]/40"
                    >
                      {inner}
                    </a>
                  ) : (
                    inner
                  )}
                </motion.div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default PartnersSection;
