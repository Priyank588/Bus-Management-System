/**
 * College bus stops — coordinates from YOUR MongoDB Place collection.
 * No live geocoding. Admin pins each local name on the map once.
 */

import { api } from "./api";

function toSuggestion(place) {
  const pinned = place.hasCoordinates || (place.isPinned && place.latitude != null);
  return {
    _id: place._id,
    display_name: place.placeName,
    name: place.placeName,
    lat: pinned ? place.latitude : null,
    lon: pinned ? place.longitude : null,
    lng: pinned ? place.longitude : null,
    hasCoordinates: !!pinned,
    isPinned: !!place.isPinned,
    place_id: place._id,
    raw: place,
  };
}

export async function searchPlaces(query, { limit = 12 } = {}) {
  if (!query?.trim()) return [];
  const res = await api.get("/places/search", {
    params: { q: query.trim(), limit },
  });
  return (res.data || []).map(toSuggestion);
}

export async function getPlaceByName(placeName) {
  const results = await searchPlaces(placeName, { limit: 1 });
  const exact = results.find(
    (r) => r.name.toLowerCase() === placeName.toLowerCase()
  );
  return exact || results[0] || null;
}

export async function getAllPlaces(filter) {
  const res = await api.get("/places", {
    params: filter && filter !== "all" ? { filter } : {},
  });
  return (res.data || []).map(toSuggestion);
}

export async function pinPlace(id, latitude, longitude) {
  const res = await api.put(`/places/${id}`, {
    latitude,
    longitude,
    pin: true,
  });
  return toSuggestion(res.data);
}

export async function importPlacesJson() {
  return api.post("/places/import-json");
}

export async function collectFromRoutes() {
  return api.post("/places/collect-from-routes");
}

export async function syncRoutesFromPlaces() {
  return api.post("/places/sync-routes");
}

export default {
  searchPlaces,
  getPlaceByName,
  getAllPlaces,
  pinPlace,
  importPlacesJson,
  collectFromRoutes,
  syncRoutesFromPlaces,
};
