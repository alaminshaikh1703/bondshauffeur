"use client";

import React from "react";
import { Compass, Armchair, ShieldCheck } from "lucide-react";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/ui/FadeIn";
import type { ApproachContent } from "@/lib/siteContent";

const DEFAULT_CARDS = [
  {
    title: "Considered from the outset",
    description:
      "Every journey begins with understanding your requirements and preferences.",
  },
  {
    title: "Comfort, without compromise",
    description:
      "A carefully prepared vehicle and a relaxed environment for the journey ahead.",
  },
  {
    title: "Discreet by nature",
    description:
      "Professional, attentive service that respects your time, privacy and space.",
  },
];

const CARD_ICONS = [Compass, Armchair, ShieldCheck];

export function StandardsSection({ content }: { content?: ApproachContent }) {
  const eyebrow = content?.eyebrow || "The Bond Approach";
  const title = content?.title || "A More Considered Way to Travel.";
  const subtitle =
    content?.subtitle ||
    "Private mobility is about more than getting from one place to another. It is about how the journey feels.";
  const cards = content?.cards && content.cards.length > 0 ? content.cards : DEFAULT_CARDS;

  return (
    <section
      id="standards"
      className="standards-section relative z-20 py-16 lg:py-22 px-6 sm:px-10 lg:px-16 bg-[#F6F9F8] text-[#16211E] border-b border-[#1F4D3F]/10 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto">
        <FadeIn className="text-center mx-auto max-w-2xl mb-10 lg:mb-12">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.26em] text-[#4A5B56] mb-3.5">
            {eyebrow}
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-editorial font-medium tracking-[-0.01em] leading-[1.14] text-[#1F4D3F] mb-4">
            {title}
          </h2>
          <p className="text-[15px] sm:text-base text-[#4A5B56] font-normal leading-[1.7] tracking-[0.008em] max-w-xl mx-auto">
            {subtitle}
          </p>
        </FadeIn>

        {/* 3 Editorial Cards aligned to max-w-6xl matching Services */}
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {cards.map((card, idx) => {
            const Icon = CARD_ICONS[idx % CARD_ICONS.length];
            return (
              <StaggerItem
                key={idx}
                className="flex flex-col items-start text-left p-6 lg:p-8 rounded-none bg-white/90 hover:bg-white border border-[#1F4D3F]/12 hover:border-[#1F4D3F]/28 transition-[background-color,border-color,transform,box-shadow] duration-300 shadow-sm hover:shadow-md group hover:-translate-y-1"
              >
                <div
                  className="w-11 h-11 rounded-none bg-[#E4EEEC]/80 border border-[#1F4D3F]/18 text-[#1F4D3F] flex items-center justify-center mb-5 transition-colors duration-200 group-hover:bg-[#1F4D3F] group-hover:text-[#DDE8E7]"
                  aria-hidden="true"
                >
                  <Icon className="w-5 h-5" strokeWidth={1.4} />
                </div>

                <h3 className="text-lg sm:text-[21px] font-editorial font-medium text-[#1F4D3F] tracking-normal leading-[1.3] mb-2.5">
                  {card.title}
                </h3>
                <p className="text-[14px] sm:text-[14.5px] text-[#4A5B56] font-normal leading-[1.68] tracking-[0.008em]">
                  {card.description}
                </p>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
}

export default StandardsSection;