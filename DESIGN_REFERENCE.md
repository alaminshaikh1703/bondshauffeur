# Bond Chauffeur — Reference Web Design Specification

**Source URL:** https://bondnewdesignch.vercel.app/  
**Document Title:** `Bond Chauffeur — Private Chauffeur Services in New Zealand`  
**Captured Viewport:** `1440×900` Desktop (Total document height: `8860px`)  
**Architecture:** Editorial Luxury Single-Page Layout (alternating Dark Forest `#141C1A`, Crisp Light `#F6F9F8`, and Soft Sage `#E4EEEC` bands)

---

## 1. Visual Identity & Aesthetic Direction

- **Theme:** Quiet Luxury / Editorial New Zealand Alpine & Private Chauffeur aesthetic.
- **Typography Pairing:** High-contrast serif display headings (`Cormorant Garamond`) paired with clean geometric sans-serif UI/body copy (`Manrope`).
- **Color Cadence:** Rhythmic section alternation between deep charcoal-forest dark bands (`#141C1A`), airy off-white bands (`#F6F9F8`), and pale sage bands (`#E4EEEC`).
- **Geometry:** Sharp editorial square (`0px` radius) buttons, cards, and media frames for brand sections; rounded glassmorphism (`12px–16px` radius, `rounded-full` pills) reserved exclusively for the Hero interactive Booking Bar and `8px` radius for the Booking Modal form.

---

## 2. Design Tokens

### 2.1 Typography

**Google Fonts Import:**
```
https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Manrope:wght@400;500;600;700&display=swap
```

| Token | Value | Usage |
|---|---|---|
| `--font-serif` | `"Cormorant Garamond", Georgia, Cambria, "Times New Roman", serif` | `h1`, `h2`, `h3`, `h4` |
| `--font-sans` | `"Manrope", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` | `body`, nav, eyebrows, buttons, forms, footer |
| `--font-mono` | `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` | Numeric indices / utility |

**Type Scale (1440×900 Desktop):**

| Element | Font | Size (Desktop / Tablet / Mobile) | Weight | Line Height | Letter Spacing |
|---|---|---|---|---|---|
| `h1` (Hero) | Cormorant Garamond | `76px` / `66px` / `52px` | `600` | `1.03` | `-0.015em` |
| `h2` (Bond Escape) | Cormorant Garamond | `52px` / `52px` / `40px` | `600` | `1.08` | default |
| `h2` (Approach, Services, Fleet, Destinations) | Cormorant Garamond | `44px` / `44px` / `36px` | `600` | `1.10–1.12` | default |
| `h2` (Pre-Footer CTA) | Cormorant Garamond | `42px` / `42px` / `36px` | `600` | `1.12` | default |
| `h2` (Thoughtful Details) | Cormorant Garamond | `40px` / `40px` / `34px` | `600` | `1.12` | default |
| `h2` (Client Reflections) | Cormorant Garamond | `36px` / `36px` / `32px` | `600` | `1.15` | default |
| `h3` (Services) | Cormorant Garamond | `34px` | `600` | tight | default |
| `h3` (Fleet, Thoughtful Details) | Cormorant Garamond | `25px` | `600` | snug | default |
| `h3` (Approach) | Cormorant Garamond | `23px` | `600` | snug | default |
| `h3` (Destinations, Reviews) | Cormorant Garamond | `21px` | `600` | snug | default |
| Eyebrows | Manrope | `12px` (`10.5px` tags, `10px` figcaptions) | `600`–`700` | `1.4` | `0.22em–0.26em` uppercase |
| Header Nav Links | Manrope | `15px` | `500` | `1.5` | normal |
| Footer Column Headings | Manrope | `11px` | `600` | `1.4` | `0.20em` uppercase |
| Body Copy | Manrope | `15px–16px` | `400`–`500` | `1.6`–`1.7` | normal |

---

### 2.2 Color Palette

