const { pool } = require('../config/db');
async function main() {
  const email = (process.argv[2] || '').trim().toLowerCase();
  const action = process.argv[3] || 'verify';
  if (!email || !['verify', 'reject'].includes(action)) {
    throw new Error('Usage: npm run db:verify-doctor -- "doctor@example.com" verify|reject');
  }
  const status = action === 'verify' ? 'verified' : 'rejected';
  const { rows } = await pool.query(
    `UPDATE doctor_profiles p SET verification_status=$1, updated_at=now()
     FROM users u WHERE p.user_id=u.id AND u.email=$2 AND u.role='doctor'
       AND p.specialization <> '' AND p.qualifications <> '' AND p.city <> ''
     RETURNING u.name, u.email, p.verification_status`, [status, email]
  );
  if (!rows.length) throw new Error('Doctor profile not found.');
  console.log('Doctor profile updated:', rows[0]);
}
main().catch((err) => { console.error('Could not update doctor verification:', err.message); process.exitCode=1; }).finally(() => pool.end());
