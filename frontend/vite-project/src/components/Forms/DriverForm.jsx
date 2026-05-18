import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert
} from '@mui/material';
import { api } from '../../services/api';

const DriverForm = ({ driver, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    licenseNumber: '',
    email: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (driver) {
      setFormData({
        name: driver.name || '',
        phone: driver.phone || '',
        licenseNumber: driver.licenseNumber || '',
        email: driver.email || ''
      });
    }
  }, [driver]);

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
      if (driver) {
        await api.put(`/drivers/update/${driver._id}`, formData);
      } else {
        await api.post('/drivers/add', formData);
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save driver');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        {driver ? 'Edit Driver' : 'Add New Driver'}
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TextField
        fullWidth
        label="Driver Name"
        name="name"
        value={formData.name}
        onChange={handleChange}
        required
        margin="normal"
      />

      <TextField
        fullWidth
        label="Phone Number"
        name="phone"
        value={formData.phone}
        onChange={handleChange}
        required
        margin="normal"
      />

      <TextField
        fullWidth
        label="License Number"
        name="licenseNumber"
        value={formData.licenseNumber}
        onChange={handleChange}
        required
        margin="normal"
      />

      <TextField
        fullWidth
        label="Email (Optional)"
        name="email"
        type="email"
        value={formData.email}
        onChange={handleChange}
        margin="normal"
      />

      <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
        <Button
          type="submit"
          variant="contained"
          disabled={loading}
          fullWidth
        >
          {loading ? 'Saving...' : driver ? 'Update Driver' : 'Add Driver'}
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

export default DriverForm;