| Role | Hex / Value | Usage |
|---|---|---|
| **Dark Canvas** | `#141C1A` | Header (scrolled), Hero, Fleet, Bond Escape, Footer |
| **Dark Media Surface** | `#1A2421` | Fleet vehicle image container background |
| **Light Canvas (`--color-light`)** | `#F6F9F8` | Body default, Approach, Destinations, Reviews |
| **Sage Canvas** | `#E4EEEC` | Services, Thoughtful Details |
| **Deep Forest Accent** | `#1F4D3F` | Light-section headings, eyebrows, rules, primary light-bg buttons, modal submit |
| **Deep Forest Hover** | `#173B30` | Hover state for `#1F4D3F` buttons |
| **Pale Ice Sage** | `#DDE8E7` | Dark-section primary buttons, dark-section eyebrows, borders, links |
| **Ink Primary (Light BG)** | `#16211E` | `--color-ink`, base body copy |
| **Ink Secondary (Light BG)** | `#33453F` | Card descriptions |
| **Ink Muted (Light BG)** | `#4A5B56` | Captions, muted metadata |
| **Ink Primary (Dark BG)** | `#F6F9F8` | Headings on dark backgrounds |
| **Ink Secondary (Dark BG)** | `#B7C8C4` | Body/card copy on dark backgrounds |
| **Ink Muted (Dark BG)** | `#9EB0AC` | Footer copy, amenity footnotes |
| **Booking Bar Glass** | `rgba(11, 16, 24, 0.88)` (`#0B1018/88`) | Hero booking bar & tab pills |
| **Booking Input Surface** | `rgba(18, 24, 34, 0.90)` (`#121822/90`) | Booking field cells |
| **Booking Popover Surface** | `#0E141F` | Date picker & time picker dropdowns |
| **Booking Active Tab Border** | `rgba(197, 160, 89, 0.70)` (`#C5A059/70`) | Champagne gold active pill border |
| **Booking Primary CTA** | `linear-gradient(to right, #2563EB, #1D4ED8)` | `Reserve Ride →` button (focus ring `#60A5FA`, shadow `0 8px 24px rgba(37,99,235,0.4)`) |
| **Modal Surface** | `#FFFFFF` (`bg-white`) | Enquiry modal card over `bg-black/70 backdrop-blur-sm` |
| **Modal Inputs** | `bg-neutral-50/70`, `border-neutral-200`, `text-neutral-900` | Form inputs inside modal |

---

### 2.3 Layout, Spacing & Radii

- **`.page-container`**: `max-width: 1600px; margin: 0 auto;`
  - Horizontal padding: `1.5rem` (base), `3rem` (`sm`), `5rem` (`lg`), `7rem` (`xl`), `9rem` (`2xl`).
- **Section Vertical Padding**: `py-24 lg:py-32` (`96px` / `128px`); Thoughtful Details uses `py-20 lg:py-28`.
- **Border Radii**:
  - Editorial buttons, cards, photos: `0px`
  - Modal inputs & submit button: `8px` (`--radius-lg`)
  - Booking input cells: `12px` (`--radius-xl`)
  - Booking bar container: `16px` (`--radius-2xl`)
  - Booking mode tabs & `Reserve Ride` button: `9999px` (`rounded-full`)

---

### 2.4 Button Styles

| Variant | Classes / Specs |
|---|---|
| **Header CTA (`ENQUIRE NOW`)** | `h-11 px-6 rounded-none bg-[#DDE8E7] text-[#141C1A] text-[12px] font-semibold uppercase tracking-[0.16em]` |
| **Dark-BG Primary (`REQUEST A CHAUFFEUR`, `ENQUIRE NOW`)** | `h-12 px-8 rounded-none bg-[#DDE8E7] text-[#141C1A] text-[12px] font-semibold uppercase tracking-[0.18em]` (Fleet uses `h-11 px-7`) |
| **Dark-BG Outline (`EXPLORE BOND ESCAPE`, `SPEAK WITH US`)** | `h-12 px-8 rounded-none border border-[#DDE8E7] bg-transparent text-[#DDE8E7] text-[11px–12px] font-semibold uppercase tracking-[0.18em–0.20em]` |
| **Light-BG Primary (`ARRANGE YOUR JOURNEY →`)** | `h-11 px-7 rounded-none bg-[#1F4D3F] hover:bg-[#173B30] text-[#DDE8E7] text-[11px] font-semibold uppercase tracking-[0.18em] hover:shadow-[0_10px_24px_rgba(31,77,63,0.22)]` |
| **Editorial Text Link (`ENQUIRE ↗`)** | `inline-flex items-center border-b border-[#1F4D3F]/35 pb-0.5 text-[11px] font-semibold uppercase tracking-[0.20em] text-[#1F4D3F]` |
| **Booking Bar CTA (`Reserve Ride →`)** | `h-[52px] rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white text-[14px] font-semibold shadow-[0_8px_24px_rgba(37,99,235,0.4)]` |
| **Modal Submit (`SUBMIT`)** | `h-12 w-full rounded-lg bg-[#1F4D3F] hover:bg-[#173B30] text-white text-[13px] font-semibold uppercase tracking-[0.14em]` |

---

