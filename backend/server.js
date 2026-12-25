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
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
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
  console.error("Server Error:", err);

  res.status(500).json({
    message: "Server error",
    error: err.message
  });
});

// MongoDB Connection and Server Start
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB Connection Error:", err.message);
  });