const { Pool, types } = require('pg');
const config = require('./index');

// Return DATE columns as plain 'YYYY-MM-DD' strings instead of JS Date objects.
// This avoids time zone shifts (a date should stay the same date).
types.setTypeParser(1082, (value) => value);

const pool = new Pool({ connectionString: config.databaseUrl });

/**
 * Runs `fn(client)` inside a database transaction.
 * Commits if it succeeds, rolls back if it throws.
 */
async function withTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { pool, withTransaction };
