const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { auth } = require('../middlewares/auth');
const { validateRegistration } = require('../middlewares/validation');

// Register
router.post('/register', validateRegistration, authController.register);

// Login
router.post('/login', authController.login);

// Get current user
router.get('/me', auth, authController.getCurrentUser);

module.exports = router;