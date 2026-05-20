import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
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
import { createMapTilerMap } from "../../services/maptiler";
import {
  STOP_MARKER_COLORS,
  createStopCircleIcon,
  buildBusPopupHtml,
} from "./shared/mapMarkers";
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from "../../config/mapConfig";
import "./styles/map.css";

const AllBusesLiveTracking = () => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef({});
  const [buses, setBuses] = useState([]);

  useEffect(() => {
    let mounted = true;

    if (!mapRef.current || mapInstanceRef.current) return;

    const map = createMapTilerMap(L, mapRef.current, {
      center: DEFAULT_MAP_CENTER,
      zoom: DEFAULT_MAP_ZOOM,
      zoomControl: true,
    });

    mapInstanceRef.current = map;

    const loadBusesAndTrack = async () => {
      try {
        const res = await api.get("/bus");
        if (!mounted) return;
        setBuses(res.data || []);

        socketService.connect();
        (res.data || []).forEach((b) => {
          if (b?._id) socketService.trackBus(b._id);
        });

        socketService.onBusLocationUpdate(handleLocationUpdate);
      } catch (err) {
        console.error("Failed to load buses", err);
      }
    };

    loadBusesAndTrack();

    return () => {
      mounted = false;
      try {
        buses.forEach((b) => {
          if (b?._id) socketService.stopTracking(b._id);
        });
      } catch (e) {
        /* ignore */
      }
      socketService.offBusLocationUpdate();

      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch (e) {
          /* ignore */
        }
        mapInstanceRef.current = null;
      }
      markersRef.current = {};
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLocationUpdate = (data) => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const id = data.busId;
    const latlng = [data.latitude, data.longitude];
    const popupHtml = buildBusPopupHtml(data.busNumber, data.speed);

    if (markersRef.current[id]) {
      markersRef.current[id].setLatLng(latlng);
      markersRef.current[id].setPopupContent(popupHtml);
    } else {
      const marker = L.marker(latlng, {
        icon: createStopCircleIcon(STOP_MARKER_COLORS.bus),
      })
        .addTo(map)
        .bindPopup(popupHtml);
      markersRef.current[id] = marker;
    }

    const allMarkers = Object.values(markersRef.current);
    if (allMarkers.length === 1) {
      map.setView(latlng, 14);
    } else if (allMarkers.length > 1) {
      const group = L.featureGroup(allMarkers);
      map.fitBounds(group.getBounds().pad(0.15));
    }
  };

  return (
    <Box>
      <Box sx={{ mb: 2, overflow: "hidden", borderRadius: 3 }}>
        <Box className="map-tiler-wrapper map-tiler-wrapper--live">
          <div ref={mapRef} className="map-tiler-container" />
        </Box>
      </Box>

      <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
        <Typography variant="subtitle1" fontWeight={700}>
          Active buses
        </Typography>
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
