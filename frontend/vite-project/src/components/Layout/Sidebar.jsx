import React from "react";
import {
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Box,
  useTheme,
} from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import DashboardIcon from "@mui/icons-material/Dashboard";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import PersonIcon from "@mui/icons-material/Person";
import RouteIcon from "@mui/icons-material/Route";
import MapIcon from "@mui/icons-material/Map";
import { useAuth } from "../../context/AuthContext";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const theme = useTheme();

  const adminMenuItems = [
    { text: "Dashboard", icon: <DashboardIcon />, path: "/admin/dashboard" },
    { text: "Manage Buses", icon: <DirectionsBusIcon />, path: "/admin/buses" },
    { text: "Manage Drivers", icon: <PersonIcon />, path: "/admin/drivers" },
    { text: "Manage Routes", icon: <RouteIcon />, path: "/admin/routes" },
    { text: "Live Tracking", icon: <MapIcon />, path: "/tracking" },
  ];

  const studentMenuItems = [
    { text: "Dashboard", icon: <DashboardIcon />, path: "/student/dashboard" },
    { text: "Live Tracking", icon: <MapIcon />, path: "/tracking" },
  ];

  const driverMenuItems = [
    { text: "Dashboard", icon: <DashboardIcon />, path: "/driver/dashboard" },
  ];

  const getMenuItems = () => {
    switch (user?.role) {
      case "admin":
        return adminMenuItems;
      case "student":
        return studentMenuItems;
      case "driver":
        return driverMenuItems;
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  return (
    <Drawer
  variant="permanent"
  sx={{
    width: 240,
    flexShrink: 0,
    "& .MuiDrawer-paper": {
      width: 240,
      boxSizing: "border-box",
      top: "64px",
      height: "calc(100% - 64px)",
      zIndex: 1000,
      bgcolor: theme.palette.mode === "dark"
        ? "linear-gradient(180deg, #111827, #1f2937)"   // dark stylish gradient
        : "linear-gradient(180deg, #93c5fd, #60a5fa)", // light stylish gradient
      color: theme.palette.text.primary,
      transition: "all 0.3s ease",
    },
  }}
>

      <Box sx={{ overflow: "auto", height: "100%" }}>
        {/* Sidebar Header */}
        <Box
          sx={{
            p: 2,
            display: "flex",
            alignItems: "center",
            gap: 1,
            bgcolor: theme.palette.mode === "dark" ? "#111827" : "#e5e7eb",
            mb: 1,
          }}
        >
          <DirectionsBusIcon
            sx={{ color: theme.palette.mode === "dark" ? "#0ea5a4" : "#0288d1" }}
          />
          <Box>
            <Box
              component="div"
              sx={{ fontWeight: 700, color: theme.palette.text.primary }}
            >
              College BMS
            </Box>
            <Box
              component="div"
              sx={{
                fontSize: 12,
                opacity: 0.85,
                color: theme.palette.text.secondary,
              }}
            >
              Manage & Track
            </Box>
          </Box>
        </Box>

        {/* Menu Items */}
        <List>
          {menuItems.map((item) => (
            <ListItem
              button
              key={item.text}
              onClick={() => navigate(item.path)}
              selected={location.pathname === item.path}
              sx={{
                "&.Mui-selected": {
                  backgroundColor:
                    theme.palette.mode === "dark"
                      ? "rgba(14,165,164,0.12)"
                      : "rgba(2,136,209,0.12)",
                  "&:hover": {
                    backgroundColor:
                      theme.palette.mode === "dark"
                        ? "rgba(14,165,164,0.18)"
                        : "rgba(2,136,209,0.18)",
                  },
                },
              }}
            >
              <ListItemIcon
                sx={{
                  color:
                    location.pathname === item.path
                      ? theme.palette.primary.main
                      : theme.palette.text.primary,
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.text}
                primaryTypographyProps={{
                  color:
                    location.pathname === item.path
                      ? theme.palette.primary.main
                      : theme.palette.text.primary,
                }}
              />
            </ListItem>
          ))}
        </List>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
