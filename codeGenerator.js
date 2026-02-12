const crypto = require('crypto');

const CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const CODE_LENGTH = 6;
const PREFIX = 'BETA';

/**
 * Generate a random code in the format BETA-XXXXXX
 * (6 uppercase alphanumeric characters).
 */
function generateCode() {
  const bytes = crypto.randomBytes(CODE_LENGTH);
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += CHARSET[bytes[i] % CHARSET.length];
  }
  return `${PREFIX}-${code}`;
}

/**
 * Generate a unique beta code that does not already exist in the database.
 * Retries up to maxAttempts times before throwing.
 *
 * @param {import('pg').Pool} pool - PostgreSQL connection pool
 * @param {number} [maxAttempts=10] - Maximum generation attempts
 * @returns {Promise<string>} A unique beta code
 */
async function generateUniqueBetaCode(pool, maxAttempts = 10) {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const code = generateCode();
    const { rows } = await pool.query(
      'SELECT 1 FROM beta_signups WHERE beta_code = $1',
      [code]
    );
    if (rows.length === 0) {
      return code;
    }
  }
  throw new Error('Failed to generate a unique beta code after maximum attempts');
}

module.exports = { generateCode, generateUniqueBetaCode };
