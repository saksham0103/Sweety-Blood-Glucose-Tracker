const { pool, withTransaction } = require('../config/db');
const AppError = require('../utils/AppError');
const { SLOT_LABELS, MAX_PER_DAY } = require('../utils/constants');
const cacheService = require('../utils/cacheService');

function withArticle(label) {
  return `${/^[aeiou]/i.test(label) ? 'an' : 'a'} ${label}`;
}

async function lockUser(client, userId) {
  await client.query(
    'SELECT id FROM users WHERE id = $1 FOR UPDATE',
    [userId]
  );
}

async function assertCanSave(client, {
  userId,
  date,
  slot,
  excludeId = null,
}) {
  const { rows } = await client.query(
    `SELECT id, slot
     FROM readings
     WHERE user_id = $1
       AND reading_date = $2
       AND ($3::int IS NULL OR id <> $3::int)`,
    [userId, date, excludeId]
  );

  if (rows.length >= MAX_PER_DAY) {
    const message = `You can add only ${MAX_PER_DAY} readings per day.`;
    throw new AppError(400, message, { date: message });
  }

  if (rows.some((row) => row.slot === slot)) {
    const message = `You already have ${withArticle(SLOT_LABELS[slot])} reading for this date.`;
    throw new AppError(409, message, { slot: message });
  }
}

async function invalidateUserReports(userId) {
  await cacheService.removeByPattern(`reports:${userId}:*`);
}

async function createReading(userId, input) {
  const reading = await withTransaction(async (client) => {
    await lockUser(client, userId);

    await assertCanSave(client, {
      userId,
      date: input.date,
      slot: input.slot,
    });

    const { rows } = await client.query(
      `INSERT INTO readings
        (user_id, reading_date, slot, value)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [userId, input.date, input.slot, input.value]
    );

    return rows[0];
  });

  await invalidateUserReports(userId);

  return reading;
}

async function updateReading(userId, readingId, input) {
  const reading = await withTransaction(async (client) => {
    await lockUser(client, userId);

    const existing = await client.query(
      `SELECT id
       FROM readings
       WHERE id = $1 AND user_id = $2`,
      [readingId, userId]
    );

    if (existing.rows.length === 0) {
      throw new AppError(404, 'Reading not found.');
    }

    await assertCanSave(client, {
      userId,
      date: input.date,
      slot: input.slot,
      excludeId: readingId,
    });

    const { rows } = await client.query(
      `UPDATE readings
       SET reading_date = $1,
           slot = $2,
           value = $3,
           updated_at = now()
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [input.date, input.slot, input.value, readingId, userId]
    );

    return rows[0];
  });

  await invalidateUserReports(userId);

  return reading;
}

async function deleteReading(userId, readingId) {
  const { rowCount } = await pool.query(
    `DELETE FROM readings
     WHERE id = $1 AND user_id = $2`,
    [readingId, userId]
  );

  if (rowCount === 0) {
    throw new AppError(404, 'Reading not found.');
  }

  await invalidateUserReports(userId);

  return true;
}

module.exports = {
  createReading,
  updateReading,
  deleteReading,
};