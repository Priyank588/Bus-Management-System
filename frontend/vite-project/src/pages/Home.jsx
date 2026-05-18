import React from "react";
import { Box, Container, Typography, Button, Grid, Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();
  return (
    <Box sx={{ minHeight: "80vh", py: 6 }}>
      <Container maxWidth="md">
        <Paper sx={{ p: 4, borderRadius: 2 }} elevation={3}>
          <Typography variant="h3" gutterBottom fontWeight={700}>
            College Bus Management
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Welcome to the demo Bus Management system. Choose your role to sign
            in using demo credentials.
          </Typography>

          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <Button
                fullWidth
                variant="contained"
                onClick={() => navigate("/login/admin")}
              >
                Admin Login
              </Button>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Button
                fullWidth
                variant="contained"
                onClick={() => navigate("/login/student")}
              >
                Student Login
              </Button>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Button
                fullWidth
                variant="contained"
                onClick={() => navigate("/login/driver")}
              >
                Driver Login
              </Button>
            </Grid>
          </Grid>

          <Box sx={{ mt: 3 }}>
            <Button onClick={() => navigate("/tracking")} variant="outlined">
              View Live Tracking
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default Home;
