# Fixing Wrong Map Locations (Coordinates)

## Root cause

The map shows markers exactly where **lat/lng in MongoDB** point. If markers are wrong, the **stored coordinates** are wrong — not MapTiler or Leaflet.

In this project, many rows in `places.json` shared one default point (`23.2584857, 77.401989`) for **61 different place names**. RouteForm used that file, so many stops looked correct by name but plotted in the same wrong spot.

## What we changed

`RouteForm` now uses **live geocoding** (`geocoding.js`):

1. **MapTiler Geocoding** (your API key) — biased to Bhopal
2. **Nominatim** (OpenStreetMap) — fallback

When you select a suggestion, real coordinates are saved to the route.

## Fix existing routes in MongoDB

1. Open **Manage Routes** → **Edit** each route.
2. For start, end, and each stop: type the name → **select from dropdown** (see lat/lng under each option).
3. Check the route map preview — marker should match the real area.
4. **Save** the route.

Repeat for all routes once.

## Rules for accurate data

| Do | Don't |
|----|--------|
| Select place from autocomplete | Type name and save without selecting |
| Use `lat` = 23.x, `lng` = 77.x for Bhopal | Swap lat/lng (common bug) |
| Re-save old routes after geocoding fix | Trust old `places.json` coordinates |
| Verify on map after save | Copy coords from random websites |

## Optional: map click picker

For highest accuracy, add a “Pick on map” button that sets lat/lng from a map click (future enhancement). Geocoding is enough for most bus stops.

## Validate coordinates

Bhopal roughly: **lat 23.05–23.55**, **lng 77.20–77.65**.  
If outside this box, the form will warn on submit.
