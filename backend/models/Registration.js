const mongoose = require("mongoose");
const registrationSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
  studentName: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  studentId: { type: String, default: "" },
  attendanceTokenHash: { type: String, default: null },
  attendanceAt: { type: Date, default: null },
  attendanceState: { type: String, enum: ["Pending", "Present"], default: "Pending"}
}, { timestamps: true });
registrationSchema.index({ event: 1, email: 1 }, { unique: true });
module.exports = mongoose.model("Registration", registrationSchema);
