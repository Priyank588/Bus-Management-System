const mongoose = require("mongoose");

const placeSchema = new mongoose.Schema(
  {
    placeName: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    latitude: {
      type: Number,
      default: null,
    },
    longitude: {
      type: Number,
      default: null,
    },
  /** Admin confirmed location on map — only pinned places are used in routes */
    isPinned: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

placeSchema.index({ placeName: "text" });

placeSchema.virtual("hasCoordinates").get(function () {
  return (
    Number.isFinite(this.latitude) &&
    Number.isFinite(this.longitude) &&
    this.isPinned
  );
});

module.exports = mongoose.model("Place", placeSchema);
