const { pool } = require('../config/db');
const { SLOT_LABELS, SLOT_ORDER } = require('../utils/constants');
const { computeStats } = require('../utils/stats');
const cacheService = require('../utils/cacheService');

const CACHE_TTL_SECONDS = 300;

function createCacheKey(userId, type, range, includeReadings) {
  const readingsPart = includeReadings ? 'with-readings' : 'summary';

  return [
    'reports',
    userId,
    type,
    range.from,
    range.to,
    readingsPart,
  ].join(':');
}

async function buildReport(userId, type, range, includeReadings = false) {
  const cacheKey = createCacheKey(
    userId,
    type,
    range,
    includeReadings
  );

  const cachedReport = await cacheService.get(cacheKey);

  if (cachedReport !== null) {
    return cachedReport;
  }

  const { rows } = await pool.query(
    `SELECT id, reading_date, slot, value
     FROM readings
     WHERE user_id = $1
       AND reading_date BETWEEN $2 AND $3
     ORDER BY reading_date,
       array_position($4::text[], slot::text)`,
    [userId, range.from, range.to, SLOT_ORDER]
  );

  const report = {
    type,
    range,
    summary: computeStats(rows.map((row) => row.value)),
  };

  if (includeReadings) {
    report.readings = rows.map((row) => ({
      id: row.id,
      date: row.reading_date,
      slot: row.slot,
      slotLabel: SLOT_LABELS[row.slot],
      value: row.value,
    }));
  }

  await cacheService.set(
    cacheKey,
    report,
    CACHE_TTL_SECONDS
  );

  return report;
}

module.exports = {
  buildReport,
};