import React from "react";
import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";
import { useNavigate } from "react-router-dom";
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

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleLangToggle = () => setLang(lang === "en" ? "hi" : "en");

  return (
    <AppBar position="fixed" color="primary" elevation={3}>
      <Toolbar>
        <DirectionsBusIcon sx={{ mr: 2, color: "#fff" }} />
        <Typography
          variant="h6"
          component="div"
          sx={{ flexGrow: 1, color: "#fff" }}
        >
          {t ? t("title") : "College Bus Management System"}
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="body1" sx={{ color: "#fff" }}>
            {user ? `${t ? t("welcome") : "Welcome"}, ${user.name}` : ""}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.85, color: "#fff" }}>
            {user?.role ? `(${user.role})` : ""}
          </Typography>
          <Button
            color="inherit"
            startIcon={<LogoutIcon />}
            onClick={handleLogout}
          >
            {t ? t("logout") : "Logout"}
          </Button>

          {/* Theme toggle */}
          <Button
            color="inherit"
            onClick={toggleTheme}
            startIcon={
              theme === "dark" ? <Brightness7Icon /> : <Brightness4Icon />
            }
          >
            {theme === "dark" ? "Light" : "Dark"}
          </Button>

          {/* Language toggle */}
          <Button
            color="inherit"
            onClick={handleLangToggle}
            startIcon={<TranslateIcon />}
          >
            {lang === "en" ? "EN" : "हिं"}
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
