
const { pool } = require('./src/config/db');

async function checkDatabase() {
  try {
    const result = await pool.query(`
      SELECT current_database() AS db,
             current_schema() AS schema,
             current_user AS db_user
    `);

    console.log('Connected database:', result.rows[0]);

    const tables = await pool.query(`
      SELECT table_schema, table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
    `);

    console.log('Tables:', tables.rows);
  } catch (error) {
    console.error('Database check failed:', error.message);
  } finally {
    await pool.end();
  }
}

checkDatabase();
