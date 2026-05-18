import React from "react";
import { Paper, Typography } from "@mui/material";
import LeafletRouteMap from "./LeafletRouteMap";
import GoogleRouteMap from "./GoogleRouteMap";
import GoogleMaps from "../../services/googleMaps";

const RouteMap = ({ route }) => {
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        Map
      </Typography>
      {process.env.REACT_APP_GOOGLE_MAPS_API_KEY ||
      window?.REACT_APP_GOOGLE_MAPS_API_KEY ? (
        <GoogleRouteMap route={route} />
      ) : (
        <LeafletRouteMap route={route} />
      )}
    </Paper>
  );
};

export default RouteMap;
