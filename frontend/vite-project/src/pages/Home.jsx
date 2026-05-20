import React from "react";
import { Box, Container, Typography, Button, Grid, alpha, useTheme } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import SchoolIcon from "@mui/icons-material/School";
import DriveEtaIcon from "@mui/icons-material/DriveEta";
import MapIcon from "@mui/icons-material/Map";
import AnimatedCard from "../components/ui/AnimatedCard";
import PageTransition from "../components/ui/PageTransition";

const roleCards = [
  {
    title: "Admin",
    desc: "Manage buses, routes, drivers & places",
    icon: <AdminPanelSettingsIcon sx={{ fontSize: 40 }} />,
    path: "/login/admin",
    gradient: ["#4f46e5", "#7c3aed"],
  },
  {
    title: "Student",
    desc: "Track your bus & view routes",
    icon: <SchoolIcon sx={{ fontSize: 40 }} />,
    path: "/login/student",
    gradient: ["#0891b2", "#06b6d4"],
  },
  {
    title: "Driver",
    desc: "Start trips & share live location",
    icon: <DriveEtaIcon sx={{ fontSize: 40 }} />,
    path: "/login/driver",
    gradient: ["#059669", "#10b981"],
  },
];

const Home = () => {
  const navigate = useNavigate();
  const theme = useTheme();

  return (
    <Box sx={{ position: "relative", overflow: "hidden", py: { xs: 4, md: 8 } }}>
      <Box
        className="hero-glow"
        sx={{
          top: -100,
          right: -50,
          background: alpha(theme.palette.primary.main, 0.5),
        }}
      />
      <Box
        className="hero-glow"
        sx={{
          bottom: -80,
          left: -80,
          background: alpha(theme.palette.secondary.main, 0.4),
        }}
      />

      <Container maxWidth="lg">
        <PageTransition>
          <Box sx={{ textAlign: "center", mb: 6 }}>
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <Box
                sx={{
                  width: 72,
                  height: 72,
                  borderRadius: 4,
                  mx: "auto",
                  mb: 2,
                  background: "linear-gradient(135deg, #4f46e5, #06b6d4)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  boxShadow: "0 12px 40px rgba(79,70,229,0.35)",
                }}
              >
                <DirectionsBusIcon sx={{ fontSize: 40 }} />
              </Box>
            </motion.div>
            <Typography variant="h3" className="hero-gradient-text" fontWeight={800} gutterBottom>
              College Bus Management
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 520, mx: "auto" }}>
              Real-time tracking, route planning & fleet management for your campus buses
            </Typography>
          </Box>

          <Grid container spacing={3} justifyContent="center">
            {roleCards.map((card, i) => (
              <Grid item xs={12} sm={6} md={4} key={card.title}>
                <AnimatedCard
                  delay={i * 0.1}
                  sx={{
                    p: 3,
                    textAlign: "center",
                    cursor: "pointer",
                    height: "100%",
                  }}
                  onClick={() => navigate(card.path)}
                >
                  <Box
                    sx={{
                      width: 72,
                      height: 72,
                      borderRadius: 3,
                      mx: "auto",
                      mb: 2,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: `linear-gradient(135deg, ${card.gradient[0]}, ${card.gradient[1]})`,
                      color: "#fff",
                    }}
                  >
                    {card.icon}
                  </Box>
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    {card.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {card.desc}
                  </Typography>
                  <Button variant="contained" fullWidth>
                    Sign in as {card.title}
                  </Button>
                </AnimatedCard>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ textAlign: "center", mt: 4 }}>
            <Button
              variant="outlined"
              size="large"
              startIcon={<MapIcon />}
              onClick={() => navigate("/tracking")}
              sx={{ borderRadius: 3, px: 4 }}
            >
              View Live Tracking
            </Button>
          </Box>
        </PageTransition>
      </Container>
    </Box>
  );
};

export default Home;
