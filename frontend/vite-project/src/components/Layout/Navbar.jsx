import React from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Tooltip,
} from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import LogoutIcon from "@mui/icons-material/Logout";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import TranslateIcon from "@mui/icons-material/Translate";
import { useThemeContext } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useThemeContext();
  const { lang, setLang, t } = useLanguage();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleLangToggle = () => setLang(lang === "en" ? "hi" : "en");

  return (
    <AppBar
      position="fixed"
      elevation={3}
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 2,
        bgcolor:
          theme === "dark"
            ? "#1f2937" // keep dark mode dark
            : "linear-gradient(90deg, #60a5fa, #3b82f6)", // light blue gradient
        color: theme === "dark" ? "#f9fafb" : "#f9fafb", // white text on blue
        transition: "all 0.3s ease",
      }}
    >
      <Toolbar sx={{ minHeight: 64, px: 2 }}>
        <Box sx={{ width: "100%", display: "flex", alignItems: "center" }}>
          {/* Logo & Title */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 1.5,
                background: "rgba(255,255,255,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <DirectionsBusIcon sx={{ color: "#fff" }} />
            </Box>
            <Typography
              variant="h6"
              component="div"
              sx={{ color: "#fff", fontWeight: 700 }}
            >
              {t ? t("title") : "College Bus Management"}
            </Typography>
          </Box>

          {/* Right Controls */}
          <Box
            sx={{
              ml: "auto",
              display: "flex",
              alignItems: "center",
              gap: 1,
              flexWrap: "wrap",
            }}
          >
            {/* Navigation Links */}
            <Button color="inherit" onClick={() => navigate("/home")}>
              Home
            </Button>
            {/* Show role-specific login links only when not authenticated */}
            {!user && (
              <>
                <Button
                  color="inherit"
                  onClick={() => navigate("/login/admin")}
                >
                  Admin Login
                </Button>
                <Button
                  color="inherit"
                  onClick={() => navigate("/login/student")}
                >
                  Student Login
                </Button>
                <Button
                  color="inherit"
                  onClick={() => navigate("/login/driver")}
                >
                  Driver Login
                </Button>
              </>
            )}
            {/* User Info */}
            <Box
              sx={{
                mr: 2,
                textAlign: "right",
                minWidth: 120,
                display: { xs: "none", sm: "block" },
              }}
            >
              <Typography variant="body2" sx={{ color: "#fff" }}>
                {user ? `${t ? t("welcome") : "Welcome"}, ${user.name}` : ""}
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: "rgba(255,255,255,0.8)" }}
              >
                {user?.role ? `(${user.role})` : ""}
              </Typography>
            </Box>

            {/* Theme Toggle */}
            <Tooltip
              title={theme === "dark" ? "Switch to light" : "Switch to dark"}
            >
              <IconButton color="inherit" onClick={toggleTheme}>
                {theme === "dark" ? <Brightness7Icon /> : <Brightness4Icon />}
              </IconButton>
            </Tooltip>

            {/* Language Toggle */}
            <Tooltip title="Change language">
              <IconButton color="inherit" onClick={handleLangToggle}>
                <TranslateIcon />
              </IconButton>
            </Tooltip>

            {/* Logout (hidden on Home page) */}
            {location.pathname !== "/home" && (
              <Button
                color="inherit"
                startIcon={<LogoutIcon />}
                onClick={handleLogout}
              >
                {t ? t("logout") : "Logout"}
              </Button>
            )}
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
