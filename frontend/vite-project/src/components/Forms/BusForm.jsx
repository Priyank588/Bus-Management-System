import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  MenuItem,
  Typography,
  Alert
} from '@mui/material';
import { api } from '../../services/api';

const BusForm = ({ bus, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    busNumber: '',
    busName: '',
    totalSeats: '',
    assignedDriver: '',
    assignedRoute: ''
  });
  const [drivers, setDrivers] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDriversAndRoutes();
    if (bus) {
      setFormData({
        busNumber: bus.busNumber || '',
        busName: bus.busName || '',
        totalSeats: bus.totalSeats || '',
        assignedDriver: bus.assignedDriver?._id || '',
        assignedRoute: bus.assignedRoute?._id || ''
      });
    }
  }, [bus]);

  const fetchDriversAndRoutes = async () => {
    try {
      const [driversRes, routesRes] = await Promise.all([
        api.get('/drivers'),
        api.get('/routes')
      ]);
      setDrivers(driversRes.data);
      setRoutes(routesRes.data);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (bus) {
        await api.put(`/bus/update/${bus._id}`, formData);
      } else {
        await api.post('/bus/add', formData);
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save bus');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        {bus ? 'Edit Bus' : 'Add New Bus'}
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TextField
        fullPAContinueWidth
label="Bus Number"
name="busNumber"
value={formData.busNumber}
onChange={handleChange}
required
margin="normal"
/>
  <TextField
    fullWidth
    label="Bus Name/Type"
    name="busName"
    value={formData.busName}
    onChange={handleChange}
    required
    margin="normal"
  />

  <TextField
    fullWidth
    label="Total Seats"
    name="totalSeats"
    type="number"
    value={formData.totalSeats}
    onChange={handleChange}
    required
    margin="normal"
  />

  <TextField
    fullWidth
    select
    label="Assigned Driver"
    name="assignedDriver"
    value={formData.assignedDriver}
    onChange={handleChange}
    margin="normal"
  >
    <MenuItem value="">None</MenuItem>
    {drivers.map((driver) => (
      <MenuItem key={driver._id} value={driver._id}>
        {driver.name} - {driver.licenseNumber}
      </MenuItem>
    ))}
  </TextField>

  <TextField
    fullWidth
    select
    label="Assigned Route"
    name="assignedRoute"
    value={formData.assignedRoute}
    onChange={handleChange}
    margin="normal"
  >
    <MenuItem value="">None</MenuItem>
    {routes.map((route) => (
      <MenuItem key={route._id} value={route._id}>
        {route.routeName}
      </MenuItem>
    ))}
  </TextField>

  <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
    <Button
      type="submit"
      variant="contained"
      disabled={loading}
      fullWidth
    >
      {loading ? 'Saving...' : bus ? 'Update Bus' : 'Add Bus'}
    </Button>
    {onCancel && (
      <Button
        variant="outlined"
        onClick={onCancel}
        fullWidth
      >
        Cancel
      </Button>
    )}
  </Box>
</Box>
);
};
export default BusForm;