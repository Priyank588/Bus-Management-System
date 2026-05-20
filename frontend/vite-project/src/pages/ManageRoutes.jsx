import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogContent,
  Alert,
  Snackbar,
  Grid,
  CardContent,
  CardActions,
  Chip,
  IconButton,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import MapIcon from "@mui/icons-material/Map";
import PageShell from "../components/ui/PageShell";
import AnimatedCard from "../components/ui/AnimatedCard";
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
    <PageShell
      title="Manage Routes"
      subtitle="Plan bus routes, stops, and view on map"
      action={
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleAdd} size="large">
          Add Route
        </Button>
      }
    >
      <Grid container spacing={3}>
        {routes.length === 0 ? (
          <Grid item xs={12}>
            <AnimatedCard sx={{ p: 4, textAlign: "center" }}>
              <Typography variant="h6" color="text.secondary">
                No routes yet. Click Add Route to create one.
              </Typography>
            </AnimatedCard>
          </Grid>
        ) : (
          routes.map((route, i) => (
            <Grid item xs={12} md={6} lg={4} key={route._id}>
              <AnimatedCard delay={i * 0.05} sx={{ height: "100%" }}>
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
              </AnimatedCard>
            </Grid>
          ))
        )}
      </Grid>

      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogContent sx={{ p: 3 }}>
          <RouteForm
            route={selectedRoute}
            onSuccess={handleFormSuccess}
            onCancel={() => setOpenDialog(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog
        open={openMapDialog}
        onClose={() => setOpenMapDialog(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogContent sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            {selectedRoute?.routeName}
          </Typography>
          {selectedRoute && <RouteMap route={selectedRoute} />}
        </DialogContent>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={snackbar.severity} variant="filled" sx={{ borderRadius: 2 }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </PageShell>
  );
};

export default ManageRoutes;
