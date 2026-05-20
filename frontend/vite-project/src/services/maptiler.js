import {
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  MAX_MAP_ZOOM,
  MIN_MAP_ZOOM,
  MAPTILER_STYLE,
} from "../config/mapConfig";

const ATTRIBUTION =
  '&copy; <a href="https://www.maptiler.com/copyright/" target="_blank" rel="noopener">MapTiler</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';

const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';

const MAPTILER_JPG_STYLES = new Set(["satellite", "hybrid", "satellite-v2"]);

/**
 * Read MapTiler API key from Create React App env (REACT_APP_*).
 */
export function getMapTilerApiKey() {
  return process.env.REACT_APP_MAPTILER_API_KEY || "";
}

export function getMapTilerTileUrl(style = MAPTILER_STYLE) {
  const key = getMapTilerApiKey();
  if (!key) {
    console.warn(
      "[MapTiler] REACT_APP_MAPTILER_API_KEY is missing. Add it to frontend/vite-project/.env"
    );
  }
  const ext = MAPTILER_JPG_STYLES.has(style) ? "jpg" : "png";
  return `https://api.maptiler.com/maps/${style}/{z}/{x}/{y}.${ext}?key=${key}`;
}

export function getMapTilerAttribution() {
  return ATTRIBUTION;
}

export function getOsmTileLayerOptions() {
  return {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: OSM_ATTRIBUTION,
    minZoom: MIN_MAP_ZOOM,
    maxZoom: 19,
    tileSize: 256,
    zoomOffset: 0,
  };
}

/**
 * Tile options for any supported style id.
 */
export function getTileLayerOptions(style = MAPTILER_STYLE) {
  if (style === "openstreetmap") {
    return { ...getOsmTileLayerOptions(), style };
  }

  const maxZoom = MAPTILER_JPG_STYLES.has(style) ? 20 : 19;

  return {
    url: getMapTilerTileUrl(style),
    attribution: getMapTilerAttribution(),
    minZoom: MIN_MAP_ZOOM,
    maxZoom,
    tileSize: 512,
    zoomOffset: -1,
    style,
  };
}

/** @deprecated use getTileLayerOptions */
export function getMapTilerTileLayerOptions(style = MAPTILER_STYLE) {
  return getTileLayerOptions(style);
}

export function addMapTilerTileLayer(L, map, style = MAPTILER_STYLE) {
  const opts = getTileLayerOptions(style);
  return L.tileLayer(opts.url, {
    attribution: opts.attribution,
    minZoom: opts.minZoom,
    maxZoom: opts.maxZoom,
    tileSize: opts.tileSize,
    zoomOffset: opts.zoomOffset,
  }).addTo(map);
}

export function createMapTilerMap(L, container, options = {}) {
  const {
    center = DEFAULT_MAP_CENTER,
    zoom = DEFAULT_MAP_ZOOM,
    style = MAPTILER_STYLE,
    zoomControl = true,
  } = options;

  const map = L.map(container, {
    center,
    zoom,
    zoomControl,
    maxZoom: getTileLayerOptions(style).maxZoom,
  });

  addMapTilerTileLayer(L, map, style);
  return map;
}

/** Open Google Maps in a new tab to find a place (reference only — no API cost). */
export function openGoogleMapsSearch(placeName) {
  const q = encodeURIComponent(`${placeName || ""} Bhopal Madhya Pradesh`.trim());
  window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, "_blank", "noopener");
}

export function openGoogleMapsAt(lat, lng, zoom = 18) {
  window.open(
    `https://www.google.com/maps/@${lat},${lng},${zoom}z`,
    "_blank",
    "noopener"
  );
}
