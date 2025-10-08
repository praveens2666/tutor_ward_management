Tutor Ward Management - Backend

Quick start

1. Copy `.env.example` to `.env` and fill in `MONGODB_URI` and `JWT_SECRET`.
2. From this directory run:

   npm install
   npm start

3. Open http://localhost:3000 and you'll be redirected to the login page.

Notes
- Uses cookies to store JWT (httpOnly). For production enable HTTPS and set secure=true on the cookie.
- MongoDB Atlas URI must be provided for user persistence. If omitted the server will still start but registration will fail.

Seeding an admin user
---------------------

You can create or update an admin user using the provided script. Create `server/.env` (copy `.env.example`) then set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in your environment and run:

PowerShell example:

   $env:ADMIN_EMAIL = 'admin@example.com'; $env:ADMIN_PASSWORD = 'ChangeMe123'; node scripts/seedAdmin.js

This will create or update the user with role `admin` and mark the email verified.

Email templates
---------------

Two example templates are provided in `server/emails/` for verification and password reset. Integrate these with your nodemailer setup in production.

