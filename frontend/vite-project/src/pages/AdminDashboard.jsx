import React, { useEffect, useState } from "react";
import { Grid, Paper, Typography, Box, alpha, useTheme } from "@mui/material";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import PersonIcon from "@mui/icons-material/Person";
import RouteIcon from "@mui/icons-material/Route";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import PageShell from "../components/ui/PageShell";
import StatCard from "../components/ui/StatCard";
import AnimatedCard from "../components/ui/AnimatedCard";
import { api } from "../services/api";
import socketService from "../services/socket";

const AdminDashboard = () => {
  const theme = useTheme();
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
    socketService.connect();
    const handleNew = (issue) => setIssues((s) => [issue, ...(s || [])]);
    socketService.onNewIssue(handleNew);
    const s = socketService.getSocket();
    if (s?.emit) s.emit("join-admin");
    return () => socketService.offNewIssue();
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

  const utilization =
    stats.totalBuses > 0
      ? Math.round((stats.activeBuses / stats.totalBuses) * 100)
      : 0;

  return (
    <PageShell
      title="Admin Dashboard"
      subtitle="Overview of your fleet, routes, and reports"
      maxWidth="lg"
    >
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Buses"
            value={stats.totalBuses}
            icon={<DirectionsBusIcon />}
            color="primary"
            delay={0}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Drivers"
            value={stats.totalDrivers}
            icon={<PersonIcon />}
            color="success"
            delay={0.08}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Routes"
            value={stats.totalRoutes}
            icon={<RouteIcon />}
            color="warning"
            delay={0.16}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Buses"
            value={stats.activeBuses}
            icon={<TrendingUpIcon />}
            color="info"
            delay={0.24}
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} md={6}>
          <AnimatedCard delay={0.3} sx={{ p: 3, height: "100%" }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Fleet utilization
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Box
                sx={{
                  height: 10,
                  borderRadius: 5,
                  bgcolor: alpha(theme.palette.primary.main, 0.12),
                  overflow: "hidden",
                }}
              >
                <Box
                  sx={{
                    height: "100%",
                    width: `${utilization}%`,
                    borderRadius: 5,
                    background: "linear-gradient(90deg, #4f46e5, #06b6d4)",
                    transition: "width 1s ease",
                  }}
                />
              </Box>
              <Typography variant="h4" fontWeight={800} sx={{ mt: 2 }}>
                {utilization}%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Buses currently active on routes
              </Typography>
            </Box>
          </AnimatedCard>
        </Grid>
        <Grid item xs={12} md={6}>
          <AnimatedCard delay={0.35} sx={{ p: 3, height: "100%" }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Quick stats
            </Typography>
            <Box sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 2 }}>
              <Box display="flex" justifyContent="space-between">
                <Typography color="text.secondary">Driver / bus ratio</Typography>
                <Typography fontWeight={700}>
                  {stats.totalBuses > 0
                    ? (stats.totalDrivers / stats.totalBuses).toFixed(1)
                    : "—"}
                </Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography color="text.secondary">Routes per bus</Typography>
                <Typography fontWeight={700}>
                  {stats.totalBuses > 0
                    ? (stats.totalRoutes / stats.totalBuses).toFixed(1)
                    : "—"}
                </Typography>
              </Box>
            </Box>
          </AnimatedCard>
        </Grid>
      </Grid>

      <AnimatedCard delay={0.4} sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          Issue reports
        </Typography>
        {issues.length === 0 ? (
          <Typography color="text.secondary">No reports yet.</Typography>
        ) : (
          issues.map((it, i) => (
            <Paper
              key={it._id}
              variant="outlined"
              sx={{
                p: 2,
                mb: 1,
                borderRadius: 2,
                borderColor: alpha(theme.palette.divider, 0.5),
              }}
            >
              <Typography fontWeight={600}>
                {it.bus?.busNumber} — {it.issueType}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {it.message}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {new Date(it.createdAt).toLocaleString()}
              </Typography>
            </Paper>
          ))
        )}
      </AnimatedCard>
    </PageShell>
  );
};

export default AdminDashboard;
