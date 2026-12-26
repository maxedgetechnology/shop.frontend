/**
 * Google Maps helpers for storefront merchant locations.
 */

/**
 * Returns a Google Maps turn-by-turn directions URL from the user's current
 * location (omitting `origin` tells Google Maps to use the device's live
 * location automatically) to the merchant's shop address.
 */
export function getGoogleMapsDirectionsUrl(address: string): string {
  const clean = (address || "").trim();
  if (!clean) return "#";
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(clean)}`;
}

/**
 * Returns an interactive Google Maps embed URL centered on the shop address.
 */
export function getGoogleMapsEmbedUrl(address: string): string {
  const clean = (address || "").trim();
  if (!clean) return "";
  return `https://maps.google.com/maps?q=${encodeURIComponent(clean)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
}
