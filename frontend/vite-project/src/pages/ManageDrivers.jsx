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
import DriverTable from "../components/Tables/DriverTable";
import DriverForm from "../components/Forms/DriverForm";
import { api } from "../services/api";

const ManageDrivers = () => {
  const [drivers, setDrivers] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    try {
      const response = await api.get("/drivers");
      setDrivers(response.data);
    } catch (error) {
      showSnackbar("Failed to fetch drivers", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setSelectedDriver(null);
    setOpenDialog(true);
  };

  const handleEdit = (driver) => {
    setSelectedDriver(driver);
    setOpenDialog(true);
  };

  const handleDelete = async (driverId) => {
    try {
      await api.delete(`/drivers/delete/${driverId}`);
      showSnackbar("Driver deleted successfully", "success");
      fetchDrivers();
    } catch (error) {
      showSnackbar("Failed to delete driver", "error");
    }
  };

  const handleFormSuccess = () => {
    setOpenDialog(false);
    showSnackbar(
      selectedDriver
        ? "Driver updated successfully"
        : "Driver added successfully",
      "success"
    );
    fetchDrivers();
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
                  Manage Drivers
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Add, edit, or remove drivers from the system
                </Typography>
              </Box>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleAdd}
                size="large"
              >
                Add Driver
              </Button>
            </Box>

            <DriverTable
              drivers={drivers}
              onEdit={handleEdit}
              onDelete={handleDelete}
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
          <DriverForm
            driver={selectedDriver}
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

export default ManageDrivers;
