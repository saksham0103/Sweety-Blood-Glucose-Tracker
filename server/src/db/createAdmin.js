require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

async function createAdmin() {
  const name = (process.env.ADMIN_NAME || 'Application Admin').trim();
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!email || !password || password.length < 12) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) in server/.env before running db:create-admin.');
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,'admin')
     ON CONFLICT (email) DO UPDATE SET name=EXCLUDED.name, password_hash=EXCLUDED.password_hash, role='admin'
     RETURNING id, name, email, role`, [name, email, passwordHash]
  );
  console.log(`Administrator ready: ${rows[0].email}`);
}
createAdmin().catch((error) => { console.error('Admin setup failed:', error.message); process.exitCode = 1; }).finally(() => pool.end());
