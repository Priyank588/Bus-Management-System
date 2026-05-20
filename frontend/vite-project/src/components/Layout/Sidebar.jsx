import React from "react";
import {
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Box,
  useTheme,
  alpha,
  Typography,
} from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import DashboardIcon from "@mui/icons-material/Dashboard";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import PersonIcon from "@mui/icons-material/Person";
import RouteIcon from "@mui/icons-material/Route";
import MapIcon from "@mui/icons-material/Map";
import PlaceIcon from "@mui/icons-material/Place";
import { useAuth } from "../../context/AuthContext";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const adminMenuItems = [
    { text: "Dashboard", icon: <DashboardIcon />, path: "/admin/dashboard" },
    { text: "Manage Buses", icon: <DirectionsBusIcon />, path: "/admin/buses" },
    { text: "Manage Drivers", icon: <PersonIcon />, path: "/admin/drivers" },
    { text: "Manage Routes", icon: <RouteIcon />, path: "/admin/routes" },
    { text: "Manage Places", icon: <PlaceIcon />, path: "/admin/places" },
    { text: "Live Tracking", icon: <MapIcon />, path: "/tracking" },
  ];

  const studentMenuItems = [
    { text: "Dashboard", icon: <DashboardIcon />, path: "/student/dashboard" },
    { text: "Live Tracking", icon: <MapIcon />, path: "/tracking" },
  ];

  const driverMenuItems = [
    { text: "Dashboard", icon: <DashboardIcon />, path: "/driver/dashboard" },
  ];

  const menuItems =
    user?.role === "admin"
      ? adminMenuItems
      : user?.role === "student"
        ? studentMenuItems
        : user?.role === "driver"
          ? driverMenuItems
          : [];

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: 240,
        flexShrink: 0,
        display: { xs: "none", md: "block" },
        "& .MuiDrawer-paper": {
          width: 240,
          top: 64,
          height: "calc(100% - 64px)",
          border: "none",
          bgcolor: isDark ? alpha("#141b2d", 0.95) : alpha("#fff", 0.85),
          backdropFilter: "blur(12px)",
          borderRight: `1px solid ${alpha(isDark ? "#fff" : "#0f172a", 0.08)}`,
        },
      }}
    >
      <Box sx={{ p: 2, pb: 1 }}>
        <Box
          sx={{
            p: 1.5,
            borderRadius: 3,
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.12)}, ${alpha(theme.palette.secondary.main, 0.08)})`,
            display: "flex",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              background: "linear-gradient(135deg, #4f46e5, #06b6d4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
            }}
          >
            <DirectionsBusIcon />
          </Box>
          <Box>
            <Typography variant="subtitle2" fontWeight={800}>
              College BMS
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Bus tracking
            </Typography>
          </Box>
        </Box>
      </Box>

      <List sx={{ px: 1.5, pt: 1 }}>
        {menuItems.map((item, i) => {
          const selected = location.pathname === item.path;
          return (
            <motion.div
              key={item.path}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <ListItem
                button
                onClick={() => navigate(item.path)}
                selected={selected}
                sx={{
                  borderRadius: 2.5,
                  mb: 0.5,
                  transition: "all 0.2s ease",
                  "&.Mui-selected": {
                    background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.2)}, ${alpha(theme.palette.secondary.main, 0.12)})`,
                    color: theme.palette.primary.main,
                    "& .MuiListItemIcon-root": { color: theme.palette.primary.main },
                  },
                  "&:hover": {
                    bgcolor: alpha(theme.palette.primary.main, 0.08),
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{ fontWeight: selected ? 700 : 500, fontSize: "0.9rem" }}
                />
              </ListItem>
            </motion.div>
          );
        })}
      </List>
    </Drawer>
  );
};

export default Sidebar;
