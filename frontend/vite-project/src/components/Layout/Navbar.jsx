import React from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Tooltip,
  alpha,
  useTheme,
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
  const { theme: mode, toggleTheme } = useThemeContext();
  const { lang, setLang, t } = useLanguage();
  const location = useLocation();
  const theme = useTheme();
  const isDark = mode === "dark";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        zIndex: theme.zIndex.drawer + 2,
        bgcolor: isDark ? alpha("#0b1020", 0.85) : alpha("#fff", 0.8),
        backdropFilter: "blur(16px)",
        borderBottom: `1px solid ${alpha(isDark ? "#fff" : "#0f172a", 0.08)}`,
        color: "text.primary",
      }}
    >
      <Toolbar sx={{ minHeight: 64 }}>
        <Box
          sx={{ display: "flex", alignItems: "center", gap: 1.5, cursor: "pointer" }}
          onClick={() => navigate("/home")}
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
            <DirectionsBusIcon fontSize="small" />
          </Box>
          <Typography variant="h6" fontWeight={800} sx={{ display: { xs: "none", sm: "block" } }}>
            {t ? t("title") : "College Bus Management"}
          </Typography>
        </Box>

        <Box sx={{ ml: "auto", display: "flex", alignItems: "center", gap: 0.5 }}>
          <Button color="inherit" onClick={() => navigate("/home")} sx={{ fontWeight: 600 }}>
            Home
          </Button>
          {!user && (
            <>
              <Button color="inherit" onClick={() => navigate("/login/admin")}>
                Admin
              </Button>
              <Button color="inherit" onClick={() => navigate("/login/student")}>
                Student
              </Button>
              <Button color="inherit" onClick={() => navigate("/login/driver")}>
                Driver
              </Button>
            </>
          )}
          {user && (
            <Typography variant="body2" sx={{ mr: 1, display: { xs: "none", md: "block" } }} color="text.secondary">
              {user.name} · {user.role}
            </Typography>
          )}
          <Tooltip title={isDark ? "Light mode" : "Dark mode"}>
            <IconButton onClick={toggleTheme} color="inherit">
              {isDark ? <Brightness7Icon /> : <Brightness4Icon />}
            </IconButton>
          </Tooltip>
          <Tooltip title="Language">
            <IconButton color="inherit" onClick={() => setLang(lang === "en" ? "hi" : "en")}>
              <TranslateIcon />
            </IconButton>
          </Tooltip>
          {location.pathname !== "/home" && user && (
            <Button
              color="inherit"
              startIcon={<LogoutIcon />}
              onClick={handleLogout}
              sx={{ fontWeight: 600 }}
            >
              Logout
            </Button>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
