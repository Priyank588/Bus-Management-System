import React from "react";
import { Paper, Typography } from "@mui/material";
import BusRouteMap from "./BusRouteMap";

const RouteMap = ({ route }) => {
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        Route map (MapTiler + OSRM)
      </Typography>
      <BusRouteMap route={route} />
    </Paper>
  );
};

export default RouteMap;
