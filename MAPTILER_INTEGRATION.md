# MapTiler + React Leaflet Integration

This project uses **MapTiler Streets v2** raster tiles with **react-leaflet**, **OSRM** routing, and MongoDB route stops.

## Quick start

```bash
cd frontend/vite-project
npm install
cp .env.example .env
# Add your MapTiler key to .env → REACT_APP_MAPTILER_API_KEY=
npm start
```

## Folder structure

```
frontend/vite-project/src/
├── config/
│   └── mapConfig.js              # Bhopal center, zoom, style name
├── services/
│   ├── maptiler.js               # Tile URL, attribution, vanilla Leaflet helper
│   └── osrmRouting.js            # OSRM road routing (unchanged)
├── utils/
│   └── routeStops.js             # Parse MongoDB route → stops array
└── components/Maps/
    ├── BusRouteMap.jsx           # Main react-leaflet route map (USE THIS)
    ├── LeafletRouteMap.jsx       # Re-exports BusRouteMap
    ├── RouteMap.jsx              # MUI wrapper
    ├── AllBusesLiveTracking.jsx  # Live fleet map (vanilla Leaflet + MapTiler)
    ├── LiveTracking.jsx          # Single-bus live map
    ├── shared/
    │   ├── MapTilerTileLayer.jsx
    │   ├── MapFitBounds.jsx
    │   ├── StopPopup.jsx
    │   └── mapMarkers.js
    └── styles/
        └── map.css
```

## Environment variable

| Variable | Example | Where |
|----------|---------|--------|
| `REACT_APP_MAPTILER_API_KEY` | `your_key` | `frontend/vite-project/.env` |

**Important:** Restart `npm start` after changing `.env`. Never commit real keys; `.env` is gitignored.

## MapTiler account (free tier)

1. Go to [https://www.maptiler.com/](https://www.maptiler.com/) and sign up.
2. Open [https://cloud.maptiler.com/account/keys/](https://cloud.maptiler.com/account/keys/).
3. Copy the default API key (free tier includes ~100k tile requests/month).
4. Paste into `.env` as `REACT_APP_MAPTILER_API_KEY=...`.

## Why MapTiler vs default OSM tiles?

| | Default OSM tile server | MapTiler Streets |
|--|-------------------------|------------------|
| Labels | Basic, inconsistent in India | Curated typography, better local names |
| Style | Single generic look | Professional “navigation app” styling |
| Performance | Public server, rate limits | CDN-backed, 512px retina tiles |
| Production | Not recommended for apps | Built for commercial apps |

Both use **OpenStreetMap data**; MapTiler adds cartography, fonts, and hosting.

## How map tiles work

1. The map view is split into a **grid** at zoom level `z`.
2. Each cell `(x, y)` is a **PNG image** fetched from MapTiler.
3. Leaflet stitches tiles as you pan/zoom.
4. URL pattern: `https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=KEY`

## Performance (many markers)

- Use **CircleMarker** or **canvas** renderer for 100+ points.
- For 500+ buses, use **marker clustering** (`react-leaflet-cluster`).
- Update positions with `setLatLng` instead of removing/re-adding markers.
- Debounce `fitBounds` on live updates (e.g. every 3–5 seconds).
- Load tiles only for the visible viewport (Leaflet does this automatically).

## Components

- **Route planning / preview:** `BusRouteMap` — start (green), stops (blue), end (red), OSRM polyline.
- **All buses:** `AllBusesLiveTracking` — purple bus markers, MapTiler base map.
- **Single bus:** `LeafletLiveTracking` in `LiveTracking.jsx`.
