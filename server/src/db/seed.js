const bcrypt = require('bcryptjs');
const config = require('../config');
const { pool } = require('../config/db');
const { SLOT_ORDER } = require('../utils/constants');
const { addDays, todayInTimeZone } = require('../utils/dateRanges');

const DEMO = { name: 'Demo Patient', email: 'demo@sweety.app', password: 'Demo@1234' };
const DAYS_BACK = 45; // covers this month and the whole previous month

// Typical values per slot, so the sample data looks realistic.
const BASE_VALUE = { morning: 105, after_breakfast: 150, after_lunch: 145, after_dinner: 140 };

// Small deterministic random generator, so every seed run gives the same data.
function makeRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

async function seed() {
  const random = makeRandom(42);
  const passwordHash = await bcrypt.hash(DEMO.password, 10);

  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
     RETURNING id`,
    [DEMO.name, DEMO.email, passwordHash]
  );
  const userId = rows[0].id;

  const today = todayInTimeZone(config.timeZone);
  let inserted = 0;

  for (let offset = DAYS_BACK; offset >= 0; offset -= 1) {
    const date = addDays(today, -offset);
    for (const slot of SLOT_ORDER) {
      if (random() < 0.15) continue; // the patient forgot some readings
      const value = Math.round(BASE_VALUE[slot] + (random() - 0.5) * 80);
      const result = await pool.query(
        `INSERT INTO readings (user_id, reading_date, slot, value)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, reading_date, slot) DO NOTHING`,
        [userId, date, slot, Math.min(Math.max(value, 40), 600)]
      );
      inserted += result.rowCount;
    }
  }

  console.log(`Demo user ready: ${DEMO.email} / ${DEMO.password}`);
  console.log(`Added ${inserted} new sample readings.`);
}

seed()
  .catch((err) => {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
