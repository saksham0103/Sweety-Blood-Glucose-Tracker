const { pool } = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getProfile = asyncHandler(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT specialization, qualifications, experience_years, clinic_name, city, bio,
            phone, accepting_patients, verification_status, verification_note
     FROM doctor_profiles WHERE user_id = $1`, [req.user.id]
  );
  res.json({ profile: rows[0] || null });
});

const updateProfile = asyncHandler(async (req, res) => {
  const fields = ['specialization', 'qualifications', 'clinic_name', 'city', 'bio', 'phone'];
  const values = fields.map((key) => typeof req.body[key] === 'string' ? req.body[key].trim() : '');
  const experience = Number(req.body.experience_years);
  if (!values[0] || !values[1] || !values[3] || !Number.isInteger(experience) || experience < 0 || experience > 70) {
    throw new AppError(400, 'Specialization, qualifications, city and valid years of experience are required.');
  }
  if (values.some((value, i) => value.length > [100, 250, 150, 100, 1000, 30][i])) {
    throw new AppError(400, 'One or more profile fields are too long.');
  }
  const { rows } = await pool.query(
    `INSERT INTO doctor_profiles (user_id, specialization, qualifications, experience_years, clinic_name, city, bio, phone)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     ON CONFLICT (user_id) DO UPDATE SET specialization=EXCLUDED.specialization,
       qualifications=EXCLUDED.qualifications, experience_years=EXCLUDED.experience_years,
       clinic_name=EXCLUDED.clinic_name, city=EXCLUDED.city, bio=EXCLUDED.bio, phone=EXCLUDED.phone,
       verification_status = CASE WHEN doctor_profiles.verification_status = 'verified' THEN 'pending' ELSE doctor_profiles.verification_status END,
       updated_at=now()
     RETURNING specialization, qualifications, experience_years, clinic_name, city, bio, phone, accepting_patients, verification_status`,
    [req.user.id, values[0], values[1], experience, values[2] || null, values[3], values[4] || null, values[5] || null]
  );
  res.json({ profile: rows[0], message: 'Profile saved. It must be verified before appearing in the doctor directory.' });
});

const listRequests = asyncHandler(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT r.id, r.message, r.created_at, u.id AS patient_id, u.name AS patient_name, u.email AS patient_email
     FROM doctor_patient_requests r JOIN users u ON u.id = r.patient_id
     WHERE r.doctor_id = $1 AND r.status = 'pending' ORDER BY r.created_at ASC`, [req.user.id]
  );
  res.json({ requests: rows });
});

const respondRequest = asyncHandler(async (req, res) => {
  const requestId = Number(req.params.requestId);
  const status = req.body.action;
  if (!Number.isSafeInteger(requestId) || !['accepted', 'rejected'].includes(status)) {
    throw new AppError(400, 'Choose accept or reject for a valid request.');
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
      `SELECT id, doctor_id, patient_id FROM doctor_patient_requests
       WHERE id = $1 AND doctor_id = $2 AND status = 'pending' FOR UPDATE`, [requestId, req.user.id]
    );
    if (!result.rowCount) throw new AppError(404, 'Pending request not found.');
    const request = result.rows[0];
    if (status === 'accepted') {
      const verification = await client.query(
        `SELECT 1 FROM doctor_profiles WHERE user_id=$1 AND verification_status='verified'`, [req.user.id]
      );
      if (!verification.rowCount) throw new AppError(403, 'Your doctor profile must be verified before accepting patients.');
      await client.query(
        `INSERT INTO doctor_patient_assignments (doctor_id, patient_id, status, assigned_at, disconnected_at, disconnected_by)
         VALUES ($1, $2, 'active', now(), NULL, NULL)
         ON CONFLICT (doctor_id, patient_id) DO UPDATE SET status='active', assigned_at=now(), disconnected_at=NULL, disconnected_by=NULL`,
        [request.doctor_id, request.patient_id]
      );
    }
    await client.query(`UPDATE doctor_patient_requests SET status = $1, updated_at = now() WHERE id = $2`, [status, requestId]);
    await client.query('COMMIT');
    res.json({ message: status === 'accepted' ? 'Patient connected successfully.' : 'Request rejected.' });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { client.release(); }
});

const doctorDisconnect = asyncHandler(async (req, res) => {
  const patientId = Number(req.params.patientId);
  if (!Number.isSafeInteger(patientId) || patientId <= 0) throw new AppError(400, 'Invalid patient.');
  const { rowCount } = await pool.query(
    `UPDATE doctor_patient_assignments SET status='disconnected', disconnected_by='doctor', disconnected_at=now()
     WHERE doctor_id=$1 AND patient_id=$2 AND status='active'`, [req.user.id, patientId]
  );
  if (!rowCount) throw new AppError(404, 'Active patient connection not found.');
  res.json({ message: 'Patient connection ended.' });
});

module.exports = { getProfile, updateProfile, listRequests, respondRequest, doctorDisconnect };
