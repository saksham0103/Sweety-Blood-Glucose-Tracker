const test = require('node:test');
const assert = require('node:assert/strict');
const {
  isValidDateString,
  addDays,
  todayInTimeZone,
  getDailyRange,
  getMonthToDateRange,
  getPreviousMonthRange,
} = require('../src/utils/dateRanges');

test('the three report ranges for 15 Oct 2026 (the example in the brief)', () => {
  assert.deepEqual(getDailyRange('2026-10-15'), { from: '2026-10-15', to: '2026-10-15' });
  assert.deepEqual(getMonthToDateRange('2026-10-15'), { from: '2026-10-01', to: '2026-10-15' });
  assert.deepEqual(getPreviousMonthRange('2026-10-15'), { from: '2026-09-01', to: '2026-09-30' });
});

test('previous month works across a year boundary', () => {
  assert.deepEqual(getPreviousMonthRange('2026-01-20'), { from: '2025-12-01', to: '2025-12-31' });
});

test('previous month handles February and leap years', () => {
  assert.deepEqual(getPreviousMonthRange('2026-03-10'), { from: '2026-02-01', to: '2026-02-28' });
  assert.deepEqual(getPreviousMonthRange('2028-03-10'), { from: '2028-02-01', to: '2028-02-29' });
});

test('month-to-date on the 1st is a single day', () => {
  assert.deepEqual(getMonthToDateRange('2026-10-01'), { from: '2026-10-01', to: '2026-10-01' });
});

test('isValidDateString and addDays', () => {
  assert.equal(isValidDateString('2026-10-15'), true);
  assert.equal(isValidDateString('2026-13-01'), false);
  assert.equal(isValidDateString('2026-2-3'), false);
  assert.equal(isValidDateString(20261015), false);
  assert.equal(addDays('2026-10-01', -1), '2026-09-30');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

test('todayInTimeZone follows the time zone, not the server clock', () => {
  const moment = new Date('2026-10-14T20:00:00Z'); // 01:30 on the 15th in India
  assert.equal(todayInTimeZone('Asia/Kolkata', moment), '2026-10-15');
  assert.equal(todayInTimeZone('UTC', moment), '2026-10-14');
});
