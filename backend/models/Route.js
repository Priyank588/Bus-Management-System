const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema({
  routeName: {
    type: String,
    required: true,
    trim: true
  },
  startLocation: {
    name: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  endLocation: {
    name: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  intermediateStops: [{
    stopName: String,
    coordinates: {
      lat: Number,
      lng: Number
    },
    arrivalTime: String,
    order: Number
  }],
  workingDays: [{
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  }],
  departureTime: String,
  arrivalTime: String,
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Route', routeSchema);