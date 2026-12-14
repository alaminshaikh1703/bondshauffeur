"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useLenis } from "lenis/react";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function BaseModal({ isOpen, onClose, title, children }: ModalProps) {
  const lenis = useLenis();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    lenis?.stop();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      lenis?.start();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, lenis]);

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-lenis-prevent
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto overscroll-contain animate-in fade-in duration-200"
    >
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      <div
        className="relative w-full max-w-lg bg-[#141C1A] border border-[#DDE8E7]/15 rounded-none p-6 sm:p-8 shadow-2xl z-10 animate-in zoom-in-95 duration-200 text-[#F6F9F8] max-h-[90vh] overflow-y-auto scrollbar-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#DDE8E7]/12 mb-6">
          <h3 className="text-xl font-medium tracking-tight text-[#F6F9F8]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-[#B7C8C4] hover:text-white hover:bg-[#DDE8E7]/10 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}

export function ServiceDetailModal({
  isOpen,
  onClose,
  service,
}: {
  isOpen: boolean;
  onClose: () => void;
  service: {
    category: string;
    title: string;
    body: string;
    image: string;
  } | null;
}) {
  const lenis = useLenis();
  if (!service) return null;

  return (
    <BaseModal isOpen={isOpen} onClose={onClose} title={service.category}>
      <div className="space-y-4">
        <div className="w-full aspect-[2/1] rounded-none overflow-hidden bg-black/20">
          <img
            src={service.image}
            alt={service.title}
            decoding="async"
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <h4 className="text-lg font-medium text-[#F6F9F8] mb-2">{service.title}</h4>
          <p className="text-sm text-[#B7C8C4] leading-relaxed font-light">{service.body}</p>
        </div>
        <div className="p-4 rounded-none bg-[#1A2421] border border-[#DDE8E7]/12 text-xs text-[#B7C8C4] space-y-1.5">
          <div className="font-semibold text-[#F6F9F8]">Included with every booking:</div>
          <div>• Professional, licensed and background-checked chauffeur</div>
          <div>• Flight tracking and automatic delay adjustments</div>
          <div>• Curated Mercedes-Benz, BMW, and Audi vehicle classes</div>
          <div>• Chilled bottled water and multi-device phone chargers</div>
        </div>
        <button
          type="button"
          onClick={() => {
            onClose();
            setTimeout(() => {
              const widget = document.getElementById("booking-form");
              if (widget) {
                if (lenis) {
                  lenis.scrollTo(widget, { offset: -96, duration: 1.1 });
                } else {
                  widget.scrollIntoView({ behavior: "smooth" });
                }
              }
            }, 80);
          }}
          className="w-full py-3.5 rounded-none bg-[#DDE8E7] hover:bg-white text-[#141C1A] font-semibold text-xs uppercase tracking-[0.18em] transition-colors cursor-pointer"
        >
          Book this service
        </button>
      </div>
    </BaseModal>
  );
}

export { BookRideModal, type BookRideInitialValues, type BookRideModalProps } from "./BookRideModal";
