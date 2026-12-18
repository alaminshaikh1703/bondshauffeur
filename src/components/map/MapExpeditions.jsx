"use client";
import React, { useState, useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useLenis } from 'lenis/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { expeditionsHeader, expeditionsData } from '@/data/mapData';
import { ESCAPE_SITE_URL, getEscapeDestinationUrl } from '@/config/site';
import NewZealandMap from './NewZealandMap';

const LocationFlipModal = dynamic(() => import('./LocationFlipModal'), { ssr: false });

gsap.registerPlugin(ScrollTrigger);

const INITIAL_VISIBLE_COUNT = 4;

const DAY_JOURNEYS = [
  { num: 1, id: 'akaroa', name: 'Akaroa', time: '1½ hrs' },
  { num: 2, id: 'hanmer-springs', name: 'Hanmer Springs', time: '1¾ hrs' },
  { num: 3, id: 'arthurs-pass', name: "Arthur's Pass", time: '2 hrs' },
  { num: 4, id: 'kaikoura', name: 'Kaikōura', time: '2½ hrs' },
  { num: 5, id: 'lake-tekapo', name: 'Lake Tekapo', time: '3 hrs · full day' },
];

const EXTENDED_JOURNEYS = [
  { num: 6, id: 'aoraki-mount-cook', name: 'Aoraki / Mt Cook', time: '4 hrs' },
  { num: 7, id: 'queenstown-wanaka', cardId: 'queenstown', name: 'Queenstown & Wānaka', time: '6½–7 hrs' },
  { num: 8, id: 'fiordland', name: 'Milford · Te Anau', time: 'by arrangement' },
];

/**
 * @param {{ className?: string; content?: import("@/lib/siteContent").DestinationsContent | null }} props
 */
