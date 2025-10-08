const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const User = require('../models/User');

async function run() {
  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) {
    console.error('MONGODB_URI not set in server/.env. Please create .env first.');
    process.exit(1);
  }

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error('Please provide ADMIN_EMAIL and ADMIN_PASSWORD as environment variables.');
    console.error('Example (PowerShell):');
    console.error('  $env:ADMIN_EMAIL="admin@example.com"; $env:ADMIN_PASSWORD="ChangeMe123"; node scripts/seedAdmin.js');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB');
    
    const hash = await bcrypt.hash(password, 10);
    let user = await User.findOne({ email });
    if (user) {
      user.password = hash;
      user.role = 'admin';
      user.emailVerified = true;
      await user.save();
      console.log(`Updated existing user ${email} as admin and marked emailVerified=true.`);
    } else {
      user = new User({ name: 'Administrator', email, password: hash, role: 'admin', emailVerified: true });
      await user.save();
      console.log(`Created admin user ${email}.`);
    }

    console.log('Done. You can now login with the admin credentials.');
    process.exit(0);
  } catch (err) {
    console.error('Failed to seed admin:', err && err.message ? err.message : err);
    process.exit(1);
  }
}

run();
