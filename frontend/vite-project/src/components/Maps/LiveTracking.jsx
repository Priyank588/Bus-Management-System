import React, { useEffect, useState, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Box, Paper, Typography, Chip, Alert } from "@mui/material";
import socketService from "../../services/socket";
import { calculateETA, findNearestStop } from "../../utils/helpers";
import { createMapTilerMap } from "../../services/maptiler";
import { getMultiStopRoute } from "../../services/osrmRouting";
import { parseRouteStops } from "../../utils/routeStops";
import {
  STOP_MARKER_COLORS,
  createStopCircleIcon,
  buildBusPopupHtml,
} from "./shared/mapMarkers";
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from "../../config/mapConfig";
import "./styles/map.css";

const LeafletLiveTracking = ({ busId, route }) => {
  const [busLocation, setBusLocation] = useState(null);
  const [nearestStop, setNearestStop] = useState(null);
  const [eta, setEta] = useState("N/A");
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const busMarkerRef = useRef(null);
  const routeLayerRef = useRef(null);
  const stopMarkersRef = useRef([]);

  useEffect(() => {
    socketService.connect();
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
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = createMapTilerMap(L, mapRef.current, {
      center: DEFAULT_MAP_CENTER,
      zoom: DEFAULT_MAP_ZOOM,
    });
    mapInstanceRef.current = map;

    if (route) {
      drawRoute(map, route);
    }

    return () => {
      stopMarkersRef.current.forEach((m) => {
        try {
          m.remove();
        } catch (e) {
          /* ignore */
        }
      });
      stopMarkersRef.current = [];

      if (routeLayerRef.current) {
        try {
          routeLayerRef.current.remove();
        } catch (e) {
          /* ignore */
        }
        routeLayerRef.current = null;
      }

      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch (e) {
          /* ignore */
        }
        mapInstanceRef.current = null;
      }
    };
  }, [route]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !busLocation) return;

    const latlng = [busLocation.lat, busLocation.lng];
    const popupHtml = buildBusPopupHtml("Live bus", busLocation.speed);

    if (busMarkerRef.current) {
      busMarkerRef.current.setLatLng(latlng);
      busMarkerRef.current.setPopupContent(popupHtml);
    } else {
      busMarkerRef.current = L.marker(latlng, {
        icon: createStopCircleIcon(STOP_MARKER_COLORS.bus),
      })
        .addTo(map)
        .bindPopup(popupHtml);
    }

    map.panTo(latlng, { animate: true });

    if (route?.intermediateStops) {
      const nearest = findNearestStop(busLocation, route.intermediateStops);
      if (nearest) {
        setNearestStop(nearest.stop);
        setEta(calculateETA(nearest.distance, busLocation.speed || 30));
      }
    }
  }, [busLocation, route]);

  const drawRoute = async (map, routeData) => {
    const stops = parseRouteStops(routeData);
    if (stops.length < 2) return;

    stopMarkersRef.current.forEach((m) => m.remove());
    stopMarkersRef.current = [];

    stops.forEach((stop, index) => {
      const color =
        STOP_MARKER_COLORS[stop.type] || STOP_MARKER_COLORS.intermediate;
      const marker = L.marker([stop.lat, stop.lng], {
        icon: createStopCircleIcon(color),
      })
        .addTo(map)
        .bindPopup(`<strong>${stop.name}</strong>`);
      stopMarkersRef.current.push(marker);
    });

    const routeDataOsrm = await getMultiStopRoute(stops);
    const coords = routeDataOsrm.coordinates || stops.map((s) => [s.lat, s.lng]);

    if (routeLayerRef.current) {
      routeLayerRef.current.remove();
    }

    routeLayerRef.current = L.polyline(coords, {
      color: routeDataOsrm.success ? "#2563eb" : "#ef4444",
      weight: 5,
      opacity: 0.85,
      dashArray: routeDataOsrm.success ? null : "10, 10",
    }).addTo(map);

    map.fitBounds(routeLayerRef.current.getBounds().pad(0.12));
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

      <Paper sx={{ overflow: "hidden" }}>
        <Box className="map-tiler-wrapper map-tiler-wrapper--live">
          <div ref={mapRef} className="map-tiler-container" />
        </Box>
      </Paper>
    </Box>
  );
};

export default LeafletLiveTracking;
