
import { MAX_VALUE, MIN_VALUE, SLOTS } from './constants';
import { todayLocal } from './dates';

export function validateReadingForm({ date, slot, value }) {
  if (!date) return 'Please select a date.';

  if (date > todayLocal()) {
    return 'Future dates are not allowed.';
  }

  if (!SLOTS.some((item) => item.value === slot)) {
    return 'Please select a valid time slot.';
  }

  if (value === '' || value === null || value === undefined) {
    return 'Please enter your glucose reading.';
  }

  const numericValue = Number(value);

  if (!Number.isInteger(numericValue)) {
    return 'Please enter a whole number.';
  }

  if (numericValue < MIN_VALUE || numericValue > MAX_VALUE) {
    return `Reading must be between ${MIN_VALUE} and ${MAX_VALUE} mg/dL.`;
  }

  return '';
}
