/**
 * Bhopal, MP approximate bounding box for validation.
 * [minLng, minLat, maxLng, maxLat]
 */
export const BHOPAL_BBOX = [77.2, 23.05, 77.65, 23.55];

export function isValidLatLng(lat, lng) {
  const la = parseFloat(lat);
  const ln = parseFloat(lng);
  return (
    Number.isFinite(la) &&
    Number.isFinite(ln) &&
    la >= -90 &&
    la <= 90 &&
    ln >= -180 &&
    ln <= 180
  );
}

export function isWithinBhopal(lat, lng) {
  if (!isValidLatLng(lat, lng)) return false;
  const la = parseFloat(lat);
  const ln = parseFloat(lng);
  const [minLng, minLat, maxLng, maxLat] = BHOPAL_BBOX;
  return la >= minLat && la <= maxLat && ln >= minLng && ln <= maxLng;
}

/**
 * Detect common mistake: lat/lng swapped (e.g. lng stored as lat).
 */
export function maybeSwappedLatLng(lat, lng) {
  const la = parseFloat(lat);
  const ln = parseFloat(lng);
  if (!Number.isFinite(la) || !Number.isFinite(ln)) return null;
  if (isWithinBhopal(la, ln)) return { lat: la, lng: ln };
  if (isWithinBhopal(ln, la)) return { lat: ln, lng: la, swapped: true };
  return null;
}

export function formatCoords(lat, lng, digits = 6) {
  return `${parseFloat(lat).toFixed(digits)}, ${parseFloat(lng).toFixed(digits)}`;
}
