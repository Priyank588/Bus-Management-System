const Bus = require('../models/Bus');


exports.addBus = async (req, res) => {
  try {
    const { busNumber, busName, totalSeats, assignedDriver, assignedRoute } = req.body;

   
    const existingBus = await Bus.findOne({ busNumber });
    if (existingBus) {
      return res.status(400).json({ message: 'Bus number already exists' });
    }

    const bus = new Bus({
      busNumber,
      busName,
      totalSeats,
      assignedDriver,
      assignedRoute
    });

    await bus.save();
    res.status(201).json({ message: 'Bus added successfully', bus });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


exports.getAllBuses = async (req, res) => {
  try {
    const buses = await Bus.find()
      .populate('assignedDriver')
      .populate('assignedRoute')
      .sort({ createdAt: -1 });
    res.json(buses);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get bus by ID
exports.getBusById = async (req, res) => {
  try {
    const bus = await Bus.findById(req.params.id)
      .populate('assignedDriver')
      .populate('assignedRoute');
    
    if (!bus) {
      return res.status(404).json({ message: 'Bus not found' });
    }
    
    res.json(bus);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update bus
exports.updateBus = async (req, res) => {
  try {
    const bus = await Bus.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('assignedDriver')
      .populate('assignedRoute');

    if (!bus) {
      return res.status(404).json({ message: 'Bus not found' });
    }

    res.json({ message: 'Bus updated successfully', bus });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete bus
exports.deleteBus = async (req, res) => {
  try {
    const bus = await Bus.findByIdAndDelete(req.params.id);
    
    if (!bus) {
      return res.status(404).json({ message: 'Bus not found' });
    }

    res.json({ message: 'Bus deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get active buses count
exports.getActiveBusesCount = async (req, res) => {
  try {
    const count = await Bus.countDocuments({ isActive: true });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};