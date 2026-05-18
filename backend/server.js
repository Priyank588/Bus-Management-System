const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const socketIo = require("socket.io");
const connectDB = require("./config/db");
const initializeSocket = require("./socket/socketHandler");

// Load environment variables
dotenv.config();

// Initialize express app
const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Make io accessible in routes
app.set("io", io);

// Initialize socket handlers
initializeSocket(io);

// Connect to MongoDB and seed demo users
const seedDemoUsers = require("./utils/seedDemoUsers");

const startServer = async () => {
  await connectDB();
  // create demo users if they don't exist
  try {
    await seedDemoUsers();
  } catch (err) {
    console.error("Failed to seed demo users:", err.message);
  }
  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Routes
  app.use("/api/auth", require("./routes/auth"));
  app.use("/api/bus", require("./routes/bus"));
  app.use("/api/drivers", require("./routes/driver"));
  app.use("/api/routes", require("./routes/route"));
  app.use("/api/location", require("./routes/location"));
  app.use("/api/issues", require("./routes/issue"));

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "OK", message: "Server is running" });
  });

  // Error handler
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: "Something went wrong!" });
  });

  // Start server
  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📡 Socket.IO server ready`);
  });
};

// Start the app
startServer();
