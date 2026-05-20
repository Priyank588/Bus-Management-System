# Pin Local Place Names on the Map (No Geocoding)

Live geocoding (MapTiler/Nominatim) cannot find small college bus stops and colonies in Bhopal.  
**Solution:** You pin each place name once on the map; coordinates are saved in MongoDB.

## Setup (one time)

1. Start backend + frontend.
2. Login as **admin**.
3. Open **Manage Places** in the sidebar.

### Step A — Import your place list

Click **Import from places.json** — loads all names from your JSON file.  
Bad duplicate coordinates (`23.2584857, 77.401989`) are **not** trusted; those places stay “needs pinning”.

### Step B — Or collect from routes

If routes are already in MongoDB with names only:

Click **Collect names from routes** — adds every stop name from your routes.

### Step C — Pin each place

1. Select a place in the left list (filter: **Needs pinning**).
2. Switch map to **Hybrid** or **Satellite** (see buildings & lanes — not just hospital labels).
3. Optional: **Find on Google Maps** to locate the area, then pin here on satellite.
4. Zoom in (level 17–18), **click** the exact spot (bus stand, gate, chouraha).
5. Click **Save pinned location**.

Repeat for all stops. This is the only way to get 100% accurate coords for local names.

### Step D — Update all routes

Click **Sync routes from pinned places** — copies pinned lat/lng into every matching route in MongoDB.

## Using routes after pinning

In **Manage Routes**, when you pick a place:

- **Pinned** — coordinates fill automatically.
- **Needs pin** — save blocked until you pin it in Manage Places.

## Why this works

| Method | Your local stops |
|--------|------------------|
| Geocoding APIs | Often fail / wrong city |
| Manual lat/lng typing | Error-prone |
| **Map pin (this)** | Exact, one time per place |

Your place names stay in **your** database. The map only displays what you pinned.
