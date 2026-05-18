const mongoose = require("mongoose");

const IssueReportSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    bus: { type: mongoose.Schema.Types.ObjectId, ref: "Bus", required: true },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: "Driver" },
    issueType: { type: String, required: true }, // e.g. 'overload', 'overspeed', 'infrastructure' or 'custom'
    message: { type: String },
    createdAt: { type: Date, default: Date.now },
    resolved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("IssueReport", IssueReportSchema);
