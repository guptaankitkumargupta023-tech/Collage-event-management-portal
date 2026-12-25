const express = require("express");
const crypto = require("crypto");
const router = express.Router();

const Registration = require("../models/Registration");

// Secure token hash
function hashToken(token) {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
}

// 1. Generate QR Code Token
router.post("/qr/:registrationId", async (req, res) => {
  try {
    const registration = await Registration.findById(
      req.params.registrationId
    );

    if (!registration) {
      return res.status(404).json({
        message: "Registration not found"
      });
    }

    if (registration.attendanceAt) {
      return res.status(400).json({
        message: "Attendance already marked"
      });
    }

    const token = crypto.randomBytes(32).toString("hex");

    registration.attendanceTokenHash = hashToken(token);

    await registration.save();

    res.status(200).json({
      message: "QR token generated successfully",
      token
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});


// 2. Scan QR Code and Mark Attendance
router.post("/scan", async (req, res) => {
  try {
    const { token } = req.body;

    if (!token || typeof token !== "string") {
      return res.status(400).json({
        message: "Invalid QR Code"
      });
    }

    const tokenHash = hashToken(token);

    // Mark attendance only once
    const registration = await Registration.findOneAndUpdate(
      {
        attendanceTokenHash: tokenHash,
        attendanceAt: null
      },
      {
        $set: {
          attendanceAt: new Date(),
          attendanceState: "Present"
        },
        $unset: {
          attendanceTokenHash: 1
        }
      },
      { new: true }
    ).populate("event", "title");

    if (!registration) {
      return res.status(400).json({
        message: "Invalid QR or attendance already marked"
      });
    }

    res.status(200).json({
      message: "Attendance marked successfully!",
      studentName: registration.studentName,
      studentId: registration.studentId,
      eventName: registration.event?.title,
      attendanceState: registration.attendanceState,
      attendanceAt: registration.attendanceAt
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});


// 3. Get Attendance List
router.get("/", async (req, res) => {
  try {
    const attendance = await Registration.find()
      .populate("event", "title")
      .sort({ attendanceAt: -1 });

    res.status(200).json({
      attendance
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

module.exports = router; 