### 2.5 Motion & Scroll Reveals

- **`.reveal-up`**: `opacity: 0; transform: translateY(24px); transition: 0.75s cubic-bezier(0.22, 1, 0.36, 1)` → `[data-visible="true"]` resets to `opacity: 1; transform: translateY(0)`.
- **`.reveal-rule`**: `transform: scaleX(0)` → `scaleX(1)`, `0.7s cubic-bezier(0.22, 1, 0.36, 1)`.
- **`.reveal-media`**: `clip-path: inset(7% 0% 0%); transform: translateY(18px); opacity: 0` → `clip-path: inset(0%)`, `0.9s`.
- **`.reveal-media-img`**: `scale(1.08)` → `scale(1)` on reveal; hover `scale(1.045)` over `0.65s`.
- **`@keyframes pickup-marquee`**: `18s linear infinite` horizontal marquee for pickup location hint inside the booking bar.

---

## 3. Section-by-Section Blueprint

### 0. Fixed Header (`<header>`)
- Height `81px`, `fixed top-0 left-0 right-0 z-50`.
- **Top state (`y=0`)**: `bg-gradient-to-b from-[#141C1A]/85 via-[#141C1A]/40 to-transparent border-b border-transparent`.
- **Scrolled state**: `bg-[#141C1A]/95 backdrop-blur-md border-b border-[#DDE8E7]/12`.
- **Layout**: Left brand wordmark `BOND CHAUFFEUR` (`#top`) | Center nav (`Services`, `Fleet`, `Destinations`, `Bond Escape`) | Right `ENQUIRE NOW` square button.

### 1. Hero (`#top`) — Dark (`#141C1A`)
- Full-bleed background photography (`/images/hero-chauffeur.webp`) + dark gradient scrim overlays.
- `min-h-[860px] lg:min-h-[920px] flex flex-col justify-between pt-28 pb-14 lg:pt-36 lg:pb-16`.
- **Top Editorial Copy**:
  - Eyebrow: `PRIVATE CHAUFFEUR · QUEENSTOWN & NEW ZEALAND`
  - H1: `Every Journey. Considered.`
  - Subheading: `Private chauffeur services across Queenstown, the South Island, and New Zealand’s finest lodges and private terminals.`
  - Actions: `REQUEST A CHAUFFEUR` button + `Explore our fleet →` link (`#fleet`).
- **Bottom Interactive Booking Bar**:
  - Floating glassmorphic bar (`rounded-2xl border border-white/12 bg-[#0B1018]/88 backdrop-blur-md shadow-[0_24px_60px_rgba(0,0,0,0.45)]`).
  - Pill mode switcher above bar: `One way transfer` (active `#C5A059/70` border) | `Hourly standby`.
  - 12-column desktop grid (`lg:grid-cols-12`):
    - `One way transfer`: Pickup Location (`col-span-3`, marquee placeholder), Drop-off Location (`col-span-3`), Ride Date (`col-span-2`, dark calendar popover), Pickup Time (`col-span-2`, dark 30-min interval popover), `Reserve Ride →` (`col-span-2`).
    - `Hourly standby`: swaps Drop-off Location for `Charter Duration` selector (e.g. `2 hours (40 km included)`).

### 2. The Bond Approach (`#approach`) — Light (`#F6F9F8`)
- Centered section header: Eyebrow `The Bond Approach`, H2 `A More Considered Way to Travel.`, supporting subcopy.
- 3-column grid (`md:grid-cols-3 gap-8 lg:gap-10`) of sharp-cornered cards (`bg-white/80 border border-[#1F4D3F]/10 p-8 lg:p-10 hover:shadow-sm`):
  - `01` — `Considered from the outset`
  - `02` — `Comfort, without compromise`
  - `03` — `Discreet by nature`

### 3. Our Services (`#services`) — Sage (`#E4EEEC`)
- Centered section header: Eyebrow `Our Services`, H2 `Private Mobility, Thoughtfully Arranged.`.
- 4 alternating 2-column editorial rows (`lg:grid-cols-2 lg:gap-12 xl:gap-16`), each featuring a top hairline rule, `34px` serif H3, description, `ARRANGE YOUR JOURNEY →` dark-green button, and `aspect-[16/10]` photo:
  1. `Airport Arrivals & Departures` (Text Left / Image Right)
  2. `Chauffeur at Your Disposal` (Image Left / Text Right)
  3. `South Island Journeys` (Text Left / Image Right)
  4. `Corporate & Private Clients` (Image Left / Text Right)

