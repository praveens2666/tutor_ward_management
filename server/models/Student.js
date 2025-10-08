const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  dbms: { type: Number, default: 0 },
  networks: { type: Number, default: 0 },
  iot: { type: Number, default: 0 },
  algorithm: { type: Number, default: 0 },
  projectManagement: { type: Number, default: 0 },
  statistics: { type: Number, default: 0 }
}, { _id: false });

const StudentSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  tutor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tutorEmail: { type: String },
  dob: String,
  fatherName: String,
  fatherPhoneNo: String,
  motherName: String,
  motherPhoneNo: String,
  year: String,
  department: String,
  semester: String,
  previousCGPA: Number,
  currentSGPA: Number,
  attendances: { type: AttendanceSchema, default: () => ({}) }
}, { timestamps: true });

module.exports = mongoose.model('Student', StudentSchema);
