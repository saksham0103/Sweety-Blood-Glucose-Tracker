const { SLOT_LABELS, MIN_VALUE, MAX_VALUE } = require('./constants');
const { isValidDateString } = require('./dateRanges');

// Each validator returns an error message, or null when the input is fine.

function validateValue(raw) {
  if (raw === undefined || raw === null || String(raw).trim() === '') {
    return 'Please enter a glucose value.';
  }
  const text = String(raw).trim();
  const number = Number(text);
  if (!/^\d+$/.test(text) || number < MIN_VALUE || number > MAX_VALUE) {
    return `Value must be between ${MIN_VALUE} and ${MAX_VALUE} mg/dl.`;
  }
  return null;
}

function validateDate(date, today) {
  if (!date) return 'Please choose a date.';
  if (!isValidDateString(date)) return 'Please enter a valid date.';
  if (date > today) return 'Date cannot be in the future.'; // 'YYYY-MM-DD' strings compare correctly
  return null;
}

function validateSlot(slot) {
  if (!slot || !Object.prototype.hasOwnProperty.call(SLOT_LABELS, slot)) {
    return 'Please choose a time slot.';
  }
  return null;
}

/** Returns { value?, date?, slot? } containing only the fields that have a problem. */
function validateReadingInput({ value, date, slot }, today) {
  const errors = {};
  const valueError = validateValue(value);
  const dateError = validateDate(date, today);
  const slotError = validateSlot(slot);
  if (valueError) errors.value = valueError;
  if (dateError) errors.date = dateError;
  if (slotError) errors.slot = slotError;
  return errors;
}

function validateRegistration({ name, email, password }) {
  const errors = {};
  if (typeof name !== 'string' || name.trim().length < 2) {
    errors.name = 'Please enter your name.';
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (typeof password !== 'string' || password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  } else if (password.length > 72) {
    errors.password = 'Password must be at most 72 characters.'; // bcrypt ignores anything longer
  }
  return errors;
}

const firstError = (errors) => Object.values(errors)[0];

module.exports = {
  validateValue,
  validateDate,
  validateSlot,
  validateReadingInput,
  validateRegistration,
  firstError,
};
