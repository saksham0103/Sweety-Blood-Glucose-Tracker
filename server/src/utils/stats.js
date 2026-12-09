/** Highest, lowest, average (1 decimal) and count for a list of numbers. */
function computeStats(values) {
  if (values.length === 0) {
    return { count: 0, highest: null, lowest: null, average: null };
  }
  const sum = values.reduce((total, value) => total + value, 0);
  return {
    count: values.length,
    highest: Math.max(...values),
    lowest: Math.min(...values),
    average: Math.round((sum / values.length) * 10) / 10,
  };
}

module.exports = { computeStats };
