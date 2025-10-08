const express = require('express');
const Student = require('../models/Student');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();

// All student routes require auth
router.use(requireAuth);

// List students for the logged-in tutor
router.get('/', async (req, res) => {
  try {
    const students = await Student.find({ tutor: req.user.id });
    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create student
router.post('/', async (req, res) => {
  try {
    const data = req.body;
    data.tutor = req.user.id;
    data.tutorEmail = req.user.email;
    const student = new Student(data);
    await student.save();
    res.status(201).json(student);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
