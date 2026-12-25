const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

// Import Routes
const eventRoutes = require("./routes/eventRoutes");
const registrationRoutes = require("./routes/registrationRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const resultRoutes = require("./routes/resultRoutes");
const certificateRoutes = require("./routes/certificateRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");

// Create Express App
const app = express();

// Middleware
const clientOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || clientOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Origin is not allowed by CORS"));
  }
}));

app.use(express.json());

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "College Event Portal API is running"
  });
});

// API Routes
app.use("/api/events", eventRoutes);

app.use("/api/registrations", registrationRoutes);

app.use("/api/notifications", notificationRoutes);

app.use("/api/results", resultRoutes);

app.use("/api/certificates", certificateRoutes);

// QR Attendance Route
app.use("/api/attendance", attendanceRoutes);

// 404 Route
app.use((req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error("Server Error:", err.message);

  res.status(500).json({
    message: "Server error"
  });
});

// MongoDB Connection and Server Start
const PORT = process.env.PORT || 5000;

async function startServer() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required");
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB Connected Successfully!");
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Startup failed:", error.message);
  process.exit(1);
});