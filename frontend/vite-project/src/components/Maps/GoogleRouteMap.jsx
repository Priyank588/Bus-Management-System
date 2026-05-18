import React, { useEffect, useRef } from "react";
import GoogleMaps from "../../services/googleMaps";

const GoogleRouteMap = ({ route }) => {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const polylineRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    const key =
      process.env.REACT_APP_GOOGLE_MAPS_API_KEY ||
      window?.REACT_APP_GOOGLE_MAPS_API_KEY;

    const init = async () => {
      try {
        if (!key) return;
        await GoogleMaps.load(key);
        if (!mounted) return;
        const g = window.google;
        if (mapRef.current) {
          try {
            mapRef.current = null;
          } catch (e) {}
        }
        const map = new g.maps.Map(containerRef.current, {
          center: { lat: 22.7196, lng: 75.8577 },
          zoom: 12,
        });
        mapRef.current = map;

        // add markers and polyline from route
        const path = [];
        const safeNum = (v) => {
          const n = parseFloat(v);
          return Number.isFinite(n) ? n : null;
        };

        const addMarker = (lat, lng, title) => {
          const marker = new g.maps.Marker({
            position: { lat, lng },
            map,
            title,
          });
          markersRef.current.push(marker);
        };

        const sLat = safeNum(route?.startLocation?.coordinates?.lat);
        const sLng = safeNum(route?.startLocation?.coordinates?.lng);
        if (sLat !== null && sLng !== null) {
          path.push({ lat: sLat, lng: sLng });
          addMarker(sLat, sLng, route.startLocation?.name || "Start");
        }

        if (route?.intermediateStops && route.intermediateStops.length) {
          route.intermediateStops.forEach((stop, idx) => {
            const lat = safeNum(stop?.coordinates?.lat);
            const lng = safeNum(stop?.coordinates?.lng);
            if (lat !== null && lng !== null) {
              path.push({ lat, lng });
              addMarker(lat, lng, stop.stopName || `Stop ${idx + 1}`);
            }
          });
        }

        const eLat = safeNum(route?.endLocation?.coordinates?.lat);
        const eLng = safeNum(route?.endLocation?.coordinates?.lng);
        if (eLat !== null && eLng !== null) {
          path.push({ lat: eLat, lng: eLng });
          addMarker(eLat, eLng, route.endLocation?.name || "End");
        }

        if (path.length) {
          polylineRef.current = new g.maps.Polyline({
            path,
            geodesic: true,
            strokeColor: "#FF0000",
            strokeOpacity: 1.0,
            strokeWeight: 3,
          });
          polylineRef.current.setMap(map);
          const bounds = new g.maps.LatLngBounds();
          path.forEach((p) => bounds.extend(p));
          map.fitBounds(bounds);
        }
      } catch (err) {
        console.error("GoogleRouteMap init error", err);
      }
    };

    init();

    return () => {
      mounted = false;
      try {
        if (polylineRef.current) polylineRef.current.setMap(null);
        markersRef.current.forEach((m) => m.setMap(null));
        markersRef.current = [];
        if (mapRef.current) {
          // no direct destroy; remove references
          mapRef.current = null;
        }
      } catch (e) {}
    };
  }, [route]);

  return <div ref={containerRef} style={{ width: "100%", height: 400 }} />;
};

export default GoogleRouteMap;
