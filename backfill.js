// One-time script: generate beta codes and send welcome emails
// for existing signups that are missing a beta_code.
//
// Usage: node backfill.js
// Delete this file after running.

require('dotenv').config();
const pool = require('./db');
const { generateUniqueBetaCode } = require('./codeGenerator');
const { sendBetaWelcomeEmail } = require('./email');

async function backfill() {
  // Wait a moment for db.js initDb() to finish
  await new Promise((resolve) => setTimeout(resolve, 2000));

  console.log('Querying signups without a beta code...\n');

  const { rows } = await pool.query(
    'SELECT id, name, email FROM beta_signups WHERE beta_code IS NULL ORDER BY created_at ASC'
  );

  if (rows.length === 0) {
    console.log('No signups found without a beta code. Nothing to do.');
    await pool.end();
    return;
  }

  console.log(`Found ${rows.length} signup(s) to backfill.\n`);

  let success = 0;
  let failed = 0;

  for (const row of rows) {
    try {
      const betaCode = await generateUniqueBetaCode(pool);

      await pool.query(
        'UPDATE beta_signups SET beta_code = $1 WHERE id = $2',
        [betaCode, row.id]
      );

      console.log(`[${row.id}] ${row.email} -> ${betaCode} (saved)`);

      try {
        await sendBetaWelcomeEmail(row.email, row.name, betaCode);
        console.log(`[${row.id}] ${row.email} -> email sent`);
      } catch (emailErr) {
        console.error(`[${row.id}] ${row.email} -> email FAILED: ${emailErr.message}`);
      }

      success++;
    } catch (err) {
      console.error(`[${row.id}] ${row.email} -> ERROR: ${err.message}`);
      failed++;
    }

    console.log('');
  }

  console.log('--- Summary ---');
  console.log(`Total: ${rows.length}`);
  console.log(`Success: ${success}`);
  console.log(`Failed: ${failed}`);

  await pool.end();
}

backfill().catch((err) => {
  console.error('Backfill script error:', err);
  pool.end();
  process.exit(1);
});
