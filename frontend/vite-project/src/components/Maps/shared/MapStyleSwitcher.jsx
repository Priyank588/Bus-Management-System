import React from "react";
import { ToggleButton, ToggleButtonGroup, Tooltip, Box, Typography } from "@mui/material";
import SatelliteAltIcon from "@mui/icons-material/SatelliteAlt";
import MapIcon from "@mui/icons-material/Map";
import LayersIcon from "@mui/icons-material/Layers";
import TerrainIcon from "@mui/icons-material/Terrain";
import { MAP_STYLE_OPTIONS } from "../../../config/mapConfig";

const ICONS = {
  hybrid: <LayersIcon fontSize="small" />,
  satellite: <SatelliteAltIcon fontSize="small" />,
  "streets-v2": <MapIcon fontSize="small" />,
  openstreetmap: <TerrainIcon fontSize="small" />,
};

/**
 * Layer picker for pinning — Hybrid recommended for small areas.
 */
const MapStyleSwitcher = ({ value, onChange, compact = false }) => (
  <Box sx={{ mb: 2 }}>
    {!compact && (
      <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>
        Map layer — use <strong>Hybrid</strong> to see buildings & lanes, then click to pin
      </Typography>
    )}
    <ToggleButtonGroup
      value={value}
      exclusive
      onChange={(_, v) => v && onChange(v)}
      size="small"
      sx={{ flexWrap: "wrap" }}
    >
      {MAP_STYLE_OPTIONS.map((opt) => (
        <ToggleButton key={opt.id} value={opt.id}>
          <Tooltip title={opt.description}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, px: 0.5 }}>
              {ICONS[opt.id]}
              {!compact && opt.label}
            </Box>
          </Tooltip>
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  </Box>
);

export default MapStyleSwitcher;
