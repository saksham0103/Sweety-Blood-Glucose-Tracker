const { pool } = require('../config/db');

async function main() {
  const [doctorEmail, patientEmail] = process.argv.slice(2);
  if (!doctorEmail || !patientEmail) {
    throw new Error('Usage: node src/db/assignPatient.js doctor@example.com patient@example.com');
  }
  const { rows: doctors } = await pool.query(
    "SELECT id, name FROM users WHERE email = $1 AND role = 'doctor'",
    [doctorEmail.trim().toLowerCase()]
  );
  const { rows: patients } = await pool.query(
    "SELECT id, name FROM users WHERE email = $1 AND role = 'patient'",
    [patientEmail.trim().toLowerCase()]
  );
  if (!doctors[0]) throw new Error('Doctor account not found. Create the doctor account first.');
  if (!patients[0]) throw new Error('Patient account not found. The patient must register first.');
  await pool.query(
    `INSERT INTO doctor_patient_assignments (doctor_id, patient_id)
     VALUES ($1, $2) ON CONFLICT DO NOTHING`,
    [doctors[0].id, patients[0].id]
  );
  console.log(`${patients[0].name} is assigned to ${doctors[0].name}.`);
}

main().catch((error) => {
  console.error('Could not assign patient:', error.message);
  process.exitCode = 1;
}).finally(() => pool.end());
