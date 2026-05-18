import React, { useEffect, useState, useRef } from "react";
import { Box, Paper, Typography, Chip, Alert } from "@mui/material";
import socketService from "../../services/socket";
import {
  calculateDistance,
  calculateETA,
  findNearestStop,
} from "../../utils/helpers";

const LeafletLiveTracking = ({ busId, route }) => {
  const [busLocation, setBusLocation] = useState(null);
  const [nearestStop, setNearestStop] = useState(null);
  const [eta, setEta] = useState("N/A");
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const busMarkerRef = useRef(null);
  const routeLayerRef = useRef(null);

  useEffect(() => {
    // Connect to socket
    const socket = socketService.connect();
    socketService.trackBus(busId);

    socketService.onBusLocationUpdate((data) => {
      if (data.busId === busId) {
        setBusLocation({
          lat: data.latitude,
          lng: data.longitude,
          speed: data.speed,
          heading: data.heading,
        });
      }
    });

    return () => {
      socketService.stopTracking(busId);
      socketService.offBusLocationUpdate();
    };
  }, [busId]);

  useEffect(() => {
    // Load Leaflet and initialize map
    const ensureLeaflet = () => {
      return new Promise((resolve, reject) => {
        if (window.L) return resolve(window.L);
        // load css
        if (!document.getElementById("leaflet-css")) {
          const link = document.createElement("link");
          link.id = "leaflet-css";
          link.rel = "stylesheet";
          link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
          document.head.appendChild(link);
        }
        const script = document.createElement("script");
        script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
        script.async = true;
        script.onload = () => resolve(window.L);
        script.onerror = () => reject(new Error("Failed to load Leaflet"));
        document.body.appendChild(script);
      });
    };

    let mounted = true;
    ensureLeaflet()
      .then((L) => {
        if (!mounted) return;
        if (mapInstanceRef.current) return;
        const map = L.map(mapRef.current).setView([22.7196, 75.8577], 13);
        mapInstanceRef.current = map;

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
        }).addTo(map);

        // draw static route
        if (route) drawRoute(L, map, route);
      })
      .catch((err) => console.error("Leaflet load error", err));

    return () => {
      mounted = false;
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch (e) {}
        mapInstanceRef.current = null;
      }
    };
  }, [route]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // update bus marker
    if (busLocation) {
      const L = window.L;
      const latlng = [busLocation.lat, busLocation.lng];
      if (busMarkerRef.current) {
        busMarkerRef.current.setLatLng(latlng);
      } else {
        const icon = L.icon({
          iconUrl:
            "https://cdn.jsdelivr.net/gh/pointhi/leaflet-color-markers@master/img/marker-icon-violet.png",
          iconSize: [25, 41],
          iconAnchor: [12, 41],
        });
        busMarkerRef.current = L.marker(latlng, { icon })
          .addTo(map)
          .bindPopup("Bus");
      }
      map.panTo(latlng);

      // nearest stop and ETA
      if (route && route.intermediateStops) {
        const nearest = findNearestStop(busLocation, route.intermediateStops);
        if (nearest) {
          setNearestStop(nearest.stop);
          setEta(calculateETA(nearest.distance, busLocation.speed || 30));
        }
      }
    }
  }, [busLocation, route]);

  const drawRoute = (L, map, routeData) => {
    if (!routeData.startLocation || !routeData.endLocation) return;

    const safeNum = (v) => {
      const n = parseFloat(v);
      return Number.isFinite(n) ? n : null;
    };
    const path = [];

    const sLat = safeNum(routeData.startLocation?.coordinates?.lat);
    const sLng = safeNum(routeData.startLocation?.coordinates?.lng);
    if (sLat !== null && sLng !== null) {
      path.push([sLat, sLng]);
      L.marker([sLat, sLng], {
        title: routeData.startLocation?.name || "Start",
      }).addTo(map);
    }

    if (routeData.intermediateStops && routeData.intermediateStops.length) {
      routeData.intermediateStops.forEach((stop) => {
        const lat = safeNum(stop?.coordinates?.lat);
        const lng = safeNum(stop?.coordinates?.lng);
        if (lat !== null && lng !== null) {
          path.push([lat, lng]);
          L.marker([lat, lng], { title: stop.stopName || "Stop" }).addTo(map);
        }
      });
    }

    const eLat = safeNum(routeData.endLocation?.coordinates?.lat);
    const eLng = safeNum(routeData.endLocation?.coordinates?.lng);
    if (eLat !== null && eLng !== null) {
      path.push([eLat, eLng]);
      L.marker([eLat, eLng], {
        title: routeData.endLocation?.name || "End",
      }).addTo(map);
    }

    if (path.length) {
      if (routeLayerRef.current) {
        try {
          routeLayerRef.current.remove();
        } catch (e) {}
        routeLayerRef.current = null;
      }
      routeLayerRef.current = L.polyline(path, {
        color: "#2196F3",
        weight: 4,
      }).addTo(map);
      map.fitBounds(routeLayerRef.current.getBounds().pad(0.15));
    }
  };

  return (
    <Box>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h6" gutterBottom>
          Live Bus Tracking
        </Typography>

        {busLocation ? (
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mt: 2 }}>
            <Chip
              label={`Speed: ${busLocation.speed || 0} km/h`}
              color="primary"
            />
            <Chip
              label={busLocation.speed > 0 ? "Moving" : "Stopped"}
              color={busLocation.speed > 0 ? "success" : "warning"}
            />
            {nearestStop && (
              <>
                <Chip
                  label={`Next Stop: ${nearestStop.stopName}`}
                  color="info"
                />
                <Chip label={`ETA: ${eta}`} color="secondary" />
              </>
            )}
          </Box>
        ) : (
          <Alert severity="info" sx={{ mt: 2 }}>
            Waiting for bus location data...
          </Alert>
        )}
      </Paper>

      <Paper>
        <Box
          ref={mapRef}
          className="map-container"
          sx={{
            width: "100%",
            height: "600px",
            borderRadius: 1,
          }}
        />
      </Paper>
    </Box>
  );
};

export default LeafletLiveTracking;
