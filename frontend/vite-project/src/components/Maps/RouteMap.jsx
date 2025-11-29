import React from "react";
import { Paper, Typography } from "@mui/material";
import LeafletRouteMap from "./LeafletRouteMap";

const RouteMap = ({ route }) => {
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        Map powered by OpenStreetMap (Leaflet)
      </Typography>
      <LeafletRouteMap route={route} />
    </Paper>
  );
};

export default RouteMap;
