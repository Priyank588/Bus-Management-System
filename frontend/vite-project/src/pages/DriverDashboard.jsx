import React, { useState, useEffect } from "react";
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  Card,
  CardContent,
  Grid,
  Alert,
  Chip,
  Switch,
  FormControlLabel,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import StopIcon from "@mui/icons-material/Stop";
import SpeedIcon from "@mui/icons-material/Speed";
import MyLocationIcon from "@mui/icons-material/MyLocation";
// Navbar rendered globally in App.jsx
import Sidebar from "../components/Layout/Sidebar";
import { useAuth } from "../context/AuthContext";
import socketService from "../services/socket";
import { api } from "../services/api";

const DriverDashboard = () => {
  const { user } = useAuth();
  const [isTripActive, setIsTripActive] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [busInfo, setBusInfo] = useState(null);
  const [watchId, setWatchId] = useState(null);
  const [locationError, setLocationError] = useState("");

  useEffect(() => {
    fetchDriverBus();
    socketService.connect();

    return () => {
      if (watchId) {
        navigator.geolocation.clearWatch(watchId);
      }
      if (isTripActive) {
        stopTrip();
      }
    };
  }, []);

  const fetchDriverBus = async () => {
    try {
      // Find bus assigned to this driver
      const response = await api.get("/bus");
      const buses = response.data;
      const myBus = buses.find((bus) => bus.assignedDriver?._id === user.id);

      if (myBus) {
        setBusInfo(myBus);
      }
    } catch (error) {
      console.error("Failed to fetch bus info:", error);
    }
  };

  const startTrip = () => {
    if (!busInfo) {
      alert("No bus assigned to you");
      return;
    }

    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser");
      return;
    }

    setIsTripActive(true);
    setLocationError("");

    // Emit start trip event
    socketService.startTrip(busInfo._id, user.id);

    // Start tracking location
    const id = navigator.geolocation.watchPosition(
      (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          speed: position.coords.speed || 0,
          heading: position.coords.heading || 0,
        };

        setCurrentLocation(location);

        // Send location update to server
        socketService.sendLocationUpdate(
          busInfo._id,
          location.latitude,
          location.longitude,
          location.speed,
          location.heading
        );

        // Also update via API
        api
          .post("/location/update", {
            busId: busInfo._id,
            latitude: location.latitude,
            longitude: location.longitude,
            speed: location.speed,
            heading: location.heading,
          })
          .catch((err) => console.error("Failed to update location:", err));
      },
      (error) => {
        setLocationError("Failed to get location: " + error.message);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }
    );

    setWatchId(id);
  };

  const stopTrip = () => {
    if (watchId) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
    setIsTripActive(false);
    setCurrentLocation(null);
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Box sx={{ display: "flex", flex: 1 }}>
        <Sidebar />
        <Box component="main" sx={{ flexGrow: 1, p: 3, bgcolor: "#f5f5f5" }}>
          <Container maxWidth="lg">
            <Typography variant="h4" gutterBottom fontWeight="bold">
              Driver Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              Welcome, {user?.name}!
            </Typography>

            {locationError && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {locationError}
              </Alert>
            )}

            {!busInfo ? (
              <Alert severity="warning" sx={{ mt: 3 }}>
                No bus assigned to you. Please contact the administrator.
              </Alert>
            ) : (
              <Grid container spacing={3} sx={{ mt: 2 }}>
                <Grid item xs={12} md={6}>
                  <Card elevation={3}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Assigned Bus Information
                      </Typography>

                      <Box sx={{ mt: 2 }}>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          gutterBottom
                        >
                          <strong>Bus Number:</strong> {busInfo.busNumber}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          gutterBottom
                        >
                          <strong>Bus Name:</strong> {busInfo.busName}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          gutterBottom
                        >
                          <strong>Total Seats:</strong> {busInfo.totalSeats}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          gutterBottom
                        >
                          <strong>Route:</strong>{" "}
                          {busInfo.assignedRoute?.routeName || "Not Assigned"}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Card elevation={3}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Trip Control
                      </Typography>

                      <Box sx={{ mt: 2, mb: 3 }}>
                        <Chip
                          label={isTripActive ? "Trip Active" : "Trip Inactive"}
                          color={isTripActive ? "success" : "default"}
                          sx={{ mb: 2 }}
                        />

                        {currentLocation && (
                          <Box sx={{ mt: 2 }}>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              gutterBottom
                            >
                              <MyLocationIcon
                                fontSize="small"
                                sx={{ verticalAlign: "middle", mr: 1 }}
                              />
                              <strong>Latitude:</strong>{" "}
                              {currentLocation.latitude.toFixed(6)}
                            </Typography>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              gutterBottom
                            >
                              <MyLocationIcon
                                fontSize="small"
                                sx={{ verticalAlign: "middle", mr: 1 }}
                              />
                              <strong>Longitude:</strong>{" "}
                              {currentLocation.longitude.toFixed(6)}
                            </Typography>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              gutterBottom
                            >
                              <SpeedIcon
                                fontSize="small"
                                sx={{ verticalAlign: "middle", mr: 1 }}
                              />
                              <strong>Speed:</strong>{" "}
                              {(currentLocation.speed || 0).toFixed(2)} m/s
                            </Typography>
                          </Box>
                        )}
                      </Box>

                      {!isTripActive ? (
                        <Button
                          variant="contained"
                          color="success"
                          startIcon={<PlayArrowIcon />}
                          fullWidth
                          onClick={startTrip}
                          size="large"
                        >
                          Start Trip
                        </Button>
                      ) : (
                        <Button
                          variant="contained"
                          color="error"
                          startIcon={<StopIcon />}
                          fullWidth
                          onClick={stopTrip}
                          size="large"
                        >
                          Stop Trip
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12}>
                  <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom>
                      Instructions
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      paragraph
                    >
                      1. Click "Start Trip" to begin broadcasting your location
                      to studentsPAContinue
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      paragraph
                    >
                      2. Make sure your device's location services are enabled
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      paragraph
                    >
                      3. Your location will be updated every 5-10 seconds
                      automatically
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      paragraph
                    >
                      4. Click "Stop Trip" when you've completed your route
                    </Typography>
                    <Alert severity="info" sx={{ mt: 2 }}>
                      <strong>Note:</strong> Students will only be able to track
                      your bus when the trip is active.
                    </Alert>
                  </Paper>
                </Grid>
              </Grid>
            )}
          </Container>
        </Box>
      </Box>
    </Box>
  );
};
export default DriverDashboard;
