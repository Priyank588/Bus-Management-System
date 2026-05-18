const express = require('express');
const router = express.Router();
const routeController = require('../controllers/routeController');
const { auth, isAdmin } = require('../middlewares/auth');

// Add route (admin only)
router.post('/add', auth, isAdmin, routeController.addRoute);

// Get all routes
router.get('/', auth, routeController.getAllRoutes);

// Get route by ID
router.get('/:id', auth, routeController.getRouteById);

// Update route (admin only)
router.put('/update/:id', auth, isAdmin, routeController.updateRoute);

// Delete route (admin only)
router.delete('/delete/:id', auth, isAdmin, routeController.deleteRoute);

// Get active routes count
router.get('/stats/active-count', auth, routeController.getActiveRoutesCount);

module.exports = router;