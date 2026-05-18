import React, { useEffect, useRef, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import socketService from "../../services/socket";
import { api } from "../../services/api";
import GoogleMaps from "../../services/googleMaps";

const AllBusesLiveTracking = () => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef({}); // busId -> marker
  const [buses, setBuses] = useState([]);

  useEffect(() => {
    let mounted = true;

    const loadGoogleOrLeaflet = async () => {
      // try Google Maps first if API key present
      const key =
        process.env.REACT_APP_GOOGLE_MAPS_API_KEY ||
        window?.REACT_APP_GOOGLE_MAPS_API_KEY;
      if (key) {
        try {
          await GoogleMaps.load(key);
          if (!mounted) return;
          if (mapInstanceRef.current) return;
          const g = window.google;
          const map = new g.maps.Map(mapRef.current, {
            center: { lat: 22.7196, lng: 75.8577 },
            zoom: 12,
          });
          mapInstanceRef.current = { type: "google", map };
          return;
        } catch (e) {
          console.warn(
            "Google Maps failed to load, falling back to Leaflet",
            e
          );
        }
      }

      // fallback to Leaflet
      const ensureLeaflet = () => {
        return new Promise((resolve, reject) => {
          if (window.L) return resolve(window.L);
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

      try {
        const L = await ensureLeaflet();
        if (!mounted) return;
        if (mapInstanceRef.current) return;
        const map = L.map(mapRef.current).setView([22.7196, 75.8577], 12);
        mapInstanceRef.current = { type: "leaflet", map, L };
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
        }).addTo(map);
      } catch (err) {
        console.error("Leaflet load error", err);
      }
    };

    loadGoogleOrLeaflet();

    // fetch all buses
    const loadBusesAndTrack = async () => {
      try {
        const res = await api.get("/bus");
        if (!mounted) return;
        setBuses(res.data || []);
        // connect socket and request tracking for each bus
        const socket = socketService.connect();
        (res.data || []).forEach((b) => {
          if (b && b._id) socketService.trackBus(b._id);
        });

        // listen for updates
        socketService.onBusLocationUpdate(handleLocationUpdate);
      } catch (err) {
        console.error("Failed to load buses", err);
      }
    };

    loadBusesAndTrack();

    return () => {
      mounted = false;
      // stop tracking buses
      try {
        (buses || []).forEach((b) => {
          if (b && b._id) socketService.stopTracking(b._id);
        });
      } catch (e) {}
      socketService.offBusLocationUpdate();
      // remove map
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch (e) {}
        mapInstanceRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLocationUpdate = (data) => {
    // data: { busId, latitude, longitude, speed, heading }
    if (!mapInstanceRef.current) return;
    const id = data.busId;
    const lat = data.latitude;
    const lng = data.longitude;

    const container = mapInstanceRef.current;
    if (container.type === "google") {
      const g = window.google;
      const map = container.map;
      const pos = new g.maps.LatLng(lat, lng);
      if (markersRef.current[id]) {
        markersRef.current[id].setPosition(pos);
        if (markersRef.current[id].infoWindow) {
          markersRef.current[id].infoWindow.setContent(
            `$${data.busNumber || "Bus"} - Speed: ${data.speed || 0}`
          );
        }
      } else {
        const marker = new g.maps.Marker({
          position: pos,
          map,
          title: data.busNumber || "Bus",
        });
        const infow = new g.maps.InfoWindow({
          content: `${data.busNumber || "Bus"} - Speed: ${data.speed || 0}`,
        });
        marker.addListener("click", () => infow.open(map, marker));
        marker.infoWindow = infow;
        markersRef.current[id] = marker;
      }

      // fit bounds
      const allPositions = Object.values(markersRef.current).map((m) =>
        m.getPosition()
      );
      if (allPositions.length === 1) {
        map.setCenter(allPositions[0]);
        map.setZoom(13);
      } else if (allPositions.length > 1) {
        const bounds = new g.maps.LatLngBounds();
        allPositions.forEach((p) => bounds.extend(p));
        map.fitBounds(bounds, 30);
      }
    } else if (container.type === "leaflet") {
      const L = container.L;
      const map = container.map;
      const latlng = [lat, lng];

      if (markersRef.current[id]) {
        try {
          markersRef.current[id].setLatLng(latlng);
          markersRef.current[id].setPopupContent(
            `${data.busNumber || "Bus"}\nSpeed: ${data.speed || 0}`
          );
        } catch (e) {}
      } else {
        const icon = L.icon({
          iconUrl:
            "https://cdn.jsdelivr.net/gh/pointhi/leaflet-color-markers@master/img/marker-icon-violet.png",
          iconSize: [25, 41],
          iconAnchor: [12, 41],
        });
        const marker = L.marker(latlng, { icon })
          .addTo(map)
          .bindPopup(`${data.busNumber || "Bus"}\nSpeed: ${data.speed || 0}`);
        markersRef.current[id] = marker;
      }

      // optional: pan/zoom to show all markers nicely
      const allLatLngs = Object.values(markersRef.current).map((m) =>
        m.getLatLng()
      );
      if (allLatLngs.length === 1) {
        map.setView(allLatLngs[0], 13);
      } else if (allLatLngs.length > 1) {
        const group = L.featureGroup(Object.values(markersRef.current));
        map.fitBounds(group.getBounds().pad(0.15));
      }
    }
  };

  return (
    <Box>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h6">Live Tracking — All Buses</Typography>
        <Typography variant="body2" color="text.secondary">
          Showing live positions for all assigned buses. Click a marker to see
          details.
        </Typography>
      </Paper>

      <Paper sx={{ mb: 2 }}>
        <Box
          ref={mapRef}
          className="map-container"
          sx={{ width: "100%", height: 600 }}
        />
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Typography variant="subtitle1">Buses</Typography>
        <List dense>
          {(buses || []).map((b) => (
            <ListItem key={b._id}>
              <ListItemText
                primary={`${b.busNumber} — ${b.busName || ""}`}
                secondary={`Route: ${b.assignedRoute || "N/A"}`}
              />
            </ListItem>
          ))}
        </List>
      </Paper>
    </Box>
  );
};

export default AllBusesLiveTracking;
