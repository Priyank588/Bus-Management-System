/**
 * Parse route document from MongoDB into ordered stops for maps/OSRM.
 */
export function parseRouteStops(route) {
  if (!route) return [];

  const safeNum = (v) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : null;
  };

  const stops = [];

  const sLat = safeNum(route.startLocation?.coordinates?.lat);
  const sLng = safeNum(route.startLocation?.coordinates?.lng);
  if (sLat !== null && sLng !== null) {
    stops.push({
      lat: sLat,
      lng: sLng,
      name: route.startLocation?.name || "Start",
      type: "start",
    });
  }

  if (route.intermediateStops?.length) {
    route.intermediateStops.forEach((stop, idx) => {
      const lat = safeNum(stop?.coordinates?.lat);
      const lng = safeNum(stop?.coordinates?.lng);
      if (lat !== null && lng !== null) {
        stops.push({
          lat,
          lng,
          name: stop.stopName || `Stop ${idx + 1}`,
          type: "intermediate",
          arrivalTime: stop.arrivalTime,
        });
      }
    });
  }

  const eLat = safeNum(route.endLocation?.coordinates?.lat);
  const eLng = safeNum(route.endLocation?.coordinates?.lng);
  if (eLat !== null && eLng !== null) {
    stops.push({
      lat: eLat,
      lng: eLng,
      name: route.endLocation?.name || "End",
      type: "end",
    });
  }

  return stops;
}
