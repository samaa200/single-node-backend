require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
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
    await pool.query(
      `INSERT INTO beta_signups
        (name, email, company, role, team_size, primary_channel, use_case, goals)
      VALUES
        ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [name, email, company, role, teamSize, primaryChannel, useCase, goals]
    );

    return res.status(201).json({ success: true });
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
