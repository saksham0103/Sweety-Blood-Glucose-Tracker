const test = require('node:test');
const assert = require('node:assert/strict');
const { validateValue, validateDate, validateSlot, validateReadingInput, validateRegistration } = require('../src/utils/validators');

const TODAY = '2026-10-15';

test('value is required', () => {
  for (const empty of [undefined, null, '', '   ']) {
    assert.equal(validateValue(empty), 'Please enter a glucose value.');
  }
});

test('value must be a whole number between 40 and 600', () => {
  const message = 'Value must be between 40 and 600 mg/dl.';
  for (const bad of [39, 601, '12.5', 99.5, 'abc', -80, '1e2']) {
    assert.equal(validateValue(bad), message, `expected ${bad} to be rejected`);
  }
  for (const good of [40, 600, 120, '120', ' 95 ']) {
    assert.equal(validateValue(good), null, `expected ${good} to be accepted`);
  }
});

test('date cannot be in the future', () => {
  assert.equal(validateDate('2026-10-16', TODAY), 'Date cannot be in the future.');
  assert.equal(validateDate('2026-10-15', TODAY), null);
  assert.equal(validateDate('2026-10-14', TODAY), null);
});

test('date must be a real calendar date', () => {
  assert.equal(validateDate('', TODAY), 'Please choose a date.');
  assert.equal(validateDate('15/10/2026', TODAY), 'Please enter a valid date.');
  assert.equal(validateDate('2026-02-30', TODAY), 'Please enter a valid date.');
});

test('slot must be one of the four slots', () => {
  assert.equal(validateSlot('after_lunch'), null);
  assert.equal(validateSlot('midnight'), 'Please choose a time slot.');
  assert.equal(validateSlot('toString'), 'Please choose a time slot.'); // not fooled by object properties
  assert.equal(validateSlot(undefined), 'Please choose a time slot.');
});

test('validateReadingInput returns only the fields that have errors', () => {
  assert.deepEqual(validateReadingInput({ value: 120, date: '2026-10-15', slot: 'morning' }, TODAY), {});
  const errors = validateReadingInput({ value: '', date: '2027-01-01', slot: 'morning' }, TODAY);
  assert.deepEqual(Object.keys(errors).sort(), ['date', 'value']);
});

test('registration rules', () => {
  assert.deepEqual(validateRegistration({ name: 'Asha', email: 'asha@example.com', password: 'longenough1' }), {});
  const errors = validateRegistration({ name: '', email: 'not-an-email', password: 'short' });
  assert.deepEqual(Object.keys(errors).sort(), ['email', 'name', 'password']);
});
