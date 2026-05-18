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
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
// Navbar rendered globally in App.jsx
import Sidebar from "../components/Layout/Sidebar";
import BusTable from "../components/Tables/BusTable";
import BusForm from "../components/Forms/BusForm";
import { api } from "../services/api";

const ManageBuses = () => {
  const [buses, setBuses] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedBus, setSelectedBus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    fetchBuses();
  }, []);

  const fetchBuses = async () => {
    try {
      const response = await api.get("/bus");
      setBuses(response.data);
    } catch (error) {
      showSnackbar("Failed to fetch buses", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setSelectedBus(null);
    setOpenDialog(true);
  };

  const handleEdit = (bus) => {
    setSelectedBus(bus);
    setOpenDialog(true);
  };

  const handleDelete = async (busId) => {
    try {
      await api.delete(`/bus/delete/${busId}`);
      showSnackbar("Bus deleted successfully", "success");
      fetchBuses();
    } catch (error) {
      showSnackbar("Failed to delete bus", "error");
    }
  };

  const handleView = (bus) => {
    // Implement view functionality
    console.log("View bus:", bus);
  };

  const handleFormSuccess = () => {
    setOpenDialog(false);
    showSnackbar(
      selectedBus ? "Bus updated successfully" : "Bus added successfully",
      "success"
    );
    fetchBuses();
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
                  Manage Buses
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Add, edit, or remove buses from the system
                </Typography>
              </Box>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleAdd}
                size="large"
              >
                Add Bus
              </Button>
            </Box>
            <BusTable
              buses={buses}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onView={handleView}
            />
          </Container>
        </Box>
      </Box>

      {/* Add/Edit Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogContent>
          <BusForm
            bus={selectedBus}
            onSuccess={handleFormSuccess}
            onCancel={() => setOpenDialog(false)}
          />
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
export default ManageBuses;
