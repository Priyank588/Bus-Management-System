import React, { useEffect, useState } from "react";
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
} from "@mui/material";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import PersonIcon from "@mui/icons-material/Person";
import RouteIcon from "@mui/icons-material/Route";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import Sidebar from "../components/Layout/Sidebar";
import { api } from "../services/api";
import socketService from "../services/socket";

const StatCard = ({ title, value, icon, color }) => (
  <Card
    elevation={3}
    sx={{ borderRadius: 2, boxShadow: 3, bgcolor: "background.paper" }}
  >
    <CardContent>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Box>
          <Typography variant="body2" color="text.secondary">
            {title}
          </Typography>
          <Typography variant="h4" fontWeight="700">
            {value}
          </Typography>
        </Box>
        <Box
          sx={{
            borderRadius: "50%",
            p: 1.5,
            backgroundColor: (theme) =>
              theme.palette[color]?.light || theme.palette.primary.light,
          }}
        >
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalBuses: 0,
    totalDrivers: 0,
    totalRoutes: 0,
    activeBuses: 0,
  });
  const [issues, setIssues] = useState([]);

  useEffect(() => {
    fetchStats();
    fetchIssues();

    // setup realtime listeners
    socketService.connect();
    const handleNew = (issue) => setIssues((s) => [issue, ...(s || [])]);
    socketService.onNewIssue(handleNew);
    const s = socketService.getSocket();
    if (s && s.emit) s.emit("join-admin");

    return () => {
      socketService.offNewIssue();
    };
  }, []);

  const fetchStats = async () => {
    try {
      const [buses, drivers, routes, activeBuses] = await Promise.all([
        api.get("/bus"),
        api.get("/drivers"),
        api.get("/routes"),
        api.get("/bus/stats/active-count"),
      ]);

      setStats({
        totalBuses: buses.data.length,
        totalDrivers: drivers.data.length,
        totalRoutes: routes.data.length,
        activeBuses: activeBuses.data.count,
      });
    } catch (err) {
      console.error("Failed to fetch stats", err);
    }
  };

  const fetchIssues = async () => {
    try {
      const res = await api.get("/issues");
      setIssues(res.data || []);
    } catch (err) {
      console.error("Failed to fetch issues", err);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "background.default",
        color: "text.primary",
      }}
    >
      <Box sx={{ display: "flex" }}>
        <Sidebar />
        <Box
          component="main"
          sx={{ flexGrow: 1, ml: "240px", p: 3, pt: "80px" }}
        >
          <Container maxWidth="lg">
            <Typography variant="h4" gutterBottom fontWeight={700}>
              Admin Dashboard
            </Typography>

            <Grid container spacing={3} sx={{ mt: 2 }}>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Total Buses"
                  value={stats.totalBuses}
                  icon={<DirectionsBusIcon sx={{ fontSize: 36 }} />}
                  color="primary"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Total Drivers"
                  value={stats.totalDrivers}
                  icon={<PersonIcon sx={{ fontSize: 36 }} />}
                  color="success"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Total Routes"
                  value={stats.totalRoutes}
                  icon={<RouteIcon sx={{ fontSize: 36 }} />}
                  color="warning"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Active Buses"
                  value={stats.activeBuses}
                  icon={<TrendingUpIcon sx={{ fontSize: 36 }} />}
                  color="error"
                />
              </Grid>
            </Grid>

            <Grid container spacing={3} sx={{ mt: 3 }}>
              <Grid item xs={12} md={6}>
                <Paper sx={{ p: 3 }}>
                  <Typography variant="h6">Recent Activities</Typography>
                  <Typography variant="body2" color="text.secondary">
                    No recent activities to display
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={12} md={6}>
                <Paper sx={{ p: 3 }}>
                  <Typography variant="h6">System Status</Typography>
                  <Box sx={{ mt: 2 }}>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography variant="body2">Bus Utilization</Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {stats.totalBuses > 0
                          ? Math.round(
                              (stats.activeBuses / stats.totalBuses) * 100
                            )
                          : 0}
                        %
                      </Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography variant="body2">Driver Assignment</Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {stats.totalBuses > 0
                          ? Math.round(
                              (stats.totalDrivers / stats.totalBuses) * 100
                            )
                          : 0}
                        %
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              </Grid>
            </Grid>

            <Grid container spacing={3} sx={{ mt: 3 }}>
              <Grid item xs={12}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Issue Reports
                  </Typography>
                  {issues.length === 0 ? (
                    <Typography variant="body2">No reports yet.</Typography>
                  ) : (
                    issues.map((it) => (
                      <Paper key={it._id} sx={{ p: 2, mb: 1 }}>
                        <Typography variant="subtitle2">
                          {it.bus?.busNumber} — {it.bus?.busName} —{" "}
                          {it.issueType}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Driver: {it.driver?.name || "N/A"} —{" "}
                          {it.driver?.phone || ""}
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 1 }}>
                          {it.message}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(it.createdAt).toLocaleString()}
                        </Typography>
                      </Paper>
                    ))
                  )}
                </Paper>
              </Grid>
            </Grid>
          </Container>
        </Box>
      </Box>
    </Box>
  );
};

export default AdminDashboard;
