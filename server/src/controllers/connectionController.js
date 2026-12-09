const { pool } = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const listDoctors = asyncHandler(async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
  const specialization = typeof req.query.specialization === 'string' ? req.query.specialization.trim().slice(0, 80) : '';
  const location = typeof req.query.location === 'string' ? req.query.location.trim().slice(0, 100) : '';
  const { rows } = await pool.query(
    `SELECT u.id, u.name, p.specialization, p.qualifications, p.experience_years,
            p.clinic_name, p.city, p.bio, p.accepting_patients,
            CASE WHEN EXISTS (
              SELECT 1 FROM doctor_patient_assignments a
              WHERE a.doctor_id = u.id AND a.patient_id = $4 AND a.status = 'active'
            ) THEN 'connected'
            WHEN EXISTS (
              SELECT 1 FROM doctor_patient_requests r
              WHERE r.doctor_id = u.id AND r.patient_id = $4 AND r.status = 'pending'
            ) THEN 'pending' ELSE 'none' END AS connection_status
     FROM users u JOIN doctor_profiles p ON p.user_id = u.id
     WHERE u.role = 'doctor' AND p.verification_status = 'verified'
       AND ($1 = '' OR u.name ILIKE '%' || $1 || '%' OR p.specialization ILIKE '%' || $1 || '%')
       AND ($2 = '' OR p.specialization ILIKE '%' || $2 || '%')
       AND ($3 = '' OR p.city ILIKE '%' || $3 || '%')
     ORDER BY p.accepting_patients DESC, u.name ASC LIMIT 100`,
    [search, specialization, location, req.user.id]
  );
  res.json({ doctors: rows });
});

const requestConnection = asyncHandler(async (req, res) => {
  const doctorId = Number(req.params.doctorId);
  if (!Number.isSafeInteger(doctorId) || doctorId <= 0) throw new AppError(400, 'Invalid doctor.');
  const message = typeof req.body.message === 'string' ? req.body.message.trim().slice(0, 500) : '';
  const doctor = await pool.query(
    `SELECT 1 FROM users u JOIN doctor_profiles p ON p.user_id = u.id
     WHERE u.id = $1 AND u.role = 'doctor' AND p.verification_status = 'verified' AND p.accepting_patients = TRUE`,
    [doctorId]
  );
  if (!doctor.rowCount) throw new AppError(404, 'Doctor is not available for connection requests.');
  const active = await pool.query(
    `SELECT 1 FROM doctor_patient_assignments WHERE doctor_id = $1 AND patient_id = $2 AND status = 'active'`,
    [doctorId, req.user.id]
  );
  if (active.rowCount) throw new AppError(409, 'You are already connected with this doctor.');
  try {
    const { rows } = await pool.query(
      `INSERT INTO doctor_patient_requests (doctor_id, patient_id, message)
       VALUES ($1, $2, $3) RETURNING id, status, created_at`,
      [doctorId, req.user.id, message]
    );
    res.status(201).json({ request: rows[0] });
  } catch (error) {
    if (error.code === '23505') throw new AppError(409, 'You already have a pending request for this doctor.');
    throw error;
  }
});

const myConnections = asyncHandler(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT u.id AS doctor_id, u.name, u.email, p.phone, p.specialization,
            p.qualifications, p.experience_years, p.clinic_name, p.city,
            a.assigned_at
     FROM doctor_patient_assignments a
     JOIN users u ON u.id = a.doctor_id
     JOIN doctor_profiles p ON p.user_id = u.id
     WHERE a.patient_id = $1 AND a.status = 'active'
     ORDER BY u.name`, [req.user.id]
  );
  res.json({ connections: rows });
});

const myRequests = asyncHandler(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT r.id, r.status, r.message, r.created_at, r.updated_at,
            u.id AS doctor_id, u.name AS doctor_name, p.specialization, p.city
     FROM doctor_patient_requests r
     JOIN users u ON u.id = r.doctor_id
     JOIN doctor_profiles p ON p.user_id = u.id
     WHERE r.patient_id = $1 ORDER BY r.created_at DESC LIMIT 100`, [req.user.id]
  );
  res.json({ requests: rows });
});

const cancelRequest = asyncHandler(async (req, res) => {
  const { rowCount } = await pool.query(
    `UPDATE doctor_patient_requests SET status = 'cancelled', updated_at = now()
     WHERE id = $1 AND patient_id = $2 AND status = 'pending'`,
    [req.params.requestId, req.user.id]
  );
  if (!rowCount) throw new AppError(404, 'Pending request not found.');
  res.json({ message: 'Request cancelled.' });
});

const disconnect = asyncHandler(async (req, res) => {
  const doctorId = Number(req.params.doctorId);
  if (!Number.isSafeInteger(doctorId) || doctorId <= 0) throw new AppError(400, 'Invalid doctor.');
  const { rowCount } = await pool.query(
    `UPDATE doctor_patient_assignments SET status = 'disconnected', disconnected_by = 'patient', disconnected_at = now()
     WHERE doctor_id = $1 AND patient_id = $2 AND status = 'active'`, [doctorId, req.user.id]
  );
  if (!rowCount) throw new AppError(404, 'Active doctor connection not found.');
  res.json({ message: 'Doctor connection ended.' });
});

module.exports = { listDoctors, requestConnection, myConnections, myRequests, cancelRequest, disconnect };
