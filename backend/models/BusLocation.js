const mongoose = require('mongoose');

const busLocationSchema = new mongoose.Schema({
  busId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bus',
    required: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  speed: {
    type: Number,
    default: 0
  },
  heading: {
    type: Number,
    default: 0
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  isMoving: {
    type: Boolean,
    default: false
  }
});

// Create geospatial index for location queries
busLocationSchema.index({ location: '2dsphere' });
busLocationSchema.index({ busId: 1, timestamp: -1 });

module.exports = mongoose.model('BusLocation', busLocationSchema);