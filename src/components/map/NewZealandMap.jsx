"use client";
import React from 'react';

const CHRISTCHURCH_HUB = {
  id: 'christchurch',
  title: 'Christchurch',
  sub: 'Home Base · Bond Chauffeur',
  x: 61.52,
  y: 39.84,
};

const southIslandPins = [
  {
    id: 'akaroa',
    num: 1,
    title: 'Akaroa',
    sub: 'Banks Peninsula',
    time: '1½ hrs',
    type: 'day',
    x: 63.55,
    y: 47.95,
    curve: [18, 4],
  },
  {
    id: 'hanmer-springs',
    num: 2,
    title: 'Hanmer Springs',
    sub: 'Alpine Thermal Village',
    time: '1¾ hrs',
    type: 'day',
    x: 61.8,
    y: 31.5,
    curve: [-12, -4],
  },
  {
    id: 'arthurs-pass',
    num: 3,
    title: "Arthur's Pass",
    sub: 'Southern Alps Crossing',
    time: '2 hrs',
    type: 'day',
    x: 53.6,
    y: 34.8,
    curve: [-6, -16],
  },
  {
    id: 'kaikoura',
    num: 4,
    title: 'Kaikōura',
    sub: 'Pacific Coastline',
    time: '2½ hrs',
    type: 'day',
    x: 70.6,
    y: 29.0,
    curve: [14, -14],
  },
  {
    id: 'lake-tekapo',
    num: 5,
    title: 'Lake Tekapo',
    sub: 'Mackenzie Basin',
    time: '3 hrs · full day',
    type: 'day',
    x: 50.2,
    y: 52.8,
    curve: [-10, 12],
  },
  {
    id: 'aoraki-mount-cook',
    num: 6,
    title: 'Aoraki / Mount Cook',
    sub: 'Southern Alps',
    time: '4 hrs',
    type: 'extended',
    x: 44.2,
    y: 48.8,
    curve: [-18, -12],
  },
  {
    id: 'wanaka',
    num: 7,
    title: 'Wānaka',
    sub: 'Southern Lakes',
    time: '6½–7 hrs',
    type: 'extended',
    x: 39.24,
    y: 58.03,
    curve: [-24, -8],
  },
  {
    id: 'queenstown',
    num: 7,
    title: 'Queenstown',
    sub: 'Lake Wakatipu',
    time: '6½–7 hrs',
    type: 'extended',
    x: 35.26,
    y: 64.16,
    curve: [-16, 16],
  },
  {
    id: 'fiordland',
    num: 8,
    title: 'Fiordland',
    sub: 'Milford · Te Anau',
    time: 'by arrangement',
    type: 'extended',
    x: 20.68,
    y: 74.32,
    curve: [-26, 20],
  },
];

// Convert % coordinates to SVG viewBox="0 0 900 600"
const toSvgX = (pct) => (pct / 100) * 900;
const toSvgY = (pct) => (pct / 100) * 600;

