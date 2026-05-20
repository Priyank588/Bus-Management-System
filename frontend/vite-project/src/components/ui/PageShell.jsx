import React from "react";
import { Box, Container } from "@mui/material";
import Sidebar from "../Layout/Sidebar";
import PageTransition from "./PageTransition";
import PageHeader from "./PageHeader";

/**
 * Standard admin/dashboard layout: sidebar + animated content area.
 */
const PageShell = ({
  title,
  subtitle,
  action,
  children,
  maxWidth = "lg",
  withSidebar = true,
}) => (
  <Box sx={{ display: "flex", minHeight: "calc(100vh - 64px)" }}>
    {withSidebar && <Sidebar />}
    <Box
      component="main"
      sx={{
        flexGrow: 1,
        ml: withSidebar ? { xs: 0, md: "240px" } : 0,
        p: { xs: 2, md: 3 },
        width: withSidebar ? { xs: "100%", md: "calc(100% - 240px)" } : "100%",
      }}
    >
      <Container maxWidth={maxWidth} disableGutters>
        <PageTransition>
          {(title || subtitle || action) && (
            <PageHeader title={title} subtitle={subtitle} action={action} />
          )}
          {children}
        </PageTransition>
      </Container>
    </Box>
  </Box>
);

export default PageShell;
