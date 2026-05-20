import React from "react";
import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";

const PageHeader = ({ title, subtitle, action }) => (
  <Box
    sx={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      flexWrap: "wrap",
      gap: 2,
      mb: 3,
    }}
  >
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Typography
        variant="h4"
        fontWeight={800}
        sx={{
          background: "linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
          {subtitle}
        </Typography>
      )}
    </motion.div>
    {action && (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.15 }}
      >
        {action}
      </motion.div>
    )}
  </Box>
);

export default PageHeader;
