const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { pool } = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { validateRegistration, firstError } = require('../utils/validators');

const signToken = (user) => jwt.sign({ userId: user.id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email, role: user.role || 'patient' });

const register = asyncHandler(async (req, res) => {
  const errors = validateRegistration(req.body);
  if (Object.keys(errors).length > 0) throw new AppError(400, firstError(errors), errors);

  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(req.body.password, 10); // never store the plain password

  try {
    const { rows } = await pool.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, role',
      [name, email, passwordHash]
    );
    res.status(201).json({ token: signToken(rows[0]), user: publicUser(rows[0]) });
  } catch (err) {
    if (err.code === '23505') {
      const message = 'An account with this email already exists.';
      throw new AppError(409, message, { email: message });
    }
    throw err;
  }
});


const registerDoctor = asyncHandler(async (req, res) => {
  const errors = validateRegistration(req.body);
  if (Object.keys(errors).length > 0) throw new AppError(400, firstError(errors), errors);
  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(req.body.password, 12);
  const profile = req.body.profile || {};
  const specialization = typeof profile.specialization === 'string' ? profile.specialization.trim() : '';
  const qualifications = typeof profile.qualifications === 'string' ? profile.qualifications.trim() : '';
  const city = typeof profile.city === 'string' ? profile.city.trim() : '';
  const experience = Number(profile.experience_years);
  if (!specialization || !qualifications || !city || !Number.isInteger(experience) || experience < 0 || experience > 70) {
    throw new AppError(400, 'Please provide your specialization, qualifications, city and valid years of experience.');
  }
  if (specialization.length > 100 || qualifications.length > 250 || city.length > 100 ||
      (typeof profile.bio === 'string' && profile.bio.length > 1000) ||
      (typeof profile.phone === 'string' && profile.phone.length > 30)) {
    throw new AppError(400, 'One or more professional profile fields are too long.');
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, 'doctor')
       RETURNING id, name, email, role`, [name, email, passwordHash]
    );
    await client.query(
      `INSERT INTO doctor_profiles (user_id, specialization, qualifications, experience_years, clinic_name, city, bio, phone)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [rows[0].id, specialization, qualifications, experience,
       typeof profile.clinic_name === 'string' ? profile.clinic_name.trim().slice(0,150) : null,
       city, typeof profile.bio === 'string' ? profile.bio.trim().slice(0,1000) : null,
       typeof profile.phone === 'string' ? profile.phone.trim().slice(0,30) : null]
    );
    await client.query('COMMIT');
    res.status(201).json({ token: signToken(rows[0]), user: publicUser(rows[0]), verificationStatus: 'pending' });
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') throw new AppError(409, 'An account with this email already exists.', { email: 'An account with this email already exists.' });
    throw err;
  } finally { client.release(); }
});


const login = asyncHandler(async (req, res) => {
  const requestedRole = req.params.role;

  const allowedRoles = ['patient', 'doctor', 'admin'];

  if (!allowedRoles.includes(requestedRole)) {
    throw new AppError(400, 'Invalid login type.');
  }

  const email =
    typeof req.body.email === 'string'
      ? req.body.email.trim().toLowerCase()
      : '';

  const password =
    typeof req.body.password === 'string'
      ? req.body.password
      : '';

  if (!email || !password) {
    throw new AppError(400, 'Please enter your email and password.');
  }

  const { rows } = await pool.query(
    `SELECT id, name, email, password_hash, role
     FROM users
     WHERE email = $1`,
    [email]
  );

  const user = rows[0];

  const passwordMatches =
    user && (await bcrypt.compare(password, user.password_hash));

  if (!passwordMatches || user.role !== requestedRole) {
    throw new AppError(401, 'Invalid email, password, or account type.');
  }

  res.json({
    token: signToken(user),
    user: publicUser(user),
  });
});


const me = asyncHandler(async (req, res) => {
  const { rows } = await pool.query('SELECT id, name, email, role FROM users WHERE id = $1', [req.user.id]);
  if (!rows[0]) throw new AppError(401, 'Please log in to continue.');
  res.json({ user: rows[0] });
});

module.exports = { register, registerDoctor, login, me };
