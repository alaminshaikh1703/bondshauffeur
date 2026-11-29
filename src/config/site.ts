export const CHAUFFEUR_SITE_NAME = "Bond Chauffeur";
export const ESCAPE_SITE_NAME = "Bond Escape";

export const ESCAPE_SITE_URL =
  process.env.NEXT_PUBLIC_ESCAPE_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:3001"
    : "https://bondescape.co.nz");

export function getEscapeDestinationUrl(regionId?: string) {
  const base = ESCAPE_SITE_URL.replace(/\/$/, "");
  return regionId ? `${base}/destinations?region=${encodeURIComponent(regionId)}` : `${base}/destinations`;
}
