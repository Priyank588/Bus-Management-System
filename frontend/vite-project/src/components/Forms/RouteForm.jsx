import React, { useState, useEffect, useRef } from "react";
import { Autocomplete } from "@mui/material";
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  Chip,
  Stack,
  IconButton,
  CircularProgress,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import { api } from "../../services/api";
import { searchNominatim, forwardGeocodeSingle } from "../../services/osm";
import GoogleMaps from "../../services/googleMaps";

const RouteForm = ({ route, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    routeName: "",
    startLocation: { name: "", coordinates: { lat: "", lng: "" } },
    endLocation: { name: "", coordinates: { lat: "", lng: "" } },
    intermediateStops: [],
    workingDays: [],
    departureTime: "",
    arrivalTime: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [startSuggestions, setStartSuggestions] = useState([]);
  const [endSuggestions, setEndSuggestions] = useState([]);
  const [startLoading, setStartLoading] = useState(false);
  const [endLoading, setEndLoading] = useState(false);
  const startTimerRef = useRef(null);
  const endTimerRef = useRef(null);
  const [stopSuggestions, setStopSuggestions] = useState([]);
  const [stopLoading, setStopLoading] = useState([]);
  const stopTimersRef = useRef({});

  const weekDays = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

  useEffect(() => {
    // Try to load Google Maps API if a key is provided; fallback to OSM when not available
    const key =
      process.env.REACT_APP_GOOGLE_MAPS_API_KEY ||
      window?.REACT_APP_GOOGLE_MAPS_API_KEY;
    if (key) {
      GoogleMaps.load(key).catch((e) => {
        console.warn("Google Maps failed to load, falling back to OSM:", e);
      });
    }

    if (route) {
      setFormData({
        routeName: route.routeName || "",
        startLocation: route.startLocation || {
          name: "",
          coordinates: { lat: "", lng: "" },
        },
        endLocation: route.endLocation || {
          name: "",
          coordinates: { lat: "", lng: "" },
        },
        intermediateStops: route.intermediateStops || [],
        workingDays: route.workingDays || [],
        departureTime: route.departureTime || "",
        arrivalTime: route.arrivalTime || "",
      });
      setStopSuggestions((route.intermediateStops || []).map(() => []));
      setStopLoading((route.intermediateStops || []).map(() => false));
    }
  }, [route]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLocationChange = (type, field, value) => {
    if (field === "name") {
      setFormData({
        ...formData,
        [type]: {
          ...formData[type],
          name: value,
        },
      });
    } else if (field === "lat" || field === "lng") {
      setFormData({
        ...formData,
        [type]: {
          ...formData[type],
          coordinates: {
            ...formData[type].coordinates,
            [field]: value === "" ? "" : parseFloat(value) || "",
          },
        },
      });
    }
  };

  const handleDayToggle = (day) => {
    setFormData({
      ...formData,
      workingDays: formData.workingDays.includes(day)
        ? formData.workingDays.filter((d) => d !== day)
        : [...formData.workingDays, day],
    });
  };

  const addIntermediateStop = () => {
    setFormData({
      ...formData,
      intermediateStops: [
        ...formData.intermediateStops,
        {
          stopName: "",
          coordinates: { lat: "", lng: "" },
          arrivalTime: "",
          order: formData.intermediateStops.length + 1,
        },
      ],
    });
    setStopSuggestions((prev) => [...prev, []]);
    setStopLoading((prev) => [...prev, false]);
  };

  const removeIntermediateStop = (index) => {
    setFormData({
      ...formData,
      intermediateStops: formData.intermediateStops.filter(
        (_, i) => i !== index
      ),
    });
    setStopSuggestions((prev) => prev.filter((_, i) => i !== index));
    setStopLoading((prev) => prev.filter((_, i) => i !== index));
    if (stopTimersRef.current[index]) {
      clearTimeout(stopTimersRef.current[index]);
      delete stopTimersRef.current[index];
    }
  };

  const handleStopChange = (index, field, value) => {
    const stops = [...formData.intermediateStops];
    if (field === "stopName" || field === "arrivalTime") {
      stops[index][field] = value;
    } else {
      stops[index].coordinates[field] = parseFloat(value) || "";
    }
    setFormData({ ...formData, intermediateStops: stops });
  };

  const searchStops = async (query, index) => {
    if (!query) {
      setStopSuggestions((prev) => {
        const next = [...prev];
        next[index] = [];
        return next;
      });
      return;
    }

    setStopLoading((prev) => {
      const next = [...prev];
      next[index] = true;
      return next;
    });

    try {
      // Prefer Google Places autocomplete when available
      if (GoogleMaps.isLoaded()) {
        const preds = await GoogleMaps.autocompletePredictions(query, {
          componentRestrictions: { country: "in" },
        });
        const mapped = (preds || []).map((p) => ({
          display_name: p.description,
          place_id: p.place_id,
        }));
        setStopSuggestions((prev) => {
          const next = [...prev];
          next[index] = mapped || [];
          return next;
        });
      } else {
        const q = `${query}, Bhopal, Madhya Pradesh, India`;
        const data = await searchNominatim(q, {
          limit: 8,
          countrycodes: "IN",
        });
        setStopSuggestions((prev) => {
          const next = [...prev];
          next[index] = data || [];
          return next;
        });
      }
    } catch (e) {
      console.error("Search error:", e);
      setStopSuggestions((prev) => {
        const next = [...prev];
        next[index] = [];
        return next;
      });
    } finally {
      setStopLoading((prev) => {
        const next = [...prev];
        next[index] = false;
        return next;
      });
    }
  };

  useEffect(() => {
    return () => {
      if (startTimerRef.current) clearTimeout(startTimerRef.current);
      if (endTimerRef.current) clearTimeout(endTimerRef.current);
      Object.values(stopTimersRef.current).forEach((t) => clearTimeout(t));
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (route) {
        await api.put(`/routes/update/${route._id}`, formData);
      } else {
        await api.post("/routes/add", formData);
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save route");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        {route ? "Edit Route" : "Add New Route"}
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <TextField
        fullWidth
        label="Route Name"
        name="routeName"
        value={formData.routeName}
        onChange={handleChange}
        required
        margin="normal"
      />

      <Typography variant="subtitle1" sx={{ mt: 2 }}>
        Start Location
      </Typography>
      <Autocomplete
        freeSolo
        options={startSuggestions}
        loading={startLoading}
        getOptionLabel={(option) => {
          if (!option) return "";
          if (typeof option === "string") return option;
          return (
            option.display_name ||
            option.address?.name ||
            String(option.lat + ", " + option.lon) ||
            ""
          );
        }}
        isOptionEqualToValue={(option, value) => {
          if (!option || !value) return false;
          // compare by place_id when available, otherwise by display_name
          if (option.place_id && value.place_id)
            return option.place_id === value.place_id;
          return (
            (option.display_name || option.address?.name) ===
            (value.display_name || value.address?.name || value)
          );
        }}
        inputValue={formData.startLocation.name}
        onInputChange={(e, value, reason) => {
          handleLocationChange("startLocation", "name", value);
          if (startTimerRef.current) clearTimeout(startTimerRef.current);
          if (!value) {
            setStartSuggestions([]);
            setStartLoading(false);
            return;
          }
          setStartLoading(true);
          startTimerRef.current = setTimeout(async () => {
            try {
              // If Google Maps is available, use Places autocomplete
              if (GoogleMaps.isLoaded()) {
                const preds = await GoogleMaps.autocompletePredictions(value, {
                  componentRestrictions: { country: "in" },
                });
                const mapped = (preds || []).map((p) => ({
                  display_name: p.description,
                  place_id: p.place_id,
                }));
                setStartSuggestions(mapped);
              } else {
                const q = `${value}, Bhopal, Madhya Pradesh, India`;
                const data = await searchNominatim(q, {
                  limit: 8,
                  countrycodes: "IN",
                });
                setStartSuggestions(data || []);
              }
            } catch (e) {
              console.error("Search error:", e);
              setStartSuggestions([]);
            } finally {
              setStartLoading(false);
            }
          }, 500); // Increased debounce to 500ms
        }}
        onChange={(e, value) => {
          if (!value) return;

          const applyResult = (res) => {
            if (!res) return;
            const lat = parseFloat(res.lat);
            const lon = parseFloat(res.lon);

            setFormData((prev) => ({
              ...prev,
              startLocation: {
                name: res.display_name || `${res.lat}, ${res.lon}`,
                coordinates: {
                  lat: lat,
                  lng: lon,
                },
              },
            }));
          };

          if (typeof value === "string") {
            (async () => {
              try {
                if (GoogleMaps.isLoaded()) {
                  const details = await GoogleMaps.geocodeAddress(
                    `${value}, Bhopal, Madhya Pradesh, India`
                  );
                  applyResult(details || null);
                } else {
                  const q = `${value}, Bhopal, Madhya Pradesh, India`;
                  const res = await forwardGeocodeSingle(q, {
                    countrycodes: "IN",
                  });
                  applyResult(res);
                }
              } catch (e) {
                console.error("Geocode error:", e);
              }
            })();
          } else if (value.place_id) {
            // Google place selection
            (async () => {
              try {
                const details = await GoogleMaps.getPlaceDetails(
                  value.place_id
                );
                applyResult(details || null);
              } catch (e) {
                console.error("Place details error", e);
              }
            })();
          } else if (value.lat && value.lon) {
            applyResult(value);
          }
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            label="Start Location Name"
            required
            margin="normal"
            fullWidth
            InputProps={{
              ...params.InputProps,
              endAdornment: (
                <>
                  {startLoading ? (
                    <CircularProgress color="inherit" size={20} />
                  ) : null}
                  {params.InputProps.endAdornment}
                </>
              ),
            }}
          />
        )}
      />
      <Box sx={{ display: "flex", gap: 2 }}>
        <TextField
          fullWidth
          label="Latitude"
          type="number"
          value={formData.startLocation.coordinates.lat}
          onChange={(e) =>
            handleLocationChange("startLocation", "lat", e.target.value)
          }
          required
          margin="normal"
          inputProps={{ step: "any" }}
        />
        <TextField
          fullWidth
          label="Longitude"
          type="number"
          value={formData.startLocation.coordinates.lng}
          onChange={(e) =>
            handleLocationChange("startLocation", "lng", e.target.value)
          }
          required
          margin="normal"
          inputProps={{ step: "any" }}
        />
      </Box>

      <Typography variant="subtitle1" sx={{ mt: 2 }}>
        End Location
      </Typography>
      <Autocomplete
        freeSolo
        options={endSuggestions}
        loading={endLoading}
        getOptionLabel={(option) => {
          if (!option) return "";
          if (typeof option === "string") return option;
          return (
            option.display_name ||
            option.address?.name ||
            String(option.lat + ", " + option.lon) ||
            ""
          );
        }}
        isOptionEqualToValue={(option, value) => {
          if (!option || !value) return false;
          if (option.place_id && value.place_id)
            return option.place_id === value.place_id;
          return (
            (option.display_name || option.address?.name) ===
            (value.display_name || value.address?.name || value)
          );
        }}
        inputValue={formData.endLocation.name}
        onInputChange={(e, value, reason) => {
          handleLocationChange("endLocation", "name", value);
          if (endTimerRef.current) clearTimeout(endTimerRef.current);
          if (!value) {
            setEndSuggestions([]);
            setEndLoading(false);
            return;
          }
          setEndLoading(true);
          endTimerRef.current = setTimeout(async () => {
            try {
              if (GoogleMaps.isLoaded()) {
                const preds = await GoogleMaps.autocompletePredictions(value, {
                  componentRestrictions: { country: "in" },
                });
                const mapped = (preds || []).map((p) => ({
                  display_name: p.description,
                  place_id: p.place_id,
                }));
                setEndSuggestions(mapped);
              } else {
                const q = `${value}, Bhopal, Madhya Pradesh, India`;
                const data = await searchNominatim(q, {
                  limit: 8,
                  countrycodes: "IN",
                });
                setEndSuggestions(data || []);
              }
            } catch (e) {
              console.error("Search error:", e);
              setEndSuggestions([]);
            } finally {
              setEndLoading(false);
            }
          }, 500); // Increased debounce to 500ms
        }}
        onChange={(e, value) => {
          if (!value) return;

          const applyResult = (res) => {
            if (!res) return;
            const lat = parseFloat(res.lat);
            const lon = parseFloat(res.lon);

            setFormData((prev) => ({
              ...prev,
              endLocation: {
                name: res.display_name || `${res.lat}, ${res.lon}`,
                coordinates: {
                  lat: lat,
                  lng: lon,
                },
              },
            }));
          };

          if (typeof value === "string") {
            (async () => {
              try {
                const q = `${value}, Bhopal, Madhya Pradesh, India`;
                const res = await forwardGeocodeSingle(q, {
                  countrycodes: "IN",
                });
                applyResult(res);
              } catch (e) {
                console.error("Geocode error:", e);
              }
            })();
          } else if (value.lat && value.lon) {
            applyResult(value);
          }
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            label="End Location Name"
            required
            margin="normal"
            fullWidth
            InputProps={{
              ...params.InputProps,
              endAdornment: (
                <>
                  {endLoading ? (
                    <CircularProgress color="inherit" size={20} />
                  ) : null}
                  {params.InputProps.endAdornment}
                </>
              ),
            }}
          />
        )}
      />
      <Box sx={{ display: "flex", gap: 2 }}>
        <TextField
          fullWidth
          label="Latitude"
          type="number"
          value={formData.endLocation.coordinates.lat}
          onChange={(e) =>
            handleLocationChange("endLocation", "lat", e.target.value)
          }
          required
          margin="normal"
          inputProps={{ step: "any" }}
        />
        <TextField
          fullWidth
          label="Longitude"
          type="number"
          value={formData.endLocation.coordinates.lng}
          onChange={(e) =>
            handleLocationChange("endLocation", "lng", e.target.value)
          }
          required
          margin="normal"
          inputProps={{ step: "any" }}
        />
      </Box>

      <Typography variant="subtitle1" sx={{ mt: 2 }}>
        Intermediate Stops
      </Typography>
      {formData.intermediateStops.map((stop, index) => (
        <Box
          key={index}
          sx={{ border: "1px solid #ddd", p: 2, borderRadius: 1, mb: 2 }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 1,
            }}
          >
            <Typography variant="body2">Stop {index + 1}</Typography>
            <IconButton
              onClick={() => removeIntermediateStop(index)}
              color="error"
              size="small"
            >
              <DeleteIcon />
            </IconButton>
          </Box>
          <Autocomplete
            freeSolo
            options={stopSuggestions[index] || []}
            loading={stopLoading[index]}
            getOptionLabel={(option) => {
              if (!option) return "";
              if (typeof option === "string") return option;
              return (
                option.display_name ||
                option.address?.name ||
                String(option.lat + ", " + option.lon) ||
                ""
              );
            }}
            isOptionEqualToValue={(option, value) => {
              if (!option || !value) return false;
              if (option.place_id && value.place_id)
                return option.place_id === value.place_id;
              return (
                (option.display_name || option.address?.name) ===
                (value.display_name || value.address?.name || value)
              );
            }}
            inputValue={stop.stopName}
            onInputChange={(e, value) => {
              handleStopChange(index, "stopName", value);
              if (stopTimersRef.current[index])
                clearTimeout(stopTimersRef.current[index]);
              if (!value) {
                setStopSuggestions((prev) => {
                  const next = [...prev];
                  next[index] = [];
                  return next;
                });
                setStopLoading((prev) => {
                  const next = [...prev];
                  next[index] = false;
                  return next;
                });
                return;
              }
              stopTimersRef.current[index] = setTimeout(
                () => searchStops(value, index),
                500 // Increased debounce to 500ms
              );
            }}
            onChange={(e, value) => {
              if (!value) return;

              const applyResult = (res) => {
                if (!res) return;

                setFormData((prev) => {
                  const stops = [...prev.intermediateStops];
                  stops[index] = {
                    ...stops[index],
                    stopName: res.display_name || `${res.lat}, ${res.lon}`,
                    coordinates: {
                      lat: parseFloat(res.lat),
                      lng: parseFloat(res.lon),
                    },
                  };
                  return { ...prev, intermediateStops: stops };
                });
              };

              if (typeof value === "string") {
                (async () => {
                  try {
                    if (GoogleMaps.isLoaded()) {
                      const details = await GoogleMaps.geocodeAddress(
                        `${value}, Bhopal, Madhya Pradesh, India`
                      );
                      applyResult(details || null);
                    } else {
                      const q = `${value}, Bhopal, Madhya Pradesh, India`;
                      const res = await forwardGeocodeSingle(q, {
                        countrycodes: "IN",
                      });
                      applyResult(res);
                    }
                  } catch (e) {
                    console.error("Geocode error:", e);
                  }
                })();
              } else if (value.place_id) {
                (async () => {
                  try {
                    const details = await GoogleMaps.getPlaceDetails(
                      value.place_id
                    );
                    applyResult(details || null);
                  } catch (e) {
                    console.error("Place details error", e);
                  }
                })();
              } else if (value.lat && value.lon) {
                applyResult(value);
              }
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Stop Name"
                margin="dense"
                fullWidth
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {stopLoading[index] ? (
                        <CircularProgress color="inherit" size={20} />
                      ) : null}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
          />
          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField
              fullWidth
              label="Latitude"
              type="number"
              value={stop.coordinates.lat}
              onChange={(e) => handleStopChange(index, "lat", e.target.value)}
              margin="dense"
              inputProps={{ step: "any" }}
            />
            <TextField
              fullWidth
              label="Longitude"
              type="number"
              value={stop.coordinates.lng}
              onChange={(e) => handleStopChange(index, "lng", e.target.value)}
              margin="dense"
              inputProps={{ step: "any" }}
            />
          </Box>
          <TextField
            fullWidth
            label="Arrival Time"
            type="time"
            value={stop.arrivalTime}
            onChange={(e) =>
              handleStopChange(index, "arrivalTime", e.target.value)
            }
            margin="dense"
            InputLabelProps={{ shrink: true }}
          />
        </Box>
      ))}
      <Button
        startIcon={<AddIcon />}
        onClick={addIntermediateStop}
        variant="outlined"
        fullWidth
        sx={{ mb: 2 }}
      >
        Add Intermediate Stop
      </Button>

      <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>
        Working Days
      </Typography>
      <Stack direction="row" spacing={1} flexWrap="wrap">
        {weekDays.map((day) => (
          <Chip
            key={day}
            label={day}
            onClick={() => handleDayToggle(day)}
            color={formData.workingDays.includes(day) ? "primary" : "default"}
            sx={{ mb: 1 }}
          />
        ))}
      </Stack>

      <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
        <TextField
          fullWidth
          label="Departure Time"
          name="departureTime"
          type="time"
          value={formData.departureTime}
          onChange={handleChange}
          required
          margin="normal"
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          fullWidth
          label="Arrival Time"
          name="arrivalTime"
          type="time"
          value={formData.arrivalTime}
          onChange={handleChange}
          required
          margin="normal"
          InputLabelProps={{ shrink: true }}
        />
      </Box>

      <Box sx={{ mt: 3, display: "flex", gap: 2 }}>
        <Button type="submit" variant="contained" disabled={loading} fullWidth>
          {loading ? "Saving..." : route ? "Update Route" : "Add Route"}
        </Button>
        {onCancel && (
          <Button variant="outlined" onClick={onCancel} fullWidth>
            Cancel
          </Button>
        )}
      </Box>
    </Box>
  );
};

export default RouteForm;
