const Driver = require('../models/Driver');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

// Add new driver
exports.addDriver = async (req, res) => {
  try {
    const { name, phone, licenseNumber, email } = req.body;

    // Check if license number exists
    const existingDriver = await Driver.findOne({ licenseNumber });
    if (existingDriver) {
      return res.status(400).json({ message: 'Driver with this license number already exists' });
    }

    // Create user account for driver if email provided
    let userId = null;
    if (email) {
      const existingUser = await User.findOne({ email });
      if (!existingUser) {
        const hashedPassword = await bcrypt.hash('driver123', 10); // Default password
        const user = new User({
          name,
          email,
          password: hashedPassword,
          role: 'driver',
          phone
        });
        await user.save();
        userId = user._id;
      } else {
        userId = existingUser._id;
      }
    }

    const driver = new Driver({
      name,
      phone,
      licenseNumber,
      email,
      userId
    });

    await driver.save();
    res.status(201).json({ message: 'Driver added successfully', driver });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all drivers
exports.getAllDrivers = async (req, res) => {
  try {
    const drivers = await Driver.find().sort({ createdAt: -1 });
    res.json(drivers);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get driver by ID
exports.getDriverById = async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }
    res.json(driver);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update driver
exports.updateDriver = async (req, res) => {
  try {
    const driver = await Driver.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    res.json({ message: 'Driver updated successfully', driver });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete driver
exports.deleteDriver = async (req, res) => {
  try {
    const driver = await Driver.findByIdAndDelete(req.params.id);
    
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    // Optionally delete associated user account
    if (driver.userId) {
      await User.findByIdAndDelete(driver.userId);
    }

    res.json({ message: 'Driver deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get active drivers count
exports.getActiveDriversCount = async (req, res) => {
  try {
    const count = await Driver.countDocuments({ isActive: true });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};