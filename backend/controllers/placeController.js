const Place = require("../models/Place");
const Route = require("../models/Route");
const fs = require("fs");
const path = require("path");

const BAD_DEFAULT = { lat: 23.2584857, lng: 77.401989 };

function isBadDefaultCoord(lat, lng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return true;
  return (
    Math.abs(lat - BAD_DEFAULT.lat) < 0.0001 &&
    Math.abs(lng - BAD_DEFAULT.lng) < 0.0001
  );
}

function toApiPlace(doc) {
  const p = doc.toObject ? doc.toObject() : doc;
  const hasRaw =
    Number.isFinite(p.latitude) && Number.isFinite(p.longitude);
  return {
    _id: p._id,
    placeName: p.placeName,
    latitude: p.latitude,
    longitude: p.longitude,
    isPinned: !!p.isPinned,
    hasCoordinates: hasRaw && p.isPinned,
    notes: p.notes || "",
  };
}

exports.searchPlaces = async (req, res) => {
  try {
    const q = (req.query.q || "").trim();
    const limit = Math.min(parseInt(req.query.limit, 10) || 12, 50);

    if (!q) {
      return res.json([]);
    }

    const places = await Place.find({
      placeName: { $regex: q, $options: "i" },
    })
      .limit(limit)
      .sort({ isPinned: -1, placeName: 1 });

    res.json(places.map(toApiPlace));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllPlaces = async (req, res) => {
  try {
    const filter = req.query.filter;
    let query = {};

    if (filter === "needs-pinning") {
      query = { $or: [{ isPinned: false }, { latitude: null }, { longitude: null }] };
    } else if (filter === "pinned") {
      query = { isPinned: true };
    }

    const places = await Place.find(query).sort({ placeName: 1 });
    res.json(places.map(toApiPlace));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updatePlace = async (req, res) => {
  try {
    const { id } = req.params;
    const { latitude, longitude, placeName, notes, isPinned } = req.body;

    const place = await Place.findById(id);
    if (!place) {
      return res.status(404).json({ message: "Place not found" });
    }

    if (placeName != null) place.placeName = placeName;
    if (notes != null) place.notes = notes;
    if (latitude != null) place.latitude = parseFloat(latitude);
    if (longitude != null) place.longitude = parseFloat(longitude);
    if (isPinned != null) place.isPinned = !!isPinned;

    if (req.body.pin === true) {
      place.isPinned = true;
    }

    await place.save();
    res.json(toApiPlace(place));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createPlace = async (req, res) => {
  try {
    const { placeName, latitude, longitude, isPinned, notes } = req.body;
    if (!placeName?.trim()) {
      return res.status(400).json({ message: "placeName is required" });
    }

    const place = await Place.create({
      placeName: placeName.trim(),
      latitude: latitude != null ? parseFloat(latitude) : null,
      longitude: longitude != null ? parseFloat(longitude) : null,
      isPinned: !!isPinned,
      notes: notes || "",
    });

    res.status(201).json(toApiPlace(place));
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Place name already exists" });
    }
    res.status(500).json({ message: err.message });
  }
};

/** Import names from frontend places.json — skips unreliable default coordinates */
exports.importFromJson = async (req, res) => {
  try {
    const jsonPath = path.join(
      __dirname,
      "../../frontend/vite-project/src/data/places.json"
    );

    if (!fs.existsSync(jsonPath)) {
      return res.status(404).json({ message: "places.json not found" });
    }

    const raw = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
    let created = 0;
    let updated = 0;
    let skippedBad = 0;

    for (const row of raw) {
      const name = row.placeName?.trim();
      if (!name) continue;

      const lat = parseFloat(row.latitude);
      const lng = parseFloat(row.longitude);
      const bad = isBadDefaultCoord(lat, lng);

      let place = await Place.findOne({ placeName: name });

      if (!place) {
        await Place.create({
          placeName: name,
          latitude: bad ? null : lat,
          longitude: bad ? null : lng,
          isPinned: !bad,
        });
        created++;
        if (bad) skippedBad++;
        continue;
      }

      if (!place.isPinned) {
        if (!bad) {
          place.latitude = lat;
          place.longitude = lng;
          place.isPinned = true;
          updated++;
        } else {
          skippedBad++;
        }
        await place.save();
      }
    }

    res.json({
      message: "Import complete",
      created,
      updated,
      skippedBad,
      total: raw.length,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/** Add every place name used in routes that is not in Places collection */
exports.collectFromRoutes = async (req, res) => {
  try {
    const routes = await Route.find();
    const names = new Set();

    const addName = (n) => {
      if (n && String(n).trim()) names.add(String(n).trim());
    };

    routes.forEach((r) => {
      addName(r.startLocation?.name);
      addName(r.endLocation?.name);
      (r.intermediateStops || []).forEach((s) => addName(s.stopName));
    });

    let created = 0;
    for (const name of names) {
      const exists = await Place.findOne({ placeName: name });
      if (!exists) {
        await Place.create({ placeName: name, isPinned: false });
        created++;
      }
    }

    res.json({ message: "Collected place names from routes", created, totalNames: names.size });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/** Copy pinned place coordinates into all matching route stops */
exports.syncRoutesFromPlaces = async (req, res) => {
  try {
    const pinned = await Place.find({ isPinned: true });
    const byName = new Map(
      pinned.map((p) => [p.placeName.toLowerCase(), p])
    );

    const routes = await Route.find();
    let updatedRoutes = 0;

    const applyCoords = (location, nameField = "name") => {
      const name = location?.[nameField];
      if (!name) return false;
      const p = byName.get(name.toLowerCase());
      if (!p || !p.isPinned) return false;
      location.coordinates = { lat: p.latitude, lng: p.longitude };
      return true;
    };

    for (const route of routes) {
      let changed = false;
      if (applyCoords(route.startLocation)) changed = true;
      if (applyCoords(route.endLocation)) changed = true;
      (route.intermediateStops || []).forEach((stop) => {
        if (applyCoords(stop, "stopName")) changed = true;
      });
      if (changed) {
        await route.save();
        updatedRoutes++;
      }
    }

    res.json({
      message: "Routes updated from pinned places",
      updatedRoutes,
      pinnedPlaces: pinned.length,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
