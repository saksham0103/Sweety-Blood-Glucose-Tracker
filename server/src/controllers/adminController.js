const { pool } = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const listDoctors = asyncHandler(async (req, res) => {
  const status = ['pending', 'verified', 'rejected'].includes(req.query.status) ? req.query.status : 'pending';
  const { rows } = await pool.query(
    `SELECT u.id, u.name, u.email, u.created_at AS registered_at,
            p.specialization, p.qualifications, p.experience_years, p.clinic_name,
            p.city, p.bio, p.phone, p.verification_status, p.verification_note,
            p.updated_at AS profile_updated_at
     FROM users u JOIN doctor_profiles p ON p.user_id = u.id
     WHERE u.role = 'doctor' AND p.verification_status = $1
     ORDER BY p.updated_at DESC, u.created_at DESC LIMIT 200`, [status]
  );
  res.json({ doctors: rows, status });
});

const reviewDoctor = asyncHandler(async (req, res) => {
  const doctorId = Number(req.params.doctorId);
  const action = req.body.action;
  const note = typeof req.body.note === 'string' ? req.body.note.trim().slice(0, 500) : '';
  if (!Number.isSafeInteger(doctorId) || doctorId <= 0) throw new AppError(400, 'Invalid doctor account.');
  if (!['verify', 'reject'].includes(action)) throw new AppError(400, 'Choose approve or reject.');
  const status = action === 'verify' ? 'verified' : 'rejected';
  const { rows } = await pool.query(
    `UPDATE doctor_profiles p SET verification_status=$1, verification_note=$2, updated_at=now()
     FROM users u WHERE p.user_id=u.id AND u.id=$3 AND u.role='doctor'
     RETURNING p.user_id, p.verification_status, p.verification_note`,
    [status, note || null, doctorId]
  );
  if (!rows[0]) throw new AppError(404, 'Doctor profile not found.');
  res.json({ doctor: rows[0], message: status === 'verified' ? 'Doctor approved and verified.' : 'Doctor application rejected.' });
});

module.exports = { listDoctors, reviewDoctor };
