const test = require('node:test');
const assert = require('node:assert/strict');
const { computeStats } = require('../src/utils/stats');

test('computes highest, lowest, average and count', () => {
  assert.deepEqual(computeStats([100, 150, 200]), { count: 3, highest: 200, lowest: 100, average: 150 });
});

test('rounds the average to 1 decimal', () => {
  assert.equal(computeStats([101, 102, 102]).average, 101.7); // 101.666...
  assert.equal(computeStats([100, 101]).average, 100.5);
});

test('a single reading', () => {
  assert.deepEqual(computeStats([88]), { count: 1, highest: 88, lowest: 88, average: 88 });
});

test('no readings gives an empty summary', () => {
  assert.deepEqual(computeStats([]), { count: 0, highest: null, lowest: null, average: null });
});
