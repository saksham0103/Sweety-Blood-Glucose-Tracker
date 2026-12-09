CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,   -- always stored lower-case
  password_hash TEXT NOT NULL,
  role          VARCHAR(20) NOT NULL DEFAULT 'patient' CHECK (role IN ('patient', 'doctor', 'admin')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS readings (
  id           SERIAL PRIMARY KEY,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reading_date DATE NOT NULL,
  slot         VARCHAR(20) NOT NULL
               CHECK (slot IN ('morning', 'after_breakfast', 'after_lunch', 'after_dinner')),
  value        INTEGER NOT NULL CHECK (value BETWEEN 40 AND 600),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Safety net: even if two requests race, the database refuses a second reading for a slot.
  CONSTRAINT readings_one_per_slot UNIQUE (user_id, reading_date, slot)
);

CREATE INDEX IF NOT EXISTS idx_readings_user_date ON readings (user_id, reading_date);


-- Existing installations are upgraded safely when db:migrate is run again.
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'patient';
DO $$
DECLARE role_constraint TEXT;
BEGIN
  SELECT conname INTO role_constraint FROM pg_constraint
  WHERE conrelid = 'users'::regclass AND contype = 'c' AND pg_get_constraintdef(oid) ILIKE '%role%';
  IF role_constraint IS NOT NULL THEN
    EXECUTE format('ALTER TABLE users DROP CONSTRAINT %I', role_constraint);
  END IF;
  ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('patient', 'doctor', 'admin'));
END $$;

CREATE TABLE IF NOT EXISTS doctor_patient_assignments (
  doctor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  patient_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (doctor_id, patient_id),
  CONSTRAINT doctor_patient_not_self CHECK (doctor_id <> patient_id)
);

CREATE INDEX IF NOT EXISTS idx_doctor_patient_patient
  ON doctor_patient_assignments (patient_id);

CREATE TABLE IF NOT EXISTS doctor_profiles (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  specialization VARCHAR(100) NOT NULL DEFAULT '',
  qualifications VARCHAR(250) NOT NULL DEFAULT '',
  experience_years INTEGER NOT NULL DEFAULT 0 CHECK (experience_years BETWEEN 0 AND 70),
  clinic_name VARCHAR(150),
  city VARCHAR(100) NOT NULL DEFAULT '',
  bio VARCHAR(1000),
  phone VARCHAR(30),
  accepting_patients BOOLEAN NOT NULL DEFAULT TRUE,
  verification_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  verification_note VARCHAR(500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS doctor_patient_requests (
  id SERIAL PRIMARY KEY,
  doctor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  patient_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message VARCHAR(500) NOT NULL DEFAULT '',
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT doctor_request_not_self CHECK (doctor_id <> patient_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_pending_doctor_request
  ON doctor_patient_requests (doctor_id, patient_id) WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS idx_doctor_requests_inbox
  ON doctor_patient_requests (doctor_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_patient_requests
  ON doctor_patient_requests (patient_id, created_at DESC);

ALTER TABLE doctor_patient_assignments ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'active';
ALTER TABLE doctor_patient_assignments ADD COLUMN IF NOT EXISTS disconnected_at TIMESTAMPTZ;
ALTER TABLE doctor_patient_assignments ADD COLUMN IF NOT EXISTS disconnected_by VARCHAR(20);

INSERT INTO doctor_profiles (user_id)
SELECT id FROM users WHERE role = 'doctor'
ON CONFLICT (user_id) DO NOTHING;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'doctor_patient_assignments_status_check'
  ) THEN
    ALTER TABLE doctor_patient_assignments
      ADD CONSTRAINT doctor_patient_assignments_status_check
      CHECK (status IN ('active', 'disconnected'));
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'doctor_patient_assignments_disconnected_by_check'
  ) THEN
    ALTER TABLE doctor_patient_assignments
      ADD CONSTRAINT doctor_patient_assignments_disconnected_by_check
      CHECK (disconnected_by IS NULL OR disconnected_by IN ('patient', 'doctor'));
  END IF;
END $$;
