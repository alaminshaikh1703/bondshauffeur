"use client";
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, ArrowUpRight } from 'lucide-react';
import { useLenis } from 'lenis/react';

const SLIDE_EASE = [0.22, 1, 0.36, 1];
const SLIDE_DURATION_S = 0.72;
const INITIAL_FIRST_SLIDE_MS = 2560; // 0.56s modal flip-in + 2.0s full stay on first slide
const LOOP_FIRST_SLIDE_MS = 2720;    // 0.72s smooth glide + 2.0s full stay on first slide
const OTHER_SLIDE_MS = 1820;         // 0.72s smooth glide + 1.1s calm viewing pause

export default function LocationFlipModal({ location, onClose, escapeUrl = '' }) {
  const lenis = useLenis();
  const images =
    location?.gallery && location.gallery.length > 0
      ? location.gallery
      : location?.image
      ? [location.image]
      : [];

  const total = images.length;
  const hasMultiple = total > 1;

  // Seamless infinite track: [lastClone, ...images, firstClone]
  // Real slide 0 sits at trackIndex = 1
  const extendedImages = hasMultiple
    ? [images[total - 1], ...images, images[0]]
    : images;

  const [realIndex, setRealIndex] = useState(0);
  const [slideTick, setSlideTick] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isTapPaused, setIsTapPaused] = useState(false);

  const isPaused = isHovered || isDragging || isTapPaused;

  const trackIndexRef = useRef(hasMultiple ? 1 : 0);
  const animControlsRef = useRef(null);
  const pointerStartXRef = useRef(null);
  const pointerTypeRef = useRef('mouse');
  const isInitialOpenRef = useRef(true);

  const xPercent = useMotionValue(hasMultiple ? -100 : 0);
  const xStyle = useTransform(xPercent, (v) => `${v}%`);

  // Reset to first slide whenever a new location opens
  useEffect(() => {
    if (animControlsRef.current) {
      animControlsRef.current.stop();
      animControlsRef.current = null;
    }
    const startTrack = hasMultiple ? 1 : 0;
    trackIndexRef.current = startTrack;
    isInitialOpenRef.current = true;
    xPercent.jump(-startTrack * 100);
    setRealIndex(0);
    setIsDragging(false);
    setIsHovered(false);
    setIsTapPaused(false);
    setSlideTick((t) => t + 1);
  }, [location?.id, hasMultiple, xPercent]);

  // Preload & decode all gallery images immediately for zero-stutter GPU sliding
  useEffect(() => {
    if (!images.length) return;
    images.forEach((src) => {
      const img = new window.Image();
      img.src = src;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
    });
  }, [location?.id]);

  const paginate = useCallback(
    (newDirection) => {
      if (!hasMultiple) return;

      if (animControlsRef.current) {
        animControlsRef.current.stop();
        animControlsRef.current = null;
      }

      isInitialOpenRef.current = false;

      let currentTrack = trackIndexRef.current;

      // If sitting on or heading past a clone boundary, jump seamlessly to the equivalent real slide first
      if (newDirection > 0 && currentTrack >= total + 1) {
        currentTrack = 1;
        xPercent.jump(-100);
      } else if (newDirection < 0 && currentTrack <= 0) {
        currentTrack = total;
        xPercent.jump(-total * 100);
      }

      const nextTrack = currentTrack + newDirection;
      trackIndexRef.current = nextTrack;

      const nextReal = (nextTrack - 1 + total) % total;
      setRealIndex(nextReal);
      setSlideTick((t) => t + 1);

      const controls = animate(xPercent, -nextTrack * 100, {
        duration: SLIDE_DURATION_S,
        ease: SLIDE_EASE,
        onComplete: () => {
          if (trackIndexRef.current === total + 1) {
            trackIndexRef.current = 1;
            xPercent.jump(-100);
          } else if (trackIndexRef.current === 0) {
            trackIndexRef.current = total;
            xPercent.jump(-total * 100);
          }
        },
      });

      animControlsRef.current = controls;
    },
    [hasMultiple, total, xPercent]
  );

  // Clean up any running animation on unmount
  useEffect(() => {
    return () => {
      if (animControlsRef.current) {
        animControlsRef.current.stop();
      }
    };
  }, []);

  // Auto-slide: pauses immediately on mouse hover, pointer hold, or touch tap; resumes when free
  useEffect(() => {
    if (!location || !hasMultiple || isPaused) return;

    const delay =
      realIndex === 0
        ? isInitialOpenRef.current
          ? INITIAL_FIRST_SLIDE_MS
          : LOOP_FIRST_SLIDE_MS
        : OTHER_SLIDE_MS;

    const timer = setTimeout(() => {
      paginate(1);
    }, delay);

    return () => clearTimeout(timer);
  }, [location?.id, hasMultiple, isPaused, realIndex, slideTick, paginate]);

  // Lock page & Lenis scroll and listen for keyboard navigation while open
  useEffect(() => {
    if (!location) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lenis?.stop();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') paginate(1);
      else if (e.key === 'ArrowLeft') paginate(-1);
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      lenis?.start();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [location, onClose, paginate, lenis]);

  // Pointer swipe & tap-to-pause support
  const handlePointerDown = (e) => {
    if (!hasMultiple) return;
    pointerStartXRef.current = e.clientX;
    pointerTypeRef.current = e.pointerType || 'mouse';
    setIsDragging(true);
  };

  const handlePointerUp = (e) => {
    if (pointerStartXRef.current === null) return;
    const deltaX = e.clientX - pointerStartXRef.current;
    pointerStartXRef.current = null;
    setIsDragging(false);

    if (deltaX < -45) {
      setIsTapPaused(false);
      paginate(1);
    } else if (deltaX > 45) {
      setIsTapPaused(false);
      paginate(-1);
    } else if (Math.abs(deltaX) < 10 && pointerTypeRef.current !== 'mouse') {
      // On touch/pen devices, tapping the image toggles pause/play
      setIsTapPaused((prev) => !prev);
    }
  };

  const handlePointerCancel = () => {
    pointerStartXRef.current = null;
    setIsDragging(false);
  };

  return (
    <AnimatePresence>
      {location && (
        <motion.div
          key="location-flip-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={location.title}
          data-lenis-prevent
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#04101D]/80 backdrop-blur-md p-3 sm:p-6 md:p-10"
          style={{ perspective: '1600px' }}
        >
          {/* 3D Flip-In Mobile-First Popup Card */}
          <motion.div
            key={location.id}
            initial={{ rotateY: -88, scale: 0.84, opacity: 0 }}
            animate={{ rotateY: 0, scale: 1, opacity: 1 }}
            exit={{ rotateY: 72, scale: 0.88, opacity: 0 }}
            transition={{ duration: 0.56, ease: SLIDE_EASE }}
            onClick={(e) => e.stopPropagation()}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            style={{ backfaceVisibility: 'hidden' }}
            className="relative w-full max-w-[440px] sm:max-w-[680px] lg:max-w-[920px] h-[74dvh] max-h-[620px] sm:h-auto sm:aspect-[16/10] sm:max-h-[82vh] rounded-[16px] sm:rounded-[20px] overflow-hidden bg-[#061524] ring-1 ring-white/15 select-none"
          >
            {/* Top Bar Controls: Slide Counter + Bond Escape Bridge + Close Button */}
            <div className="absolute top-3.5 left-3.5 right-3.5 sm:top-5 sm:left-5 sm:right-5 z-30 flex items-center justify-between gap-2 pointer-events-none">
              <div className="pointer-events-auto flex items-center gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-[11px] font-medium tracking-[0.2em] text-white/95 tabular-nums">
                  <span>{String(realIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
                  {hasMultiple && isPaused && (
                    <span className="text-[9px] tracking-[0.16em] uppercase text-[#D4AF37] border-l border-white/20 pl-2">
                      Paused
                    </span>
                  )}
                </div>
                {escapeUrl && (
                  <a
                    href={`${escapeUrl.replace(/\/$/, '')}/destinations?region=${encodeURIComponent(location.id)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-black/45 hover:bg-[#D4AF37]/30 backdrop-blur-md border border-[#D4AF37]/40 text-[10px] sm:text-[11px] font-medium tracking-[0.14em] uppercase text-[#F5D77F] hover:text-white transition-all duration-200"
                  >
                    <span>Explore in Bond Escape</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close location preview"
                className="pointer-events-auto w-11 h-11 rounded-full bg-black/45 hover:bg-black/70 active:scale-95 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all duration-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Smooth GPU-Composited Infinite Horizontal Slider Track */}
            <div
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerCancel}
              onPointerCancel={handlePointerCancel}
              className="relative w-full h-full overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing"
            >
              <motion.div
                style={{ x: xStyle }}
                className="flex w-full h-full will-change-transform"
              >
                {extendedImages.map((src, idx) => {
                  const slideRealIdx = hasMultiple
                    ? (idx - 1 + total) % total
                    : idx;
                  const isFirstSlide = slideRealIdx === 0;

                  return (
                    <div
                      key={`${location.id}-track-${idx}`}
                      className="relative w-full h-full shrink-0 overflow-hidden"
                    >
                      <img
                        src={src}
                        alt={
                          isFirstSlide
                            ? location.title
                            : `${location.title} — view ${slideRealIdx + 1}`
                        }
                        loading="eager"
                        decoding="async"
                        draggable={false}
                        className="w-full h-full object-cover object-center pointer-events-none select-none"
                      />

                      {/* Heading & Little Bio on First Image (Slide 0) */}
                      {isFirstSlide && (
                        <div className="absolute inset-x-0 bottom-0 pt-24 pb-20 sm:pb-24 px-5 sm:px-8 md:px-10 bg-gradient-to-t from-black/85 via-black/45 to-transparent pointer-events-none">
                          <span className="inline-block text-[10px] sm:text-xs tracking-[0.24em] uppercase text-[#D4AF37] font-medium mb-2">
                            {location.subtitle}
                          </span>
                          <h3 className="text-2xl sm:text-3xl md:text-4xl font-display font-medium text-white leading-tight tracking-tight">
                            {location.title}
                          </h3>
                          <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm md:text-base text-white/85 font-light leading-relaxed max-w-xl">
                            {location.bio || location.highlights}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </motion.div>
            </div>

            {/* Unified Pill Sliding Buttons (Prev / Next Circular Controls Inside One Pill) */}
            {hasMultiple && (
              <div className="absolute bottom-4 sm:bottom-5 inset-x-0 z-30 flex items-center justify-center pointer-events-none">
                <div className="pointer-events-auto inline-flex items-center gap-2.5 p-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15 shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
                  <button
                    type="button"
                    onClick={() => paginate(-1)}
                    aria-label="Previous image"
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/[0.08] hover:bg-[#D4AF37]/25 active:scale-95 border border-white/15 hover:border-[#D4AF37]/60 text-white/90 hover:text-[#F5D77F] shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_2px_8px_rgba(0,0,0,0.3)] flex items-center justify-center transition-all duration-200 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4 sm:w-[18px] sm:h-[18px] stroke-[2]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => paginate(1)}
                    aria-label="Next image"
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/[0.08] hover:bg-[#D4AF37]/25 active:scale-95 border border-white/15 hover:border-[#D4AF37]/60 text-white/90 hover:text-[#F5D77F] shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_2px_8px_rgba(0,0,0,0.3)] flex items-center justify-center transition-all duration-200 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4 sm:w-[18px] sm:h-[18px] stroke-[2]" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
