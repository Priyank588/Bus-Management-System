const IssueReport = require("../models/IssueReport");
const Bus = require("../models/Bus");
const Driver = require("../models/Driver");
const User = require("../models/User");

// Create a new issue report (from student)
exports.createIssue = async (req, res, next) => {
  try {
    const { studentId, busId, driverId, issueType, message } = req.body;

    if (!studentId || !busId || !issueType) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const issue = new IssueReport({
      student: studentId,
      bus: busId,
      driver: driverId || undefined,
      issueType,
      message,
    });

    const saved = await issue.save();

    // Populate for easier consumption by clients
    await saved
      .populate([
        { path: "student", select: "name email" },
        { path: "bus", select: "busName busNumber" },
        { path: "driver", select: "name phone" },
      ])
      .execPopulate?.();

    // Emit real-time event to admins via Socket.IO
    const io = req.app.get("io");
    if (io) {
      io.emit("new-issue", saved);
    }

    return res.status(201).json(saved);
  } catch (err) {
    next(err);
  }
};

// Get all issue reports (admin)
exports.getIssues = async (req, res, next) => {
  try {
    const issues = await IssueReport.find()
      .populate("student", "name email")
      .populate("bus", "busName busNumber")
      .populate("driver", "name phone")
      .sort({ createdAt: -1 })
      .limit(100);

    return res.json(issues);
  } catch (err) {
    next(err);
  }
};
