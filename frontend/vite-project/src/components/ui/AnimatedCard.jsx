import React from "react";
import { Card } from "@mui/material";
import { motion } from "framer-motion";

const MotionCard = motion(Card);

const AnimatedCard = ({ children, delay = 0, hover = true, sx = {}, ...props }) => (
  <MotionCard
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
    whileHover={hover ? { y: -4, transition: { duration: 0.2 } } : undefined}
    sx={{
      overflow: "hidden",
      ...sx,
    }}
    {...props}
  >
    {children}
  </MotionCard>
);

export default AnimatedCard;
