// All dates are plain 'YYYY-MM-DD' strings. We never use local time here,
// so the results are the same on every machine.

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const pad = (n) => String(n).padStart(2, '0');

function splitDate(value) {
  return value.split('-').map(Number);
}

/** True only for real calendar dates ('2026-02-30' is rejected). */
function isValidDateString(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return false;
  const [y, m, d] = splitDate(value);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

function addDays(value, days) {
  const [y, m, d] = splitDate(value);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** Today's date ('YYYY-MM-DD') in the given IANA time zone, e.g. 'Asia/Kolkata'. */
function todayInTimeZone(timeZone, now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

function getDailyRange(date) {
  return { from: date, to: date };
}

/** 1st of the selected date's month up to the selected date. */
function getMonthToDateRange(date) {
  const [y, m] = splitDate(date);
  return { from: `${y}-${pad(m)}-01`, to: date };
}

/** The whole month before the selected date's month. */
function getPreviousMonthRange(date) {
  const [y, m] = splitDate(date);
  const prevYear = m === 1 ? y - 1 : y;
  const prevMonth = m === 1 ? 12 : m - 1;
  const lastDay = new Date(Date.UTC(y, m - 1, 0)).getUTCDate(); // day 0 = last day of previous month
  return { from: `${prevYear}-${pad(prevMonth)}-01`, to: `${prevYear}-${pad(prevMonth)}-${pad(lastDay)}` };
}

module.exports = {
  isValidDateString,
  addDays,
  todayInTimeZone,
  getDailyRange,
  getMonthToDateRange,
  getPreviousMonthRange,
};
