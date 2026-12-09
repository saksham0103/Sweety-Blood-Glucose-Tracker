
export const SLOTS = [
  { value: 'morning', label: 'Morning (fasting)', shortLabel: 'Morning' },
  { value: 'after_breakfast', label: 'After breakfast', shortLabel: 'Breakfast' },
  { value: 'after_lunch', label: 'After lunch', shortLabel: 'Lunch' },
  { value: 'after_dinner', label: 'After dinner', shortLabel: 'Dinner' },
];

export const MIN_VALUE = 40;
export const MAX_VALUE = 600;

export function glucoseStatus(value) {
  if (value < 70) {
    return { key: 'low', label: 'Low', description: 'Below 70 mg/dL' };
  }

  if (value > 180) {
    return { key: 'high', label: 'High', description: 'Above 180 mg/dL' };
  }

  return {
    key: 'in-range',
    label: 'In range',
    description: 'Within the app display range',
  };
}
