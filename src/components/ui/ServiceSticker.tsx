"use client";

import React from "react";
import {
  Plane,
  Briefcase,
  Clock,
  Route,
  Mountain,
  Gem,
} from "lucide-react";

type IconKind =
  | "airport"
  | "corporate"
  | "hourly"
  | "intercity"
  | "excursion"
  | "lifestyle";

function resolveIconKind(label: string): IconKind {
  const s = label.toLowerCase();
  if (s.includes("airport") || s.includes("arrival") || s.includes("departure") || s.includes("flight")) {
    return "airport";
  }
  if (s.includes("corporate") || s.includes("executive") || s.includes("enterprise") || s.includes("event")) {
    return "corporate";
  }
  if (s.includes("disposal") || s.includes("hourly") || s.includes("standby")) {
    return "hourly";
  }
  if (s.includes("excursion") || s.includes("tour") || s.includes("scenic")) {
    return "excursion";
  }
  if (s.includes("lifestyle") || s.includes("occasion") || s.includes("concierge") || s.includes("wedding")) {
    return "lifestyle";
  }
  return "intercity";
}

const ICON_MAP: Record<IconKind, React.ElementType> = {
  airport: Plane,
  corporate: Briefcase,
  hourly: Clock,
  intercity: Route,
  excursion: Mountain,
  lifestyle: Gem,
};

export function ServiceSticker({
  label,
  className = "mb-5",
}: {
  label: string;
  className?: string;
}) {
  const Icon = ICON_MAP[resolveIconKind(label)];

  return (
    <div
      className={`w-11 h-11 rounded-none bg-[#F6F9F8] border border-[#1F4D3F]/20 text-[#1F4D3F] flex items-center justify-center transition-colors duration-200 group-hover:bg-[#1F4D3F] group-hover:text-[#DDE8E7] group-hover:border-[#1F4D3F] ${className}`}
      aria-hidden="true"
    >
      <Icon className="w-5 h-5" strokeWidth={1.4} />
    </div>
  );
}

export default ServiceSticker;
