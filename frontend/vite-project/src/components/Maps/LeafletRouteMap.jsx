import React, { useEffect, useRef } from "react";

const LeafletRouteMap = ({ route }) => {
  const mapRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    // load leaflet CSS
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    // load leaflet script if L is not available
    const ensureLeaflet = () => {
      return new Promise((resolve, reject) => {
        if (window.L) return resolve(window.L);
        const script = document.createElement("script");
        script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
        script.async = true;
        script.onload = () => resolve(window.L);
        script.onerror = () => reject(new Error("Failed to load Leaflet"));
        document.body.appendChild(script);
      });
    };

    let map;
    let markers = [];
    let polyline;

    ensureLeaflet()
      .then((L) => {
        if (!containerRef.current) return;

        // destroy existing map if rerender
        if (mapRef.current) {
          try {
            mapRef.current.remove();
          } catch (e) {}
          mapRef.current = null;
        }

        map = L.map(containerRef.current).setView([22.7196, 75.8577], 12);
        mapRef.current = map;

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
        }).addTo(map);

        if (route) {
          const path = [];

          const safeNum = (v) => {
            const n = parseFloat(v);
            return Number.isFinite(n) ? n : null;
          };

          const sLat = safeNum(route.startLocation?.coordinates?.lat);
          const sLng = safeNum(route.startLocation?.coordinates?.lng);
          if (sLat !== null && sLng !== null) {
            path.push([sLat, sLng]);
            const m = L.marker([sLat, sLng], {
              title: route.startLocation?.name || "Start",
            }).addTo(map);
            markers.push(m);
          }

          if (route.intermediateStops && route.intermediateStops.length) {
            route.intermediateStops.forEach((stop, idx) => {
              const lat = safeNum(stop?.coordinates?.lat);
              const lng = safeNum(stop?.coordinates?.lng);
              if (lat !== null && lng !== null) {
                path.push([lat, lng]);
                const m = L.marker([lat, lng], {
                  title: stop.stopName || `Stop ${idx + 1}`,
                }).addTo(map);
                markers.push(m);
              }
            });
          }

          const eLat = safeNum(route.endLocation?.coordinates?.lat);
          const eLng = safeNum(route.endLocation?.coordinates?.lng);
          if (eLat !== null && eLng !== null) {
            path.push([eLat, eLng]);
            const m = L.marker([eLat, eLng], {
              title: route.endLocation?.name || "End",
            }).addTo(map);
            markers.push(m);
          }

          if (path.length) {
            polyline = L.polyline(path, { color: "#FF0000" }).addTo(map);
            const bounds = L.latLngBounds(path);
            map.fitBounds(bounds.pad(0.2));
          }
        }
      })
      .catch((err) => {
        console.error("Leaflet load error", err.message);
      });

    return () => {
      if (mapRef.current) {
        try {
          mapRef.current.remove();
        } catch (e) {}
        mapRef.current = null;
      }
    };
  }, [route]);

  return <div style={{ width: "100%", height: 400 }} ref={containerRef} />;
};

export default LeafletRouteMap;
