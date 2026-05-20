// Lightweight OpenStreetMap helpers (Nominatim + Overpass)
// Use these helpers instead of direct fetch calls from components.

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org";
const OVERPASS_URL = "https://overpass-api.de/api/interpreter";

const NOMINATIM_HEADERS = {
  Accept: "application/json",
  "Accept-Language": "en",
  "User-Agent": "BusManagementSystem/1.0 (Bhopal transit app)",
};

export async function searchNominatim(
  q,
  { limit = 8, countrycodes = "IN" } = {}
) {
  if (!q) return [];
  const url = `${NOMINATIM_BASE}/search?format=json&addressdetails=1&limit=${limit}&countrycodes=${encodeURIComponent(
    countrycodes
  )}&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, { headers: { "Accept-Language": "en" } });
  if (!res.ok) return [];
  return res.json();
}

export async function forwardGeocodeSingle(q, { countrycodes = "IN" } = {}) {
  const arr = await searchNominatim(q, { limit: 1, countrycodes });
  return (arr && arr[0]) || null;
}

export async function reverseGeocode(lat, lon) {
  const url = `${NOMINATIM_BASE}/reverse?format=json&lat=${encodeURIComponent(
    lat
  )}&lon=${encodeURIComponent(lon)}&addressdetails=1`;
  const res = await fetch(url, { headers: NOMINATIM_HEADERS });
  if (!res.ok) return null;
  return res.json();
}

// Run a custom Overpass QL query. Example: '(node[amenity=school](22.7,75.8,22.8,75.9););out;'
export async function overpassQuery(q) {
  const res = await fetch(OVERPASS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
    },
    body: `data=${encodeURIComponent(q)}`,
  });
  if (!res.ok) throw new Error("Overpass query failed");
  return res.json();
}

export default {
  searchNominatim,
  forwardGeocodeSingle,
  reverseGeocode,
  overpassQuery,
};
