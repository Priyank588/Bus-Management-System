/**
 * Shared map defaults for Bhopal, India bus routes.
 */
export const DEFAULT_MAP_CENTER = [23.2599, 77.4126];
export const DEFAULT_MAP_ZOOM = 12;
export const MIN_MAP_ZOOM = 5;
export const MAX_MAP_ZOOM = 20;

/** Default for route display */
export const MAPTILER_STYLE = "streets-v2";

/** Best for pinning small colonies — aerial photo + road labels */
export const PIN_MAP_DEFAULT_STYLE = "hybrid";

/**
 * Map layers available in the app (all free with your MapTiler key).
 * hybrid / satellite = see buildings, lanes, chaurahas (best for pinning).
 */
export const MAP_STYLE_OPTIONS = [
  {
    id: "hybrid",
    label: "Hybrid",
    description: "Satellite + labels — best for pinning",
    provider: "maptiler",
    maxZoom: 20,
  },
  {
    id: "satellite",
    label: "Satellite",
    description: "Aerial photo only",
    provider: "maptiler",
    maxZoom: 20,
  },
  {
    id: "streets-v2",
    label: "Streets",
    description: "Clean road map",
    provider: "maptiler",
    maxZoom: 19,
  },
  {
    id: "openstreetmap",
    label: "OSM Detail",
    description: "More small road names (free)",
    provider: "osm",
    maxZoom: 19,
  },
];
