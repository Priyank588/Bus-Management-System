import React, { useState, useEffect } from "react";
import { Button, Dialog, DialogContent, Alert, Snackbar } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import PageShell from "../components/ui/PageShell";
import AnimatedCard from "../components/ui/AnimatedCard";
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
    <PageShell
      title="Manage Drivers"
      subtitle="Add, edit, or remove drivers from the system"
      action={
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleAdd} size="large">
          Add Driver
        </Button>
      }
    >
      <AnimatedCard delay={0.1} sx={{ overflow: "hidden" }}>
        <DriverTable drivers={drivers} onEdit={handleEdit} onDelete={handleDelete} />
      </AnimatedCard>

      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogContent sx={{ p: 3 }}>
          <DriverForm
            driver={selectedDriver}
            onSuccess={handleFormSuccess}
            onCancel={() => setOpenDialog(false)}
          />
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

export default ManageDrivers;
