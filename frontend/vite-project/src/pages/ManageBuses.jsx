import React, { useState, useEffect } from "react";
import {
  Button,
  Dialog,
  DialogContent,
  Alert,
  Snackbar,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import PageShell from "../components/ui/PageShell";
import AnimatedCard from "../components/ui/AnimatedCard";
import BusTable from "../components/Tables/BusTable";
import BusForm from "../components/Forms/BusForm";
import { api } from "../services/api";

const ManageBuses = () => {
  const [buses, setBuses] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedBus, setSelectedBus] = useState(null);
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
    } catch {
      showSnackbar("Failed to fetch buses", "error");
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
    } catch {
      showSnackbar("Failed to delete bus", "error");
    }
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

  return (
    <PageShell
      title="Manage Buses"
      subtitle="Add, edit, or remove buses from your fleet"
      action={
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleAdd} size="large">
          Add Bus
        </Button>
      }
    >
      <AnimatedCard delay={0.1} sx={{ p: 0, overflow: "hidden" }}>
        <BusTable
          buses={buses}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onView={() => {}}
        />
      </AnimatedCard>

      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogContent sx={{ p: 3 }}>
          <BusForm
            bus={selectedBus}
            onSuccess={handleFormSuccess}
            onCancel={() => setOpenDialog(false)}
          />
        </DialogContent>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={snackbar.severity} variant="filled" sx={{ borderRadius: 2 }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </PageShell>
  );
};

export default ManageBuses;
