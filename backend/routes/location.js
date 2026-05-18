const express = require('express');
const router = express.Router();
const locationController = require('../controllers/locationController');
const { auth, isDriver } = require('../middlewares/auth');

// Update bus location (driver only)
router.post('/update', auth, isDriver, locationController.updateLocation);

// Get latest bus location
router.get('/latest/:busId', auth, locationController.getLatestLocation);

// Get location history
router.get('/history/:busId', auth, locationController.getLocationHistory);

// Get all active bus locations
router.get('/active/all', auth, locationController.getAllActiveLocations);

module.exports = router;