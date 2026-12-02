export const CHAUFFEUR_SITE_NAME = "Bond Chauffeur";
export const ESCAPE_SITE_NAME = "Bond Escape";

export const SITE_CONTACT = {
  phoneDisplay: "+64 (03) 442 8888",
  phoneHref: "tel:+6434428888",
  phoneRegionLabel: "24/7 New Zealand Concierge",
  email: "concierge@bondchauffeur.co.nz",
  emailHref: "mailto:concierge@bondchauffeur.co.nz",
  location: "Auckland, Christchurch & Queenstown, New Zealand",
} as const;

export const ESCAPE_SITE_URL =
  process.env.NEXT_PUBLIC_ESCAPE_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:3001"
    : "https://bondescape.co.nz");

export function getEscapeDestinationUrl(regionId?: string) {
  const base = ESCAPE_SITE_URL.replace(/\/$/, "");
  return regionId ? `${base}/destinations?region=${encodeURIComponent(regionId)}` : `${base}/destinations`;
}
