const BusLocation = require("../models/BusLocation");
const IssueReport = require("../models/IssueReport");
const Bus = require("../models/Bus");
const Driver = require("../models/Driver");
const User = require("../models/User");

const initializeSocket = (io) => {
  io.on("connection", (socket) => {
    console.log("✅ Client connected:", socket.id);

    // Driver starts trip and sends location updates
    socket.on("start-trip", (data) => {
      const { busId, driverId } = data;
      socket.join(`bus-${busId}`);
      console.log(`🚌 Bus ${busId} trip started by driver ${driverId}`);
      io.emit("trip-started", { busId });
    });

    // Receive location updates from driver
    socket.on("location-update", async (data) => {
      try {
        const { busId, latitude, longitude, speed, heading } = data;

        // Save to database
        const location = new BusLocation({
          busId,
          location: {
            type: "Point",
            coordinates: [longitude, latitude],
          },
          speed: speed || 0,
          heading: heading || 0,
          isMoving: speed > 0,
        });

        await location.save();

        // Broadcast to all clients tracking this bus
        io.to(`bus-${busId}`).emit("bus-location-update", {
          busId,
          latitude,
          longitude,
          speed,
          heading,
          timestamp: new Date(),
        });

        // Broadcast to general tracking map
        io.emit(`bus-location-${busId}`, {
          busId,
          latitude,
          longitude,
          speed,
          heading,
          timestamp: new Date(),
        });
      } catch (error) {
        console.error("Location update error:", error);
      }
    });

    // Student subscribes to bus location
    socket.on("track-bus", (busId) => {
      socket.join(`bus-${busId}`);
      console.log(`👤 Client ${socket.id} tracking bus ${busId}`);
    });

    // Student emits an issue report in real-time
    socket.on("issue-report", async (data) => {
      try {
        const { studentId, busId, driverId, issueType, message } = data;
        if (!studentId || !busId || !issueType) {
          return;
        }

        const issue = new IssueReport({
          student: studentId,
          bus: busId,
          driver: driverId || undefined,
          issueType,
          message,
        });

        const saved = await issue.save();

        // populate small details for admin view
        await saved
          .populate([
            { path: "student", select: "name email" },
            { path: "bus", select: "busName busNumber" },
            { path: "driver", select: "name phone" },
          ])
          .execPopulate?.();

        // Broadcast to admins (or all clients) about the new issue
        io.emit("new-issue", saved);
        console.log("📣 New issue reported:", saved._id);
      } catch (err) {
        console.error("Error saving issue report:", err);
      }
    });

    // Allow admin clients to join an 'admins' room (optional)
    socket.on("join-admin", () => {
      socket.join("admins");
      console.log(`🔔 Admin ${socket.id} joined admins room`);
    });

    // Student stops tracking bus
    socket.on("stop-tracking", (busId) => {
      socket.leave(`bus-${busId}`);
      console.log(`👤 Client ${socket.id} stopped tracking bus ${busId}`);
    });

    // Handle disconnection
    socket.on("disconnect", () => {
      console.log("❌ Client disconnected:", socket.id);
    });
  });
};

module.exports = initializeSocket;
