import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  List,
  ListItemButton,
  ListItemText,
  TextField,
  Button,
  Alert,
  Chip,
  Stack,
  CircularProgress,
} from "@mui/material";
import PageShell from "../components/ui/PageShell";
import AnimatedCard from "../components/ui/AnimatedCard";
import PlacePinMap from "../components/Maps/PlacePinMap";
import {
  getAllPlaces,
  pinPlace,
  importPlacesJson,
  collectFromRoutes,
  syncRoutesFromPlaces,
} from "../services/placesApi";

const ManagePlaces = () => {
  const [places, setPlaces] = useState([]);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("needs-pinning");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadPlaces = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAllPlaces(filter);
      setPlaces(data);
    } catch (e) {
      setError(e.response?.data?.message || "Failed to load places");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlaces();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const filtered = places.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSavePin = async (lat, lng) => {
    if (!selected?._id) return;
    setSaving(true);
    setError("");
    try {
      const updated = await pinPlace(selected._id, lat, lng);
      setSelected(updated);
      setMessage(`Pinned: ${updated.name}`);
      await loadPlaces();
    } catch (e) {
      setError(e.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const runAction = async (fn, successMsg) => {
    setError("");
    setMessage("");
    try {
      const res = await fn();
      setMessage(successMsg || res.data?.message || "Done");
      await loadPlaces();
    } catch (e) {
      setError(e.response?.data?.message || "Action failed");
    }
  };

  return (
    <PageShell
      title="Manage Places"
      subtitle="Pin each local bus stop on the map for accurate coordinates"
      maxWidth="xl"
    >
          {message && (
            <Alert severity="success" sx={{ mb: 2 }} onClose={() => setMessage("")}>
              {message}
            </Alert>
          )}
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
              {error}
            </Alert>
          )}

          <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: "wrap" }}>
            <Button
              variant="outlined"
              onClick={() => runAction(importPlacesJson, "Imported place names from JSON")}
            >
              Import from places.json
            </Button>
            <Button
              variant="outlined"
              onClick={() =>
                runAction(collectFromRoutes, "Collected names from your routes")
              }
            >
              Collect names from routes
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={() =>
                runAction(
                  syncRoutesFromPlaces,
                  "Updated all routes with pinned coordinates"
                )
              }
            >
              Sync routes from pinned places
            </Button>
          </Stack>

          <Box sx={{ display: "flex", gap: 2, flexWrap: { xs: "wrap", md: "nowrap" } }}>
            <AnimatedCard delay={0.1} sx={{ width: { xs: "100%", md: 360 }, maxHeight: 640, overflow: "auto", p: 1 }}>
              <Stack direction="row" spacing={1} sx={{ p: 1, flexWrap: "wrap" }}>
                <Chip
                  label="Needs pinning"
                  color={filter === "needs-pinning" ? "primary" : "default"}
                  onClick={() => setFilter("needs-pinning")}
                  size="small"
                />
                <Chip
                  label="Pinned"
                  color={filter === "pinned" ? "primary" : "default"}
                  onClick={() => setFilter("pinned")}
                  size="small"
                />
                <Chip
                  label="All"
                  color={filter === "all" ? "primary" : "default"}
                  onClick={() => setFilter("all")}
                  size="small"
                />
              </Stack>
              <TextField
                size="small"
                fullWidth
                placeholder="Search place…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ px: 1, pb: 1 }}
              />
              {loading ? (
                <Box sx={{ p: 3, textAlign: "center" }}>
                  <CircularProgress size={28} />
                </Box>
              ) : (
                <List dense>
                  {filtered.map((p) => (
                    <ListItemButton
                      key={p._id}
                      selected={selected?._id === p._id}
                      onClick={() => setSelected(p)}
                    >
                      <ListItemText
                        primary={p.name}
                        secondary={
                          p.hasCoordinates
                            ? `${Number(p.lat).toFixed(5)}, ${Number(p.lon).toFixed(5)}`
                            : "Not pinned yet"
                        }
                      />
                      {p.hasCoordinates ? (
                        <Chip label="OK" color="success" size="small" />
                      ) : (
                        <Chip label="Pin" color="warning" size="small" />
                      )}
                    </ListItemButton>
                  ))}
                </List>
              )}
            </AnimatedCard>

            <AnimatedCard delay={0.15} sx={{ flex: 1, p: 2, minWidth: 280 }}>
              {selected ? (
                <PlacePinMap
                  placeName={selected.name}
                  initialLat={selected.lat}
                  initialLng={selected.lon}
                  onSave={handleSavePin}
                  saving={saving}
                />
              ) : (
                <Typography color="text.secondary" sx={{ py: 8, textAlign: "center" }}>
                  Select a place from the list, then click the map to set its exact location.
                </Typography>
              )}
            </AnimatedCard>
          </Box>
    </PageShell>
  );
};

export default ManagePlaces;
