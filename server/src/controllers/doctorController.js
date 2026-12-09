const { pool } = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const config = require('../config');
const {
  isValidDateString,
  todayInTimeZone,
  getDailyRange,
  getMonthToDateRange,
  getPreviousMonthRange,
} = require('../utils/dateRanges');
const { buildReport } = require('../services/reportService');

const listPatients = asyncHandler(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT u.id, u.name, u.email, a.assigned_at,
            COUNT(r.id)::int AS reading_count,
            MAX(r.reading_date) AS last_reading_date
     FROM doctor_patient_assignments a
     JOIN users u ON u.id = a.patient_id AND u.role = 'patient'
     LEFT JOIN readings r ON r.user_id = u.id
     WHERE a.doctor_id = $1 AND a.status = 'active'
     GROUP BY u.id, u.name, u.email, a.assigned_at
     ORDER BY u.name`,
    [req.user.id]
  );
  res.json({ patients: rows });
});

const patientReport = asyncHandler(async (req, res) => {
  const patientId = Number(req.params.patientId);
  if (!Number.isSafeInteger(patientId) || patientId <= 0) {
    throw new AppError(400, 'Invalid patient ID.');
  }

  const assignment = await pool.query(
    `SELECT 1 FROM doctor_patient_assignments
     WHERE doctor_id = $1 AND patient_id = $2 AND status = 'active'`,
    [req.user.id, patientId]
  );
  if (!assignment.rowCount) {
    throw new AppError(404, 'Patient not found in your assigned list.');
  }

  const type = req.params.type;
  const rangeBuilders = {
    daily: getDailyRange,
    'month-to-date': getMonthToDateRange,
    monthly: getPreviousMonthRange,
  };
  const getRange = rangeBuilders[type];
  if (!getRange) throw new AppError(404, 'Report type not found.');

  const date = req.query.date || todayInTimeZone(config.timeZone);
  if (!isValidDateString(date)) throw new AppError(400, 'Please enter a valid date.');

  const report = await buildReport(patientId, type, getRange(date), type === 'daily');
  res.json({ patientId, ...report });
});

module.exports = { listPatients, patientReport };
