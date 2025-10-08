const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const requireAdmin = require('../middleware/requireAdmin');

const router = express.Router();

// Simple protected admin health endpoint
router.get('/health', requireAuth, requireAdmin, (req, res) => {
  res.json({ ok: true, env: process.env.NODE_ENV || 'development' });
});

module.exports = router;
