import React from "react";
import { Box, Typography, CardContent, alpha } from "@mui/material";
import AnimatedCard from "./AnimatedCard";

const GRADIENTS = {
  primary: ["#4f46e5", "#7c3aed"],
  success: ["#059669", "#10b981"],
  warning: ["#d97706", "#f59e0b"],
  error: ["#dc2626", "#f87171"],
  info: ["#2563eb", "#06b6d4"],
};

const StatCard = ({ title, value, icon, color = "primary", delay = 0 }) => {
  const [c1, c2] = GRADIENTS[color] || GRADIENTS.primary;

  return (
    <AnimatedCard delay={delay} sx={{ height: "100%" }}>
      <CardContent sx={{ p: 2.5 }}>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              {title}
            </Typography>
            <Typography
              variant="h4"
              fontWeight={800}
              sx={{
                mt: 0.5,
                background: `linear-gradient(135deg, ${c1}, ${c2})`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              {value}
            </Typography>
          </Box>
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: 3,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: `linear-gradient(135deg, ${alpha(c1, 0.15)}, ${alpha(c2, 0.25)})`,
              color: c1,
              "& svg": { fontSize: 28 },
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </AnimatedCard>
  );
};

export default StatCard;
