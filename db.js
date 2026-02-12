const { Pool } = require('pg');

// PostgreSQL connection pool
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'selfnode',
  password: process.env.DB_PASSWORD || 'postgres',
  port: process.env.DB_PORT || 5432,
});

// Create table if it doesn't exist
const initDb = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS beta_signups (
        id SERIAL PRIMARY KEY,
        name TEXT,
        email TEXT NOT NULL,
        company TEXT,
        role TEXT,
        team_size TEXT,
        primary_channel TEXT,
        use_case TEXT,
        goals TEXT,
        beta_code TEXT UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Migration: add beta_code column if the table already existed without it
    await pool.query(`
      ALTER TABLE beta_signups ADD COLUMN IF NOT EXISTS beta_code TEXT UNIQUE
    `);

    // Migration: add unique constraint on email if not already present
    await pool.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'beta_signups_email_unique'
        ) THEN
          ALTER TABLE beta_signups ADD CONSTRAINT beta_signups_email_unique UNIQUE (email);
        END IF;
      END $$
    `);

    console.log('PostgreSQL database initialized');
  } catch (err) {
    console.error('Error initializing database:', err);
  }
};

initDb();

module.exports = pool;