### 4. The Fleet (`#fleet`) — Dark (`#141C1A`)
- Centered header: Eyebrow `The Fleet`, H2 `The Fleet, Considered.`.
- 3-column grid (`md:grid-cols-3 gap-10`) with vehicle media container (`bg-[#1A2421]`), serif H3, uppercase model eyebrow, capacity line, and `ENQUIRE NOW` pale-sage button:
  1. `Executive Sedan` · `MERCEDES-BENZ S-CLASS` · `Up to 3 passengers · 3 luggage`
  2. `Luxury SUV` · `ALL-WHEEL DRIVE FLAGSHIP` · `Up to 4 passengers · 4 luggage`
  3. `Executive Van` · `MERCEDES-BENZ V-CLASS` · `Up to 6 passengers · 6 luggage`
- Bottom top-bordered centered amenity footnote.

### 5. Destinations (`#destinations`) — Light (`#F6F9F8`)
- Split header: Left eyebrow + H2 (`Destinations`), Right summary paragraph.
- 4-column card grid (`sm:grid-cols-2 lg:grid-cols-4 gap-8`) with `aspect-[3/4]` portrait photo, `10.5px` uppercase duration/route tag, `21px` serif H3, short copy, and `ENQUIRE ↗` underlined link:
  1. `15 – 45 MIN FROM ZQN` — `Queenstown & Surroundings`
  2. `1 HR 15 MIN · CROWN RANGE` — `Wanaka & Southern Lakes`
  3. `3 HR 45 MIN · SCENIC ROUTE` — `Fiordland & Milford Sound`
  4. `3 HR 15 MIN · ALPINE PASS` — `Aoraki & Mackenzie Basin`

### 6. Bond Escape (`#bond-escape`) — Dark (`#141C1A` + Full-bleed Photo)
- Full-bleed lodge background photo with dark gradient scrim.
- Left-aligned editorial header (`BOND ESCAPE` / `More than a journey.` / copy / `EXPLORE BOND ESCAPE` outline CTA).
- 4-column `aspect-[16/10]` photo strip below with `10px` uppercase figcaptions: `PRIVATE LODGES`, `WELLNESS & SPA`, `ALPINE SOAKS`, `COASTAL & ALPINE GOLF`.

### 7. Thoughtful Details (`#thoughtful-details`) — Sage (`#E4EEEC`)
- Left-aligned header: `THOUGHTFUL DETAILS` / `Beyond the Journey.`.
- 2-column editorial split with `border-t border-[#1F4D3F]`:
  - `Moments by Bond`
  - `Local Artisan Delivery`

### 8. Client Reflections (`#reviews`) — Light (`#F6F9F8`)
- Centered header: `CLIENT REFLECTIONS` / `Trusted by Discerning Travellers.`.
- White-bordered aggregate panel with rating bar (`5.0 · Rated Excellent across verified private clients` + `LIVE REVIEW FEED` pill) and 3-column review grid (`md:grid-cols-3 gap-6`, cards `bg-[#F6F9F8]/70 p-6 border border-[#1F4D3F]/10`).

### 9. Pre-Footer CTA & Footer (`<footer>`) — Dark (`#141C1A`)
- **Pre-Footer CTA (`py-24 lg:py-28 text-center`)**: `PRIVATE CONCIERGE · 24/7` / `Your Journey Begins Here.` / subcopy / `ENQUIRE NOW` (filled `#DDE8E7`) + `SPEAK WITH US` (outline `#DDE8E7/60`, `tel:+6434420000`).
- **Footer Grid (`md:grid-cols-12`)**: Brand summary (`BOND CHAUFFEUR`), `EXPLORE` (4 links), `SERVICES` (4 links), `CONCIERGE` (`Queenstown & Auckland, New Zealand`, `concierge@bondchauffeur.co.nz`, `+64 3 442 0000`).
- **Copyright Bar**: `© 2026 Bond Chauffeur New Zealand. All rights reserved.` | `Privacy Policy` | `Terms of Carriage`.

### 10. Interactive Enquiry Modal ("Book Your Ride Now!")
- Backdrop: `bg-black/70 backdrop-blur-sm`.
- Light-mode card (`bg-white`), inputs `h-12 rounded-lg border-neutral-200 bg-neutral-50/70 text-neutral-900`.
- Fields: First/Last Name, NZ `+64` Phone & Email, Service dropdown (11 options), Guests & Vehicle Category, Pickup/Drop-off, Date/Time, Return Trip radio pills, Special Instructions textarea, Baby Seat radio pills, Booking Intent radio pills, and full-width `#1F4D3F` `Submit` button.
