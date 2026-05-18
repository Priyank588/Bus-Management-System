import io from "socket.io-client";

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || "http://localhost:5000";

class SocketService {
  socket = null;

  connect() {
    this.socket = io(SOCKET_URL, {
      transports: ["websocket"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 10,
    });

    this.socket.on("connect", () => {
      console.log("✅ Socket connected:", this.socket.id);
    });

    this.socket.on("disconnect", () => {
      console.log("❌ Socket disconnected");
    });

    this.socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // Track specific bus
  trackBus(busId) {
    if (this.socket) {
      this.socket.emit("track-bus", busId);
    }
  }

  // Stop tracking bus
  stopTracking(busId) {
    if (this.socket) {
      this.socket.emit("stop-tracking", busId);
    }
  }

  // Start trip (driver)
  startTrip(busId, driverId) {
    if (this.socket) {
      this.socket.emit("start-trip", { busId, driverId });
    }
  }

  // Send location update (driver)
  sendLocationUpdate(busId, latitude, longitude, speed, heading) {
    if (this.socket) {
      this.socket.emit("location-update", {
        busId,
        latitude,
        longitude,
        speed,
        heading,
      });
    }
  }

  // Listen for bus location updates
  onBusLocationUpdate(callback) {
    if (this.socket) {
      this.socket.on("bus-location-update", callback);
    }
  }

  // Remove listener
  offBusLocationUpdate() {
    if (this.socket) {
      this.socket.off("bus-location-update");
    }
  }

  // Send an issue report from student
  sendIssueReport(payload) {
    if (this.socket) {
      this.socket.emit("issue-report", payload);
    }
  }

  // Listen for new issue reports (admin)
  onNewIssue(callback) {
    if (this.socket) {
      this.socket.on("new-issue", callback);
    }
  }

  offNewIssue() {
    if (this.socket) {
      this.socket.off("new-issue");
    }
  }

  getSocket() {
    return this.socket;
  }
}

export default new SocketService();
