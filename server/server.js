const path = require('path');
// Ensure we load the .env located in the server directory even when
// node is started from the repo root (process.cwd()).
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
// const path = require('path');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const adminRoutes = require('./routes/admin');
const transformRoutes = require('./routes/transform');
const userRoutes = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// raw body parser for XML transforms
app.use((req, res, next) => {
  const ct = req.headers['content-type'] || '';
  if (ct.includes('xml')) {
    let data = '';
    req.setEncoding('utf8');
    req.on('data', chunk => data += chunk);
    req.on('end', () => { req.rawBody = data; next(); });
  } else next();
});

// Serve public assets (login page etc.)
app.use(express.static(path.join(__dirname, '..', 'public')));
// Serve xslt folder for direct access if required
app.use('/xslt', express.static(path.join(__dirname, 'xslt')));

// Auth API
app.use('/api/auth', authRoutes);
// Users API
app.use('/api/users', userRoutes);
// Students API
app.use('/api/students', studentRoutes);
// Admin API
app.use('/api/admin', adminRoutes);
// Transform API (POST XML -> HTML via XSLT)
app.use('/api/transform', transformRoutes);

// Simple middleware to protect the app route using JWT in cookie
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

function requireAuth(req, res, next) {
  try {
    const token = req.cookies && req.cookies.token;
    if (!token) return res.status(401).redirect('/login.html');
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).redirect('/login.html');
  }
}

// Protected app route serves the existing index2.html
app.get('/app', requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'index2.html'));
});

// Fallback: redirect root to login
app.get('/', (req, res) => res.redirect('/login.html'));

// Connect to MongoDB if URI provided, otherwise start server with a warning
async function start() {
  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) {
    console.error('MONGODB_URI not set. Create .env from .env.example and set your Atlas connection string.');
    process.exit(1);
  }

  // Disable mongoose buffering so operations fail fast when DB is unreachable
  mongoose.set('bufferCommands', false);

  try {
    await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('Failed to connect to MongoDB:');
    console.error(err && err.message ? err.message : err);
    if (err && err.code === 'ENOTFOUND') {
      console.error('DNS lookup failed for SRV record. If you used a mongodb+srv:// URI, ensure your environment can resolve SRV records and the cluster host is correct.');
    }
    console.error('Please verify your MONGODB_URI, Atlas IP whitelist, and network connectivity. Exiting.');
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

start();
