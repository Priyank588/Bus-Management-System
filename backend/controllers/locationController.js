const BusLocation = require('../models/BusLocation');
const Bus = require('../models/Bus');


exports.updateLocation = async (req, res) => {
  try {
    const { busId, latitude, longitude, speed, heading } = req.body;

    // Verify bus exists
    const bus = await Bus.findById(busId);
    if (!bus) {
      return res.status(404).json({ message: 'Bus not found' });
    }

    // Create new location entry
    const location = new BusLocation({
      busId,
      location: {
        type: 'Point',
        coordinates: [longitude, latitude]
      },
      speed: speed || 0,
      heading: heading || 0,
      isMoving: speed > 0
    });

    await location.save();

    // Emit location update via Socket.IO
    const io = req.app.get('io');
    io.emit(`bus-location-${busId}`, {
      busId,
      latitude,
      longitude,
      speed,
      heading,
      timestamp: location.timestamp
    });

    res.json({ message: 'Location updated successfully', location });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get latest bus location
exports.getLatestLocation = async (req, res) => {
  try {
    const { busId } = req.params;

    const location = await BusLocation.findOne({ busId })
      .sort({ timestamp: -1 })
      .populate('busId');

    if (!location) {
      return res.status(404).json({ message: 'No location data found for this bus' });
    }

    res.json({
      busId: location.busId,
      latitude: location.location.coordinates[1],
      longitude: location.location.coordinates[0],
      speed: location.speed,
      heading: location.heading,
      timestamp: location.timestamp,
      isMoving: location.isMoving
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get location history
exports.getLocationHistory = async (req, res) => {
  try {
    const { busId } = req.params;
    const { limit = 50 } = req.query;

    const locations = await BusLocation.find({ busId })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));

    const formattedLocations = locations.map(loc => ({
      latitude: loc.location.coordinates[1],
      longitude: loc.location.coordinates[0],
      speed: loc.speed,
      heading: loc.heading,
      timestamp: loc.timestamp
    }));

    res.json(formattedLocations);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all active bus locations
exports.getAllActiveLocations = async (req, res) => {
  try {
    // Get latest location for each bus
    const buses = await Bus.find({ isActive: true });
    const locations = [];

    for (const bus of buses) {
      const location = await BusLocation.findOne({ busId: bus._id })
        .sort({ timestamp: -1 });
      
      if (location) {
        locations.push({
          busId: bus._id,
          busNumber: bus.busNumber,
          busName: bus.busName,
          latitude: location.location.coordinates[1],
          longitude: location.location.coordinates[0],
          speed: location.speed,
          timestamp: location.timestamp,
          isMoving: location.isMoving
        });
      }
    }

    res.json(locations);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};