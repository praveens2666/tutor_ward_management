const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

const User = require('../models/User');

module.exports = async function requireAuth(req, res, next) {
  try {
    const token = req.cookies && req.cookies.token;
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    const payload = jwt.verify(token, JWT_SECRET);
    // Ensure role/email present
    if (!payload.role) {
      const user = await User.findById(payload.id).select('email role');
      if (!user) return res.status(401).json({ error: 'Unauthorized' });
      payload.role = user.role;
      payload.email = user.email;
    }
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};