export default function MapExpeditions({ className = "", content = null }) {
  const lenis = useLenis();
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [hoveredRegion, setHoveredRegion] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [modalLocation, setModalLocation] = useState(null);
  const [flippingCardId, setFlippingCardId] = useState(null);
  const cardsRef = useRef(null);
  const cardElementRefs = useRef({});

  const eyebrow = content?.eyebrow || 'New Zealand, Beautifully Connected';
  const headerTitle = content?.title || expeditionsHeader.title;
  const headerDescription = content?.description || expeditionsHeader.description;
  const buttonText = content?.buttonText || expeditionsHeader.buttonText || 'EXPLORE OUR DESTINATIONS';
  const mapBgImage = content?.mapBgImage || '/mapbg5.jpeg';
  const allCards = content?.cards && content.cards.length > 0 ? content.cards : expeditionsData;

  const activeRegionId = hoveredRegion || selectedRegion;
  const visibleCards = showAll
    ? allCards
    : allCards.slice(0, INITIAL_VISIBLE_COUNT);

  // Refresh ScrollTrigger whenever grid height expands or collapses
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(raf);
  }, [showAll]);

  const handleMapSelect = (id) => {
    const resolvedCardId = id === 'queenstown-wanaka' ? 'queenstown' : id;
    const idx = allCards.findIndex((item) => item.id === resolvedCardId);
    const needsExpand = idx >= INITIAL_VISIBLE_COUNT && !showAll;

    setSelectedRegion(id);
    if (idx === -1) return;
    if (needsExpand) {
      setShowAll(true);
    }

    const scrollToTarget = () => {
      const targetEl = cardElementRefs.current[resolvedCardId] || cardsRef.current;
      if (!targetEl) return;
      if (lenis) {
        lenis.scrollTo(targetEl, { offset: -120, duration: 1.0 });
      } else {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };

    if (needsExpand) {
      requestAnimationFrame(() => requestAnimationFrame(scrollToTarget));
    } else {
      requestAnimationFrame(scrollToTarget);
    }
  };

  const handleCardClick = (card) => {
    setSelectedRegion(card.id);
    setFlippingCardId(card.id);
    setModalLocation(card);
  };

  const handleCloseModal = () => {
    setModalLocation(null);
    setFlippingCardId(null);
  };

  const remainingCount = Math.max(0, allCards.length - INITIAL_VISIBLE_COUNT);

  return (
    <section
      id="expeditions"
      className={`relative z-20 bg-[#F6F9F8] text-[#16211E] ${className}`.trim()}
    >
      {/* 1) Solid Background Text Header Block */}
      <div className="bg-[#F6F9F8] pt-16 md:pt-22 pb-10 md:pb-14 px-6 sm:px-10 lg:px-12">
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
          <span className="text-[#1F4D3F] text-[11px] tracking-[0.26em] font-semibold uppercase mb-3.5">
            {eyebrow}
          </span>
          <h2 className="text-[38px] sm:text-[50px] md:text-[64px] leading-[1.08] font-display font-medium text-[#1F4D3F] tracking-[-0.015em]">
            {headerTitle}
          </h2>
          <p className="text-sm sm:text-base max-w-2xl mx-auto text-center mt-5 text-[#1E2E29] font-normal leading-[1.7]">
            {headerDescription}
          </p>
          <a
            href={getEscapeDestinationUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#1F4D3F] hover:bg-[#173B30] px-7 py-3.5 rounded-none text-[11px] tracking-[0.18em] uppercase mt-7 text-[#DDE8E7] transition-[background-color,box-shadow] duration-200 hover:shadow-[0_10px_24px_rgba(31,77,63,0.22)] font-semibold"
          >
            {buttonText}
          </a>
        </div>
      </div>

      {/* 2) Full-Width Background Image + South Island Map (Shifted Left) + Distance Panel (Right) */}
      <div className="relative w-full overflow-hidden py-12 md:py-16 px-4 sm:px-6 lg:px-10">
        <img
          src={mapBgImage}
          alt="South Island New Zealand Alpine Landscape"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#141C1A]/20 via-transparent to-[#141C1A]/30 pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-4">
          {/* Left: Larger South Island Map as the primary visual focus */}
          <div className="lg:col-span-8 xl:col-span-9 flex justify-center lg:justify-start">
            <NewZealandMap
              activeRegionId={activeRegionId}
              onSelectRegion={handleMapSelect}
              onHoverRegion={setHoveredRegion}
            />
          </div>

          {/* Right: Compact Journey Distance & Travel Time Card from Christchurch */}
          <div className="lg:col-span-4 xl:col-span-3 w-full max-w-[310px] mx-auto lg:ml-auto lg:mr-0">
            <div className="bg-[#F6F9F8]/95 backdrop-blur-md border border-[#1F4D3F]/20 rounded-2xl p-4 sm:p-5 shadow-[0_20px_50px_rgba(0,0,0,0.26)] text-[#16211E]">
              {/* Day Journeys */}
              <div>
                <span className="block text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#1F4D3F]">
                  Day Journeys
                </span>
                <p className="text-[11px] text-[#4A5B56] mt-0.5 mb-2.5">
                  Out in the morning. Home by evening.
                </p>

                <div className="border-t border-[#1F4D3F]/25 divide-y divide-[#1F4D3F]/15">
                  {DAY_JOURNEYS.map((item) => {
                    const isRowActive = activeRegionId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setHoveredRegion(item.id)}
                        onMouseLeave={() => setHoveredRegion(null)}
                        onClick={() => handleMapSelect(item.id)}
                        className={`w-full flex items-center justify-between gap-2 py-1.5 px-1.5 -mx-1.5 rounded-md text-left transition-colors cursor-pointer ${
                          isRowActive ? 'bg-[#E4EEEC]' : 'hover:bg-[#E4EEEC]/65'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span className="w-[18px] h-[18px] rounded-full bg-[#1F4D3F] text-[#F6F9F8] text-[9.5px] font-semibold flex items-center justify-center shrink-0 tabular-nums">
                            {item.num}
                          </span>
                          <span className="text-[12.5px] font-medium text-[#16211E] truncate">
                            {item.name}
                          </span>
                        </span>
                        <span className="text-[11px] font-medium text-[#1F4D3F] whitespace-nowrap shrink-0 tabular-nums">
                          {item.time}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Extended Journeys */}
              <div className="mt-4">
                <span className="block text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#1F4D3F]">
                  Extended Journeys
                </span>
                <p className="text-[11px] text-[#4A5B56] mt-0.5 mb-2.5">
                  Further, slower. Stay a night or two.
                </p>

                <div className="border-t border-[#1F4D3F]/25 divide-y divide-[#1F4D3F]/15">
                  {EXTENDED_JOURNEYS.map((item) => {
                    const isRowActive =
                      activeRegionId === item.id ||
                      (item.id === 'queenstown-wanaka' &&
                        (activeRegionId === 'queenstown' || activeRegionId === 'wanaka'));
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setHoveredRegion(item.id)}
                        onMouseLeave={() => setHoveredRegion(null)}
                        onClick={() => handleMapSelect(item.id)}
                        className={`w-full flex items-center justify-between gap-2 py-1.5 px-1.5 -mx-1.5 rounded-md text-left transition-colors cursor-pointer ${
                          isRowActive ? 'bg-[#E4EEEC]' : 'hover:bg-[#E4EEEC]/65'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-[18px] h-[18px] rounded-full border-[1.5px] border-[#1F4D3F] text-[9.5px] font-semibold flex items-center justify-center shrink-0 tabular-nums transition-colors ${
                              isRowActive
                                ? 'bg-[#1F4D3F] text-[#F6F9F8]'
                                : 'bg-transparent text-[#1F4D3F]'
                            }`}
                          >
                            {item.num}
                          </span>
                          <span className="text-[12.5px] font-medium text-[#16211E] truncate">
                            {item.name}
                          </span>
                        </span>
                        <span className="text-[11px] font-medium text-[#1F4D3F] whitespace-nowrap shrink-0 tabular-nums">
                          {item.time}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Footer Note */}
              <p className="mt-3.5 pt-2.5 border-t border-[#1F4D3F]/15 text-[10.5px] text-[#4A5B56]">
                Dashed lines: overnight recommended.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3) South Island Location Cards (4 visible initially on Desktop & Mobile + Explore More for all 9) */}
      <div className="bg-[#E4EEEC] py-14 sm:py-16 md:py-24 px-4 sm:px-6">
        <div className="max-w-[1440px] mx-auto">
          <div
            ref={cardsRef}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 relative z-20"
            style={{ perspective: '1200px' }}
          >
            {visibleCards.map((card) => {
              const isActive = activeRegionId === card.id;
              const isFlipping = flippingCardId === card.id;
              const hasOtherActive = Boolean(activeRegionId && !isActive);

              return (
                <motion.div
                  key={card.id}
                  id={`destination-${card.id}`}
                  ref={(el) => {
                    if (el) cardElementRefs.current[card.id] = el;
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Explore ${card.title}`}
                  onClick={() => handleCardClick(card)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleCardClick(card);
                    }
                  }}
                  onMouseEnter={() => setHoveredRegion(card.id)}
                  onMouseLeave={() => setHoveredRegion(null)}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{
                    rotateY: isFlipping ? 180 : 0,
                    y: isActive && !isFlipping ? -8 : 0,
                    scale: isFlipping ? 0.94 : isActive ? 1.03 : 1,
                    opacity: isFlipping ? 0.45 : hasOtherActive ? 0.78 : 1,
                  }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className={`scroll-mt-28 aspect-[4/3] rounded-none overflow-hidden relative group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4D3F] ${
                    isActive
                      ? 'ring-2 ring-[#1F4D3F] z-30'
                      : 'z-10'
                  }`}
                >
                  {/* Top-Left Pin Icon Badge matching Map Pin */}
                  <div
                    className={`absolute top-3.5 left-3.5 z-20 w-8 h-8 rounded-none flex items-center justify-center transition-colors duration-300 border ${
                      isActive
                        ? 'bg-[#1F4D3F] border-[#DDE8E7] text-[#DDE8E7]'
                        : 'border-[#1F4D3F]/20 bg-[#F6F9F8]/90 text-[#1F4D3F] backdrop-blur-sm group-hover:bg-white'
                    }`}
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z" />
                    </svg>
                  </div>

                  {/* Card Full-Bleed Photography */}
                  <img
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                    decoding="async"
                    className={`w-full h-full object-cover transition-transform duration-700 ease-out ${
                      isActive ? 'scale-105' : 'group-hover:scale-105'
                    }`}
                  />

                  {/* Bottom Dark Gradient Overlay with Typography */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141C1A]/95 via-[#141C1A]/40 to-transparent p-5 sm:p-6 flex flex-col justify-end text-[#F6F9F8] pointer-events-none">
                    <span className="text-[11px] text-[#DDE8E7]/90 tracking-wider font-light uppercase">
                      {card.subtitle}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-display font-medium text-[#F6F9F8] mt-1 leading-snug">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[#B7C8C4] font-light mt-2 line-clamp-2 leading-relaxed">
                      {card.highlights}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Explore More / Show Less Toggle Button */}
          {remainingCount > 0 && (
            <div className="mt-10 sm:mt-12 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="inline-flex items-center gap-2.5 border border-[#1F4D3F] bg-[#1F4D3F] hover:bg-[#173B30] text-[#DDE8E7] px-7 py-3.5 rounded-none text-xs tracking-[0.2em] uppercase font-semibold transition-colors duration-200 cursor-pointer min-h-[44px]"
              >
                {showAll ? (
                  <>
                    <span>Show Less</span>
                    <ChevronUp className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <span>Explore More</span>
                    <ChevronDown className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Flip Popup Image Slider Modal with Bond Escape Cross-Link (lazy-loaded on open) */}
      {modalLocation && (
        <LocationFlipModal location={modalLocation} onClose={handleCloseModal} escapeUrl={ESCAPE_SITE_URL} />
      )}
    </section>
  );
}
