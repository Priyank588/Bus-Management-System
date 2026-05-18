const express = require('express');
const router = express.Router();
const driverController = require('../controllers/driverController');
const { auth, isAdmin } = require('../middlewares/auth');
const { validateDriver } = require('../middlewares/validation');
// Add driver (admin only)
router.post('/add', auth, isAdmin, validateDriver, driverController.addDriver);
// Get all drivers
router.get('/', auth, driverController.getAllDrivers);
// Get driver by ID
router.get('/:id', auth, driverController.getDriverById);
// Update driver (admin only)
router.put('/update/:id', auth, isAdmin, driverController.updateDriver);
// Delete driver (admin only)
router.delete('/delete/:id', auth, isAdmin, driverController.deleteDriver);
// Get active drivers count
router.get('/stats/active-count', auth, driverController.getActiveDriversCount);
module.exports = router;