export default function NewZealandMap({ activeRegionId, onSelectRegion, onHoverRegion }) {
  const hubX = toSvgX(CHRISTCHURCH_HUB.x);
  const hubY = toSvgY(CHRISTCHURCH_HUB.y);

  const isRouteActive = (pinId) => {
    if (!activeRegionId) return false;
    if (activeRegionId === 'queenstown-wanaka') {
      return pinId === 'queenstown' || pinId === 'wanaka';
    }
    return activeRegionId === pinId;
  };

  const hasAnyActive = Boolean(activeRegionId && activeRegionId !== 'christchurch');

  return (
    <div className="relative w-full max-w-[980px] aspect-[3/2] mx-auto lg:mx-0 lg:-ml-6 my-1 flex items-center justify-center select-none">
      {/* Custom South Island Topographic Map Artwork */}
      <img
        src="/south-island-map.png"
        alt="South Island New Zealand Topographic Map"
        draggable={false}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-contain pointer-events-none select-none transition-opacity duration-500"
      />

      {/* SVG Layer: Christchurch 2-Ring Center Hub + Dotted Route Lines to Every Destination */}
      <svg
        viewBox="0 0 900 600"
        className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="1" stdDeviation="2.2" floodColor="#141C1A" floodOpacity="0.65" />
          </filter>
        </defs>

        {/* Dotted / Dashed Curved Route Lines radiating from Christchurch */}
        {southIslandPins.map((pin) => {
          const tx = toSvgX(pin.x);
          const ty = toSvgY(pin.y);
          const mx = (hubX + tx) / 2 + (pin.curve?.[0] || 0);
          const my = (hubY + ty) / 2 + (pin.curve?.[1] || 0);
          const active = isRouteActive(pin.id);
          const pathD = `M ${hubX} ${hubY} Q ${mx} ${my} ${tx} ${ty}`;
          const dash = pin.type === 'extended' ? '7 7' : '3 6';

          return (
            <g key={`route-${pin.id}`}>
              {/* Subtle Ice-Sage contrast halo so #1F4D3F pops over dark alpine terrain */}
              <path
                d={pathD}
                fill="none"
                stroke="#DDE8E7"
                strokeWidth={active ? 5.2 : 3.8}
                strokeDasharray={dash}
                strokeLinecap="round"
                strokeOpacity={active ? 0.95 : hasAnyActive ? 0.25 : 0.78}
                style={{ transition: 'stroke-opacity 240ms ease, stroke-width 240ms ease' }}
              />
              {/* Crisp Deep Forest Green (#1F4D3F) dotted/dashed route */}
              <path
                d={pathD}
                fill="none"
                stroke="#1F4D3F"
                strokeWidth={active ? 3.2 : 2.3}
                strokeDasharray={dash}
                strokeLinecap="round"
                strokeOpacity={active ? 1 : hasAnyActive ? 0.35 : 0.98}
                style={{ transition: 'stroke-opacity 240ms ease, stroke-width 240ms ease' }}
              />
            </g>
          );
        })}

        {/* Christchurch Home Base: 2 Concentric Rings in #1F4D3F with Ice-Sage Contrast Halo */}
        <g>
          <circle
            cx={hubX}
            cy={hubY}
            r="26"
            fill="rgba(221, 232, 231, 0.24)"
            stroke="#DDE8E7"
            strokeWidth="4"
            strokeOpacity="0.85"
          />
          <circle
            cx={hubX}
            cy={hubY}
            r="26"
            fill="none"
            stroke="#1F4D3F"
            strokeWidth="2.2"
          />
          <circle
            cx={hubX}
            cy={hubY}
            r="16"
            fill="rgba(221, 232, 231, 0.34)"
            stroke="#DDE8E7"
            strokeWidth="3.8"
            strokeOpacity="0.9"
          />
          <circle
            cx={hubX}
            cy={hubY}
            r="16"
            fill="none"
            stroke="#1F4D3F"
            strokeWidth="2.2"
          />
        </g>
      </svg>

      {/* Christchurch Center Hub Interactive Pin + Home Base Pill */}
      <button
        type="button"
        aria-label="Christchurch — Home Base, Bond Chauffeur"
        style={{ top: `${CHRISTCHURCH_HUB.y}%`, left: `${CHRISTCHURCH_HUB.x}%` }}
        onClick={(e) => {
          e.stopPropagation();
          onSelectRegion('christchurch');
        }}
        onMouseEnter={() => onHoverRegion('christchurch')}
        onMouseLeave={() => onHoverRegion(null)}
        onFocus={() => onHoverRegion('christchurch')}
        onBlur={() => onHoverRegion(null)}
        className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer z-40 p-2 bg-transparent border-0"
      >
        <span className="block w-4 h-4 rounded-full bg-[#1F4D3F] border-2 border-white shadow-[0_0_16px_rgba(255,255,255,0.9)] transition-transform duration-200 group-hover:scale-125" />

        {/* Always-visible crisp Home Base pill next to Christchurch */}
        <span className="hidden sm:block absolute left-full ml-4 top-1/2 -translate-y-1/2 whitespace-nowrap bg-[#F6F9F8]/95 backdrop-blur-md text-[#16211E] px-3 py-1.5 rounded-lg shadow-lg border border-[#1F4D3F]/20 pointer-events-none text-left">
          <span className="block text-xs font-semibold text-[#1F4D3F] leading-tight">
            Christchurch
          </span>
          <span className="block text-[9px] font-semibold uppercase tracking-[0.14em] text-[#4A5B56] mt-0.5">
            Home Base · Bond Chauffeur
          </span>
        </span>
      </button>

      {/* Destination Pins */}
      {southIslandPins.map((pin) => {
        const active = isRouteActive(pin.id);

        return (
          <button
            key={pin.id}
            type="button"
            aria-label={`Select ${pin.title} — ${pin.time} from Christchurch`}
            style={{ top: `${pin.y}%`, left: `${pin.x}%` }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectRegion(pin.id);
            }}
            onMouseEnter={() => onHoverRegion(pin.id)}
            onMouseLeave={() => onHoverRegion(null)}
            onFocus={() => onHoverRegion(pin.id)}
            onBlur={() => onHoverRegion(null)}
            className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer z-30 p-2 bg-transparent border-0"
          >
            {active && (
              <span className="absolute inset-0 rounded-full bg-[#DDE8E7]/50 animate-ping pointer-events-none" />
            )}
            <span
              className={`block w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full transition-[transform,background-color,border-color,box-shadow] duration-200 border-2 ${
                active
                  ? 'bg-[#1F4D3F] border-white shadow-[0_0_18px_rgba(221,232,231,0.95)] scale-125'
                  : 'bg-white border-[#1F4D3F] shadow-[0_0_12px_rgba(20,28,26,0.5)] hover:bg-[#1F4D3F] hover:border-white hover:scale-125'
              }`}
            />

            {/* Location Name & Time Tooltip on Hover / Active */}
            <span
              className={`block absolute bottom-full mb-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#141C1A]/95 backdrop-blur-md text-[#F6F9F8] px-3 py-1.5 rounded-lg shadow-2xl pointer-events-none transition-[opacity,transform] duration-200 border border-[#DDE8E7]/25 z-40 ${
                active
                  ? 'opacity-100 translate-y-0 scale-100'
                  : 'opacity-0 translate-y-1 scale-95'
              }`}
            >
              <span className="block text-xs font-medium tracking-wide">{pin.title}</span>
              <span className="block text-[10px] text-[#DDE8E7] tracking-wider font-normal mt-0.5 tabular-nums">
                {pin.time} · {pin.sub}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
