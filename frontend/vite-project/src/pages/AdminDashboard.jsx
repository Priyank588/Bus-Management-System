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
// Navbar is rendered globally in App.jsx; remove local import
import Sidebar from "../components/Layout/Sidebar";
import { api } from "../services/api";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalBuses: 0,
    totalDrivers: 0,
    totalRoutes: 0,
    activeBuses: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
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
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon, color }) => (
    <Card
      className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-lg transition-shadow"
      elevation={3}
    >
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography
              color="text.secondary"
              variant="body2"
              gutterBottom
              className="text-sm text-slate-500 dark:text-slate-300"
            >
              {title}
            </Typography>
            <Typography variant="h3" fontWeight="bold" className="text-3xl">
              {value}
            </Typography>
          </Box>
          <Box
            className="rounded-full p-3"
            sx={{
              backgroundColor: (theme) =>
                theme.palette[color]?.light || theme.palette.primary.light,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box className="min-h-screen bg-gray-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      <Box className="flex">
        <Sidebar />
        <Box
          component="main"
          sx={{ flexGrow: 1, ml: "240px", p: 3, pt: "80px" }}
        >
          <Container maxWidth="lg">
            <Typography
              variant="h4"
              gutterBottom
              fontWeight="bold"
              className="page-title"
            >
              Admin Dashboard
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              paragraph
              className="page-subtitle"
            >
              Overview of your bus management system
            </Typography>

            <Grid container spacing={3} sx={{ mt: 2 }}>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Total Buses"
                  value={stats.totalBuses}
                  icon={
                    <DirectionsBusIcon
                      sx={{ fontSize: 40, color: "primary.main" }}
                    />
                  }
                  color="primary"
                />
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Total Drivers"
                  value={stats.totalDrivers}
                  icon={
                    <PersonIcon sx={{ fontSize: 40, color: "success.main" }} />
                  }
                  color="success"
                />
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Total Routes"
                  value={stats.totalRoutes}
                  icon={
                    <RouteIcon sx={{ fontSize: 40, color: "warning.main" }} />
                  }
                  color="warning"
                />
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Active Buses"
                  value={stats.activeBuses}
                  icon={
                    <TrendingUpIcon
                      sx={{ fontSize: 40, color: "error.main" }}
                    />
                  }
                  color="error"
                />
              </Grid>
            </Grid>

            <Grid container spacing={3} sx={{ mt: 3 }}>
              <Grid item xs={12} md={6}>
                <Paper sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Recent Activities
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    No recent activities to display
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={12} md={6}>
                <Paper sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    System Status
                  </Typography>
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
          </Container>
        </Box>
      </Box>
    </Box>
  );
};

export default AdminDashboard;
