import React, { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  Popup,
  Polyline,
  CircleMarker,
  ZoomControl,
} from "react-leaflet";
import { Box, Chip, CircularProgress, Alert } from "@mui/material";
import "leaflet/dist/leaflet.css";

import MapTilerTileLayer from "./shared/MapTilerTileLayer";
import MapFitBounds from "./shared/MapFitBounds";
import StopPopup from "./shared/StopPopup";
import { STOP_MARKER_COLORS } from "./shared/mapMarkers";
import { getMultiStopRoute } from "../../services/osrmRouting";
import { parseRouteStops } from "../../utils/routeStops";
import {
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  MIN_MAP_ZOOM,
  MAX_MAP_ZOOM,
} from "../../config/mapConfig";
import { getMapTilerApiKey } from "../../services/maptiler";
import "./styles/map.css";

/**
 * Production-ready route map: MapTiler Streets + OSRM road routing.
 */
const BusRouteMap = ({ route, className = "" }) => {
  const [loading, setLoading] = useState(false);
  const [routeInfo, setRouteInfo] = useState(null);
  const [error, setError] = useState(null);
  const [polylinePositions, setPolylinePositions] = useState([]);

  const stops = useMemo(() => parseRouteStops(route), [route]);
  const mapKey = getMapTilerApiKey();

  useEffect(() => {
    if (stops.length < 2) {
      setPolylinePositions([]);
      setRouteInfo(null);
      return;
    }

    let cancelled = false;

    const fetchRoute = async () => {
      setLoading(true);
      setError(null);

      try {
        const routeData = await getMultiStopRoute(stops);
        if (cancelled) return;

        if (routeData.coordinates?.length) {
          setPolylinePositions(routeData.coordinates);
        }

        if (routeData.success) {
          setRouteInfo({
            distance: routeData.distance,
            duration: routeData.duration,
            stops: stops.length,
          });
        } else {
          setError(routeData.error || "Failed to fetch route from OSRM");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to load route");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchRoute();
    return () => {
      cancelled = true;
    };
  }, [stops]);

  const polylineStyle = {
    color: error ? "#ef4444" : "#2563eb",
    weight: error ? 3 : 5,
    opacity: error ? 0.55 : 0.85,
    dashArray: error ? "10, 10" : null,
  };

  const fitPositions =
    polylinePositions.length > 0
      ? polylinePositions
      : stops.map((s) => [s.lat, s.lng]);

  if (!mapKey) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        MapTiler API key missing. Add REACT_APP_MAPTILER_API_KEY to
        frontend/vite-project/.env and restart the dev server.
      </Alert>
    );
  }

  return (
    <Box className={className} sx={{ position: "relative", width: "100%" }}>
      {loading && (
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: "rgba(255,255,255,0.85)",
            borderRadius: 2,
          }}
        >
          <Box sx={{ textAlign: "center" }}>
            <CircularProgress size={40} />
            <Box sx={{ mt: 2, fontWeight: 500, color: "text.secondary" }}>
              Calculating road route (OSRM)…
            </Box>
          </Box>
        </Box>
      )}

      {error && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {error} — showing fallback path if available
        </Alert>
      )}

      {routeInfo && (
        <Box sx={{ mb: 2, display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Chip
            label={`${routeInfo.stops} stops`}
            color="primary"
            variant="outlined"
            size="small"
          />
          {routeInfo.distance != null && (
            <Chip
              label={`${routeInfo.distance} km`}
              color="success"
              variant="outlined"
              size="small"
            />
          )}
          {routeInfo.duration != null && (
            <Chip
              label={`${routeInfo.duration} min`}
              color="info"
              variant="outlined"
              size="small"
            />
          )}
        </Box>
      )}

      <Box className="map-tiler-wrapper">
        <MapContainer
          center={DEFAULT_MAP_CENTER}
          zoom={DEFAULT_MAP_ZOOM}
          minZoom={MIN_MAP_ZOOM}
          maxZoom={MAX_MAP_ZOOM}
          zoomControl={false}
          className="map-tiler-container"
          scrollWheelZoom
        >
          <MapTilerTileLayer />
          <ZoomControl position="topright" />

          {stops.map((stop, index) => {
            const color =
              STOP_MARKER_COLORS[stop.type] || STOP_MARKER_COLORS.intermediate;

            return (
              <CircleMarker
                key={`${stop.type}-${stop.lat}-${stop.lng}-${index}`}
                center={[stop.lat, stop.lng]}
                radius={9}
                pathOptions={{
                  color: "#ffffff",
                  weight: 3,
                  fillColor: color,
                  fillOpacity: 1,
                }}
              >
                <Popup>
                  <StopPopup stop={stop} index={index} />
                </Popup>
              </CircleMarker>
            );
          })}

          {polylinePositions.length > 0 && (
            <Polyline
              positions={polylinePositions}
              pathOptions={polylineStyle}
              className="route-polyline--osrm"
            />
          )}

          <MapFitBounds positions={fitPositions} />
        </MapContainer>
      </Box>

      <Box
        sx={{
          mt: 2,
          display: "flex",
          gap: 2,
          flexWrap: "wrap",
          fontSize: "0.875rem",
        }}
      >
        <LegendDot color={STOP_MARKER_COLORS.start} label="Start" />
        <LegendDot color={STOP_MARKER_COLORS.intermediate} label="Bus stop" />
        <LegendDot color={STOP_MARKER_COLORS.end} label="End" />
        <LegendDot color="#2563eb" label="OSRM route" square />
      </Box>
    </Box>
  );
};

function LegendDot({ color, label, square }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
      <Box
        sx={{
          width: square ? 20 : 16,
          height: square ? 4 : 16,
          borderRadius: square ? 1 : "50%",
          bgcolor: color,
        }}
      />
      <span>{label}</span>
    </Box>
  );
}

export default BusRouteMap;
