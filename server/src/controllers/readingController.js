
const config = require('../config');
const { pool } = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { SLOT_LABELS, SLOT_ORDER } = require('../utils/constants');
const {
  isValidDateString,
  todayInTimeZone,
} = require('../utils/dateRanges');
const {
  validateReadingInput,
  firstError,
} = require('../utils/validators');

const readingService = require('../services/readingService');

const toDto = (row) => ({
  id: row.id,
  date: row.reading_date,
  slot: row.slot,
  slotLabel: SLOT_LABELS[row.slot],
  value: row.value,
});

/** Validates the body and returns clean { date, slot, value } or throws a 400. */
function parseReadingInput(input) {
  const today = todayInTimeZone(config.timeZone);
  const errors = validateReadingInput(input, today);

  if (Object.keys(errors).length > 0) {
    throw new AppError(400, firstError(errors), errors);
  }

  return {
    date: input.date,
    slot: input.slot,
    value: Number(input.value),
  };
}

// GET /api/readings?date=&from=&to=&page=1&limit=20
const list = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(
    Math.max(parseInt(req.query.limit, 10) || 20, 1),
    100
  );

  const conditions = ['user_id = $1'];
  const params = [req.user.id];

  const filters = [
    ['date', '=', req.query.date],
    ['from', '>=', req.query.from],
    ['to', '<=', req.query.to],
  ];

  for (const [name, operator, value] of filters) {
    if (value === undefined) continue;

    if (!isValidDateString(value)) {
      throw new AppError(
        400,
        `"${name}" must be a date like 2026-10-15.`
      );
    }

    params.push(value);
    conditions.push(`reading_date ${operator} $${params.length}`);
  }

  const where = conditions.join(' AND ');

  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS total
     FROM readings
     WHERE ${where}`,
    params
  );

  const total = countResult.rows[0].total;

  const { rows } = await pool.query(
    `SELECT *
     FROM readings
     WHERE ${where}
     ORDER BY reading_date DESC,
       array_position($${params.length + 1}::text[], slot::text)
     LIMIT $${params.length + 2}
     OFFSET $${params.length + 3}`,
    [
      ...params,
      SLOT_ORDER,
      limit,
      (page - 1) * limit,
    ]
  );

  res.json({
    data: rows.map(toDto),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
});

// POST /api/readings
const create = asyncHandler(async (req, res) => {
  const input = parseReadingInput(req.body);

  const reading = await readingService.createReading(
    req.user.id,
    input
  );

  res.status(201).json({
    reading: toDto(reading),
  });
});

// PUT /api/readings/:id
const update = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    throw new AppError(404, 'Reading not found.');
  }

  const input = parseReadingInput(req.body);

  const reading = await readingService.updateReading(
    req.user.id,
    id,
    input
  );

  res.json({
    reading: toDto(reading),
  });
});

// DELETE /api/readings/:id
const remove = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    throw new AppError(404, 'Reading not found.');
  }

  await readingService.deleteReading(req.user.id, id);

  res.status(204).end();
});

module.exports = {
  list,
  create,
  update,
  remove,
};
