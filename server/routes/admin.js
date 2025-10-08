const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const requireAdmin = require('../middleware/requireAdmin');

const User = require('../models/User');
const Student = require('../models/Student');

const router = express.Router();

// Health
router.get('/health', requireAuth, requireAdmin, (req, res) => {
  res.json({ ok: true, env: process.env.NODE_ENV || 'development' });
});

// GET /api/admin/tutors - list tutor users
router.get('/tutors', requireAuth, requireAdmin, async (req, res) => {
  try {
    const tutors = await User.find({ role: 'tutor' }).select('name email');
    res.json({ tutors });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/admin/students - list students
router.get('/students', requireAuth, requireAdmin, async (req, res) => {
  try {
    const students = await Student.find().select('fullName tutor tutorEmail');
    res.json({ students });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/admin/reassign - reassign a student to a new tutor
router.post('/reassign', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { studentId, newTutorId } = req.body;
    if (!studentId || !newTutorId) return res.status(400).json({ error: 'studentId and newTutorId required' });
    const tutor = await User.findById(newTutorId).select('email');
    if (!tutor) return res.status(404).json({ error: 'Tutor not found' });
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ error: 'Student not found' });
    student.tutor = tutor._id;
    student.tutorEmail = tutor.email;
    await student.save();
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
