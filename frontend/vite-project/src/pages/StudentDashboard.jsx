import React, { useEffect, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Alert,
} from "@mui/material";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import MapIcon from "@mui/icons-material/Map";
import RouteIcon from "@mui/icons-material/Route";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
// Navbar and Sidebar are rendered globally by App; remove local imports
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import RoutePreviewModal from "../components/Maps/RoutePreviewModal";
import socketService from "../services/socket";
import {
  TextField,
  InputAdornment,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [busInfo, setBusInfo] = useState(null);
  const [routeInfo, setRouteInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [allBuses, setAllBuses] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        // fetch all buses for active list/search
        const res = await api.get("/bus");
        if (!mounted) return;
        setAllBuses(res.data || []);

        // if user has an assigned bus, fetch its info and route
        if (user?.assignedBus) {
          const response = await api.get(`/bus/${user.assignedBus}`);
          if (!mounted) return;
          setBusInfo(response.data);

          if (response.data?.assignedRoute) {
            const routeResponse = await api.get(
              `/routes/${response.data.assignedRoute}`
            );
            if (!mounted) return;
            setRouteInfo(routeResponse.data);
          }
        }
      } catch (err) {
        console.error("Failed to fetch buses/busInfo:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [user]);

  const handleTrackBus = (busId) => {
    const id = busId || busInfo?._id;
    if (!id) return navigate("/tracking");
    navigate(`/tracking/${id}`);
  };

  const filteredActiveBuses = allBuses.filter((b) => {
    if (!b?.isActive) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const matchesBus = `${b.busNumber || ""} ${b.busName || ""}`.toLowerCase();
    if (matchesBus.includes(q)) return true;
    const driverName = (b.assignedDriver?.name || "").toLowerCase();
    if (driverName.includes(q)) return true;
    const routeName = (b.assignedRoute?.routeName || "").toLowerCase();
    if (routeName.includes(q)) return true;
    // search in stop names
    const start = (b.assignedRoute?.startLocation?.name || "").toLowerCase();
    const end = (b.assignedRoute?.endLocation?.name || "").toLowerCase();
    if (start.includes(q) || end.includes(q)) return true;
    const stops = b.assignedRoute?.intermediateStops || [];
    if (stops.some((s) => (s.stopName || "").toLowerCase().includes(q)))
      return true;
    return false;
  });

  const [routeModalOpen, setRouteModalOpen] = useState(false);
  const [routeModalData, setRouteModalData] = useState(null);
  // Issue reporting state
  const [selectedReportBus, setSelectedReportBus] = useState(null);
  const [selectedIssueType, setSelectedIssueType] = useState("overload");
  const [customMessage, setCustomMessage] = useState("");
  const [reporting, setReporting] = useState(false);

  const openRouteModal = async (routeId) => {
    if (!routeId) return;
    try {
      const res = await api.get(`/routes/${routeId}`);
      setRouteModalData(res.data);
      setRouteModalOpen(true);
    } catch (e) {
      console.error("Failed to load route for preview", e);
    }
  };

  const closeRouteModal = () => {
    setRouteModalOpen(false);
    setRouteModalData(null);
  };

  const predefinedIssues = [
    { key: "overload", label: "Bus Overload" },
    { key: "overspeed", label: "Driver Overspeeding" },
    { key: "infrastructure", label: "Poor Infrastructure" },
  ];

  const sendReport = async () => {
    if (!user) return alert("Please login to send reports");
    const busId =
      selectedReportBus || busInfo?._id || filteredActiveBuses[0]?._id;
    if (!busId) return alert("Please select a bus to report about");

    setReporting(true);
    const busObj = filteredActiveBuses.find((b) => b._id === busId) || busInfo;
    const driverId = busObj?.assignedDriver?._id;

    const payload = {
      studentId: user._id,
      busId,
      driverId,
      issueType: selectedIssueType || "custom",
      message: customMessage,
    };

    try {
      // Persist via API
      await api.post("/issues", payload);
      // Emit via socket for real-time delivery
      socketService.sendIssueReport(payload);
      setCustomMessage("");
      setSelectedIssueType("overload");
      alert("Report sent to admin");
    } catch (err) {
      console.error("Failed to send report", err);
      alert("Failed to send report");
    } finally {
      setReporting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Loading dashboard...</Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "background.default",
        color: "text.primary",
      }}
    >
      <Container sx={{ py: 3, mx: "auto", p: 6 }}>
        <Typography variant="h5" gutterBottom>
          Student Dashboard
        </Typography>

        <Box sx={{ my: 2 }}>
          <TextField
            fullWidth
            placeholder="Search buses, routes, drivers or stops"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton size="small">
                    <SearchIcon />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Box>

        <Grid container spacing={3} sx={{ mt: 2 }}>
          <Grid item xs={12}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, mb: 2, bgcolor: "background.paper" }}>
                <Typography variant="h6" gutterBottom>
                  Report an Issue
                </Typography>

                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel id="select-bus-label">Select Bus</InputLabel>
                  <Select
                    labelId="select-bus-label"
                    value={selectedReportBus || ""}
                    label="Select Bus"
                    onChange={(e) => setSelectedReportBus(e.target.value)}
                  >
                    {filteredActiveBuses.map((b) => (
                      <MenuItem key={b._id} value={b._id}>
                        {b.busNumber} — {b.busName}
                      </MenuItem>
                    ))}
                    {busInfo && (
                      <MenuItem value={busInfo._id}>
                        {busInfo.busNumber} — {busInfo.busName}
                      </MenuItem>
                    )}
                  </Select>
                </FormControl>

                <FormControl component="fieldset" sx={{ mb: 2 }}>
                  <RadioGroup
                    row
                    value={selectedIssueType}
                    onChange={(e) => setSelectedIssueType(e.target.value)}
                  >
                    {predefinedIssues.map((it) => (
                      <FormControlLabel
                        key={it.key}
                        value={it.key}
                        control={<Radio />}
                        label={it.label}
                      />
                    ))}
                    <FormControlLabel
                      value="custom"
                      control={<Radio />}
                      label="Custom"
                    />
                  </RadioGroup>
                </FormControl>

                <TextField
                  label="Message (optional)"
                  fullWidth
                  multiline
                  rows={3}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  sx={{ mb: 2 }}
                />

                <Button
                  variant="contained"
                  onClick={sendReport}
                  disabled={reporting}
                >
                  {reporting ? "Sending..." : "Send Report"}
                </Button>
              </Paper>
            </Grid>
            <Paper
              sx={{
                p: 2,
                mb: 2,
                bgcolor: "background.paper",
                color: "text.primary",
                borderRadius: 2,
                boxShadow: 3,
              }}
            >
              <Typography variant="h6">Active Buses</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Showing active buses. Use the search box above to filter by bus,
                route, driver or stop.
              </Typography>

              {filteredActiveBuses.length === 0 ? (
                <Alert severity="info">No active buses found.</Alert>
              ) : (
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  {filteredActiveBuses.map((b) => (
                    <Grid item xs={12} sm={6} md={4} key={b._id}>
                      <Card
                        elevation={2}
                        sx={{
                          bgcolor: "background.paper",
                          color: "text.primary",
                        }}
                      >
                        <CardContent>
                          <Box
                            display="flex"
                            alignItems="center"
                            justifyContent="space-between"
                          >
                            <Box>
                              <Typography variant="subtitle1">
                                <strong>{b.busNumber}</strong> — {b.busName}
                              </Typography>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                              >
                                Route: {b.assignedRoute?.routeName || "N/A"}
                              </Typography>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                              >
                                Driver: {b.assignedDriver?.name || "N/A"}
                              </Typography>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                              >
                                Phone: {b.assignedDriver?.phone || "N/A"}
                              </Typography>
                            </Box>
                          </Box>

                          <Box
                            sx={{ display: "flex", gap: 1, mt: 2 }}
                            className="mt-3"
                          >
                            <Button
                              variant="contained"
                              size="small"
                              onClick={() => handleTrackBus(b._id)}
                              startIcon={<MapIcon />}
                            >
                              Live Track
                            </Button>
                            <Button
                              variant="outlined"
                              size="small"
                              onClick={() =>
                                openRouteModal(b.assignedRoute?._id)
                              }
                              startIcon={<RouteIcon />}
                              disabled={
                                !b.assignedRoute || !b.assignedRoute._id
                              }
                            >
                              View Route
                            </Button>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Paper>
          </Grid>

          {/* Assigned bus card - show only if student has one */}
          {busInfo ? (
            <>
              <Grid item xs={12} md={6}>
                <Card
                  elevation={3}
                  sx={{
                    bgcolor: "background.paper",
                    color: "text.primary",
                    borderRadius: 2,
                    boxShadow: 3,
                  }}
                >
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={2}>
                      <DirectionsBusIcon
                        sx={{ fontSize: 40, color: "primary.main", mr: 2 }}
                      />
                      <Typography variant="h6">Your Assigned Bus</Typography>
                    </Box>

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
                        <strong>Driver:</strong>{" "}
                        {busInfo.assignedDriver?.name || "Not Assigned"}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                      >
                        <strong>Driver Phone:</strong>{" "}
                        {busInfo.assignedDriver?.phone || "N/A"}
                      </Typography>
                      <Box sx={{ mt: 2 }}>
                        <Chip
                          label={busInfo.isActive ? "Active" : "Inactive"}
                          color={busInfo.isActive ? "success" : "default"}
                        />
                      </Box>
                    </Box>

                    <Button
                      variant="contained"
                      startIcon={<MapIcon />}
                      fullWidth
                      onClick={() => handleTrackBus()}
                      sx={{ mt: 3 }}
                      size="large"
                    >
                      Track Bus Live
                    </Button>
                  </CardContent>
                </Card>
              </Grid>

              {routeInfo && (
                <Grid item xs={12} md={6}>
                  <Card
                    elevation={3}
                    sx={{
                      bgcolor: "background.paper",
                      color: "text.primary",
                      borderRadius: 2,
                      boxShadow: 3,
                    }}
                  >
                    <CardContent>
                      <Box display="flex" alignItems="center" mb={2}>
                        <RouteIcon
                          sx={{ fontSize: 40, color: "success.main", mr: 2 }}
                        />
                        <Typography variant="h6">Route Information</Typography>
                      </Box>

                      <Box sx={{ mt: 2 }}>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          gutterBottom
                        >
                          <strong>Route Name:</strong> {routeInfo.routeName}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          gutterBottom
                        >
                          <strong>Start:</strong>{" "}
                          {routeInfo.startLocation?.name}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          gutterBottom
                        >
                          <strong>End:</strong> {routeInfo.endLocation?.name}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          gutterBottom
                        >
                          <strong>Total Stops:</strong>{" "}
                          {routeInfo.intermediateStops?.length || 0}
                        </Typography>

                        <Box sx={{ mt: 2 }}>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            gutterBottom
                          >
                            <strong>Working Days:</strong>
                          </Typography>
                          <Box
                            sx={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: 0.5,
                              mt: 1,
                            }}
                          >
                            {routeInfo.workingDays?.map((day) => (
                              <Chip
                                key={day}
                                label={day}
                                size="small"
                                color="primary"
                              />
                            ))}
                          </Box>
                        </Box>

                        <Box
                          sx={{
                            mt: 2,
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                          }}
                        >
                          <AccessTimeIcon fontSize="small" color="action" />
                          <Typography variant="body2" color="text.secondary">
                            <strong>Timings:</strong> {routeInfo.departureTime}{" "}
                            - {routeInfo.arrivalTime}
                          </Typography>
                        </Box>
                        <Box sx={{ mt: 2 }}>
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={() => openRouteModal(routeInfo._id)}
                            startIcon={<RouteIcon />}
                          >
                            View Route
                          </Button>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              )}
            </>
          ) : null}

          <Grid item xs={12}>
            <Paper
              sx={{ p: 3 }}
              className="bg-white dark:bg-slate-800 rounded-xl shadow"
            >
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12} sm={6} md={4}>
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<MapIcon />}
                    onClick={() => handleTrackBus()}
                  >
                    Live Tracking
                  </Button>
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<RouteIcon />}
                  >
                    View Route Map
                  </Button>
                </Grid>
              </Grid>
            </Paper>
          </Grid>
        </Grid>
      </Container>
      <RoutePreviewModal
        open={routeModalOpen}
        onClose={closeRouteModal}
        route={routeModalData}
      />
    </Box>
  );
};

export default StudentDashboard;
