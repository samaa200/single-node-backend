require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db');
const { generateUniqueBetaCode } = require('./codeGenerator');
const { sendBetaWelcomeEmail, sendBetaReminderEmail } = require('./email');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:3000'];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));
app.use(express.json());

// Health check
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'Backend is running!', database: 'PostgreSQL connected' });
  } catch (err) {
    res.status(500).json({ status: 'Error', database: 'PostgreSQL connection failed' });
  }
});

// Beta signup endpoint
app.post('/api/beta-signups', async (req, res) => {
  const {
    name = '',
    email,
    company = '',
    role = '',
    teamSize = '',
    primaryChannel = '',
    useCase = '',
    goals = '',
  } = req.body || {};

  if (!email || typeof email !== 'string') {
    return res.status(400).json({ error: 'Valid email is required.' });
  }

  try {
    // Check if this email is already registered
    const existing = await pool.query(
      'SELECT name, beta_code FROM beta_signups WHERE email = $1',
      [email]
    );

    if (existing.rows.length > 0) {
      const { name: existingName, beta_code: existingCode } = existing.rows[0];

      // Resend their existing code with the reminder template
      if (existingCode) {
        sendBetaReminderEmail(email, existingName, existingCode).catch((err) => {
          console.error('Failed to send beta reminder email:', err);
        });
      }

      return res.status(409).json({ error: 'This email is already registered for the beta program.' });
    }

    // Generate a unique beta code
    const betaCode = await generateUniqueBetaCode(pool);

    await pool.query(
      `INSERT INTO beta_signups
        (name, email, company, role, team_size, primary_channel, use_case, goals, beta_code)
      VALUES
        ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [name, email, company, role, teamSize, primaryChannel, useCase, goals, betaCode]
    );

    // Send welcome email in the background (fire-and-forget)
    sendBetaWelcomeEmail(email, name, betaCode).catch((err) => {
      console.error('Failed to send beta welcome email:', err);
    });

    return res.status(201).json({ success: true, betaCode });
  } catch (err) {
    console.error('Error saving beta signup:', err);
    return res.status(500).json({ error: 'Failed to save signup.' });
  }
});

// Optional: simple list endpoint for debugging (not linked from UI)
app.get('/api/beta-signups', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM beta_signups ORDER BY created_at DESC LIMIT 100');
    res.json(result.rows);
  } catch (err) {
    console.error('Error reading beta signups:', err);
    res.status(500).json({ error: 'Failed to read signups.' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
