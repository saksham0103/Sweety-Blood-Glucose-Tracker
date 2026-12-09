const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

async function main() {
  const [argName, argEmail, argPassword] = process.argv.slice(2);
  const name = argName || process.env.DOCTOR_NAME;
  const email = argEmail || process.env.DOCTOR_EMAIL;
  const password = argPassword || process.env.DOCTOR_PASSWORD;
  if (!name || !email || !password || password.length < 10) {
    throw new Error('Set DOCTOR_NAME, DOCTOR_EMAIL and DOCTOR_PASSWORD, or pass name, email and password as arguments. Original usage: "Doctor Name" "doctor@example.com" "StrongPassword10+"');
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'doctor')
     ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash, role = 'doctor'
     RETURNING id, name, email, role`,
    [name.trim(), email.trim().toLowerCase(), passwordHash]
  );
  await pool.query(
    `INSERT INTO doctor_profiles (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING`,
    [rows[0].id]
  );
  console.log('Doctor account ready (profile requires completion and verification):', rows[0]);
}

main().catch((error) => {
  console.error('Could not create doctor:', error.message);
  process.exitCode = 1;
}).finally(() => pool.end());
