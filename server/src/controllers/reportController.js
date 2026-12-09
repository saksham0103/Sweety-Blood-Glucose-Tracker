
const config = require('../config');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const {
  isValidDateString,
  todayInTimeZone,
  getDailyRange,
  getMonthToDateRange,
  getPreviousMonthRange,
} = require('../utils/dateRanges');

const { buildReport } = require('../services/reportService');

/** Makes a route handler for one report type. `?date=YYYY-MM-DD` is optional (defaults to today). */
function reportHandler(type, getRange, includeReadings = false) {
  return asyncHandler(async (req, res) => {
    const date = req.query.date || todayInTimeZone(config.timeZone);

    if (!isValidDateString(date)) {
      throw new AppError(400, 'Please enter a valid date.');
    }

    const report = await buildReport(
      req.user.id,
      type,
      getRange(date),
      includeReadings
    );

    res.json(report);
  });
}

module.exports = {
  daily: reportHandler('daily', getDailyRange, true),
  monthToDate: reportHandler('month-to-date', getMonthToDateRange),
  monthly: reportHandler('monthly', getPreviousMonthRange),
};
