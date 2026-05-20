import { createTheme, alpha } from "@mui/material/styles";

const brand = {
  primary: "#4f46e5",
  primaryLight: "#818cf8",
  primaryDark: "#3730a3",
  secondary: "#06b6d4",
  accent: "#8b5cf6",
};

export function createAppTheme(mode = "light") {
  const isDark = mode === "dark";

  return createTheme({
    palette: {
      mode,
      primary: {
        main: brand.primary,
        light: brand.primaryLight,
        dark: brand.primaryDark,
        contrastText: "#fff",
      },
      secondary: {
        main: brand.secondary,
        contrastText: "#fff",
      },
      background: {
        default: isDark ? "#0b1020" : "#f4f6fc",
        paper: isDark ? "#141b2d" : "#ffffff",
      },
      text: {
        primary: isDark ? "#f1f5f9" : "#0f172a",
        secondary: isDark ? "#94a3b8" : "#64748b",
      },
      divider: isDark ? alpha("#fff", 0.08) : alpha("#0f172a", 0.08),
      success: { main: "#10b981" },
      warning: { main: "#f59e0b" },
      error: { main: "#ef4444" },
      info: { main: "#3b82f6" },
    },
    typography: {
      fontFamily: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
      h4: { fontWeight: 800, letterSpacing: "-0.02em" },
      h5: { fontWeight: 700, letterSpacing: "-0.01em" },
      h6: { fontWeight: 700 },
      button: { textTransform: "none", fontWeight: 600 },
    },
    shape: { borderRadius: 14 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundImage: isDark
              ? "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(79,70,229,0.25), transparent), radial-gradient(ellipse 60% 40% at 100% 0%, rgba(6,182,212,0.12), transparent)"
              : "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(79,70,229,0.08), transparent), radial-gradient(ellipse 60% 40% at 100% 0%, rgba(6,182,212,0.06), transparent)",
            backgroundAttachment: "fixed",
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            padding: "10px 22px",
            boxShadow: "none",
          },
          containedPrimary: {
            background: `linear-gradient(135deg, ${brand.primary} 0%, ${brand.accent} 100%)`,
            "&:hover": {
              background: `linear-gradient(135deg, ${brand.primaryDark} 0%, ${brand.primary} 100%)`,
              boxShadow: `0 8px 24px ${alpha(brand.primary, 0.35)}`,
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            border: isDark
              ? `1px solid ${alpha("#fff", 0.06)}`
              : `1px solid ${alpha("#0f172a", 0.06)}`,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 18,
            border: isDark
              ? `1px solid ${alpha("#fff", 0.06)}`
              : `1px solid ${alpha("#0f172a", 0.06)}`,
            boxShadow: isDark
              ? "0 4px 24px rgba(0,0,0,0.4)"
              : "0 4px 24px rgba(15,23,42,0.06)",
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            "& .MuiOutlinedInput-root": { borderRadius: 12 },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: { borderRadius: 20 },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            fontWeight: 700,
            backgroundColor: isDark ? alpha("#fff", 0.04) : alpha(brand.primary, 0.04),
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 600, borderRadius: 10 },
        },
      },
    },
  });
}

export default createAppTheme;
