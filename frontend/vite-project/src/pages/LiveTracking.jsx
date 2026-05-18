import React, { useState, useEffect } from "react";
import { Box, Container, Typography } from "@mui/material";
import { useParams } from "react-router-dom";
// Navbar rendered globally in App.jsx
import Sidebar from "../components/Layout/Sidebar";
import AllBusesLiveTracking from "../components/Maps/AllBusesLiveTracking";
import { api } from "../services/api";

const LiveTracking = () => {
  const { busId } = useParams();
  const [bus, setBus] = useState(null);
  const [route, setRoute] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBusAndRoute();
  }, [busId]);

  const fetchBusAndRoute = async () => {
    try {
      let selectedBusId = busId;

      // If no busId in params, get first available bus
      if (!selectedBusId) {
        const busesResponse = await api.get("/bus");
        if (busesResponse.data.length > 0) {
          selectedBusId = busesResponse.data[0]._id;
        }
      }

      if (selectedBusId) {
        const busResponse = await api.get(`/bus/${selectedBusId}`);
        setBus(busResponse.data);

        if (busResponse.data.assignedRoute) {
          const routeResponse = await api.get(
            `/routes/${busResponse.data.assignedRoute}`
          );
          setRoute(routeResponse.data);
        }
      }
    } catch (error) {
      console.error("Failed to fetch bus/route:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Box sx={{ display: "flex", flex: 1 }}>
        <Sidebar />
        <Box component="main" sx={{ flexGrow: 1, p: 3, bgcolor: "#f5f5f5" }}>
          <Container maxWidth="lg">
            <Typography variant="h4" gutterBottom fontWeight="bold">
              Live Bus Tracking — All Buses
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              Monitor all assigned buses on the map below.
            </Typography>

            <AllBusesLiveTracking />
          </Container>
        </Box>
      </Box>
    </Box>
  );
};

export default LiveTracking;
