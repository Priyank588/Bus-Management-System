import React, { useState, useEffect } from "react";
import {
  Box,
  Container,
  Typography,
  Button,
  Dialog,
  DialogContent,
  Alert,
  Snackbar,
  Paper,
  Grid,
  Card,
  CardContent,
  CardActions,
  Chip,
  IconButton,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import MapIcon from "@mui/icons-material/Map";
// Navbar rendered globally in App.jsx
import Sidebar from "../components/Layout/Sidebar";
import RouteForm from "../components/Forms/RouteForm";
import RouteMap from "../components/Maps/RouteMap";
import { api } from "../services/api";

const ManageRoutes = () => {
  const [routes, setRoutes] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [openMapDialog, setOpenMapDialog] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    try {
      const response = await api.get("/routes");
      setRoutes(response.data);
    } catch (error) {
      showSnackbar("Failed to fetch routes", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setSelectedRoute(null);
    setOpenDialog(true);
  };

  const handleEdit = (route) => {
    setSelectedRoute(route);
    setOpenDialog(true);
  };

  const handleDelete = async (routeId) => {
    if (window.confirm("Are you sure you want to delete this route?")) {
      try {
        await api.delete(`/routes/delete/${routeId}`);
        showSnackbar("Route deleted successfully", "success");
        fetchRoutes();
      } catch (error) {
        showSnackbar("Failed to delete route", "error");
      }
    }
  };

  const handleViewMap = (route) => {
    setSelectedRoute(route);
    setOpenMapDialog(true);
  };

  const handleFormSuccess = () => {
    setOpenDialog(false);
    showSnackbar(
      selectedRoute ? "Route updated successfully" : "Route added successfully",
      "success"
    );
    fetchRoutes();
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Box sx={{ display: "flex", flex: 1 }}>
        <Sidebar />
        <Box component="main" sx={{ flexGrow: 1, p: 3, bgcolor: "#f5f5f5" }}>
          <Container maxWidth="lg">
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mb={3}
            >
              <Box>
                <Typography variant="h4" gutterBottom fontWeight="bold">
                  Manage Routes
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Add, edit, or remove bus routes
                </Typography>
              </Box>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleAdd}
                size="large"
              >
                Add Route
              </Button>
            </Box>

            <Grid container spacing={3}>
              {routes.length === 0 ? (
                <Grid item xs={12}>
                  <Paper sx={{ p: 4, textAlign: "center" }}>
                    <Typography variant="h6" color="text.secondary">
                      No routes found. Click "Add Route" to create one.
                    </Typography>
                  </Paper>
                </Grid>
              ) : (
                routes.map((route) => (
                  <Grid item xs={12} md={6} lg={4} key={route._id}>
                    <Card elevation={3}>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          {route.routeName}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          gutterBottom
                        >
                          <strong>From:</strong>{" "}
                          {route.startLocation?.name || "N/A"}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          gutterBottom
                        >
                          <strong>To:</strong>{" "}
                          {route.endLocation?.name || "N/A"}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          gutterBottom
                        >
                          <strong>Stops:</strong>{" "}
                          {route.intermediateStops?.length || 0}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          gutterBottom
                        >
                          <strong>Timings:</strong> {route.departureTime} -{" "}
                          {route.arrivalTime}
                        </Typography>
                        <Box sx={{ mt: 2 }}>
                          {route.workingDays?.map((day) => (
                            <Chip
                              key={day}
                              label={day.substring(0, 3)}
                              size="small"
                              sx={{ mr: 0.5, mb: 0.5 }}
                            />
                          ))}
                        </Box>
                      </CardContent>
                      <CardActions
                        sx={{ justifyContent: "space-between", px: 2, pb: 2 }}
                      >
                        <Button
                          size="small"
                          startIcon={<MapIcon />}
                          onClick={() => handleViewMap(route)}
                        >
                          View Map
                        </Button>
                        <Box>
                          <IconButton
                            color="primary"
                            onClick={() => handleEdit(route)}
                            size="small"
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            color="error"
                            onClick={() => handleDelete(route._id)}
                            size="small"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      </CardActions>
                    </Card>
                  </Grid>
                ))
              )}
            </Grid>
          </Container>
        </Box>
      </Box>

      {/* Add/Edit Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogContent>
          <RouteForm
            route={selectedRoute}
            onSuccess={handleFormSuccess}
            onCancel={() => setOpenDialog(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Map Dialog */}
      <Dialog
        open={openMapDialog}
        onClose={() => setOpenMapDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogContent>
          <Typography variant="h6" gutterBottom>
            {selectedRoute?.routeName}
          </Typography>
          {selectedRoute && <RouteMap route={selectedRoute} />}
        </DialogContent>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ManageRoutes;
