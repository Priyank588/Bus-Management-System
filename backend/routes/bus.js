const express = require('express');
const router = express.Router();
const busController = require('../controllers/busController');
const { auth, isAdmin } = require('../middlewares/auth');
const { validateBus } = require('../middlewares/validation');

// Add bus (admin only)
router.post('/add', auth, isAdmin, validateBus, busController.addBus);

// Get all buses
router.get('/', auth, busController.getAllBuses);

// Get bus by ID
router.get('/:id', auth, busController.getBusById);

// Update bus (admin only)
router.put('/update/:id', auth, isAdmin, busController.updateBus);

// Delete bus (admin only)
router.delete('/delete/:id', auth, isAdmin, busController.deleteBus);

// Get active buses count
router.get('/stats/active-count', auth, busController.getActiveBusesCount);

module.exports = router;