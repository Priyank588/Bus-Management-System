import React, { useEffect, useState } from "react";
import {
  MapContainer,
  Marker,
  useMap,
  useMapEvents,
  ZoomControl,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Box, Typography, Button, Alert, Stack } from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import MapTilerTileLayer from "./shared/MapTilerTileLayer";
import MapStyleSwitcher from "./shared/MapStyleSwitcher";
import {
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  MIN_MAP_ZOOM,
  PIN_MAP_DEFAULT_STYLE,
} from "../../config/mapConfig";
import { getTileLayerOptions, openGoogleMapsSearch, openGoogleMapsAt } from "../../services/maptiler";
import "./styles/map.css";

function MapClickHandler({ onPick, position }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });

  return position ? (
    <Marker
      position={position}
      icon={L.divIcon({
        className: "bus-stop-marker",
        html: '<span class="bus-stop-marker__dot" style="background:#7c3aed"></span>',
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      })}
    />
  ) : null;
}

/** Apply maxZoom when user switches satellite/hybrid */
function MapZoomLimits({ mapStyle }) {
  const map = useMap();
  useEffect(() => {
    const opts = getTileLayerOptions(mapStyle);
    map.setMaxZoom(opts.maxZoom);
  }, [map, mapStyle]);
  return null;
}

/**
 * Pin local bus stops using satellite/hybrid view (see lanes & buildings).
 */
const PlacePinMap = ({
  placeName,
  initialLat,
  initialLng,
  onSave,
  saving = false,
}) => {
  const [position, setPosition] = useState(null);
  const [mapStyle, setMapStyle] = useState(PIN_MAP_DEFAULT_STYLE);

  useEffect(() => {
    if (initialLat != null && initialLng != null) {
      setPosition([parseFloat(initialLat), parseFloat(initialLng)]);
    } else {
      setPosition(null);
    }
  }, [initialLat, initialLng, placeName]);

  const handlePick = (lat, lng) => {
    setPosition([lat, lng]);
  };

  const pinZoom = position ? 18 : DEFAULT_MAP_ZOOM;
  const center = position || DEFAULT_MAP_CENTER;

  return (
    <Box>
      <Alert severity="info" sx={{ mb: 2 }}>
        <strong>Tip:</strong> Switch to <strong>Hybrid</strong> or <strong>Satellite</strong>,
        zoom until you see the lane/building, then click to pin{" "}
        <strong>{placeName || "this place"}</strong>. Use Google Maps only as reference (button below).
      </Alert>

      <MapStyleSwitcher value={mapStyle} onChange={setMapStyle} />

      <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: "wrap" }}>
        <Button
          size="small"
          variant="outlined"
          startIcon={<OpenInNewIcon />}
          onClick={() => openGoogleMapsSearch(placeName)}
        >
          Find on Google Maps (reference)
        </Button>
        {position && (
          <Button
            size="small"
            variant="outlined"
            startIcon={<OpenInNewIcon />}
            onClick={() => openGoogleMapsAt(position[0], position[1], 18)}
          >
            Open pin in Google Maps
          </Button>
        )}
      </Stack>

      <Box className="map-tiler-wrapper">
        <MapContainer
          center={center}
          zoom={pinZoom}
          minZoom={MIN_MAP_ZOOM}
          maxZoom={getTileLayerOptions(mapStyle).maxZoom}
          zoomControl={false}
          className="map-tiler-container"
        >
          <MapTilerTileLayer style={mapStyle} />
          <MapZoomLimits mapStyle={mapStyle} />
          <ZoomControl position="topright" />
          <MapClickHandler onPick={handlePick} position={position} />
        </MapContainer>
      </Box>

      {position && (
        <Box sx={{ mt: 2, display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
          <Typography variant="body2" color="text.secondary">
            Lat: {position[0].toFixed(6)} · Lng: {position[1].toFixed(6)}
          </Typography>
          <Button
            variant="contained"
            disabled={saving}
            onClick={() => onSave(position[0], position[1])}
          >
            {saving ? "Saving…" : "Save pinned location"}
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default PlacePinMap;
