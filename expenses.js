// Store money as integer sen. Only the display uses decimal ringgit.
function parseSen(raw) {
  const value = raw.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return null;

  const [ringgit, fraction = ''] = value.split('.');
  const sen = Number(ringgit) * 100 + Number(fraction.padEnd(2, '0'));
  return sen > 0 && sen <= 99999999 ? sen : null;
}

function totalSen(expenses) {
  return expenses.reduce((sum, expense) => sum + expense.sen, 0);
}

function filterByCategory(expenses, category) {
  if (category === 'All') return expenses;
  return expenses.filter(expense => expense.category === category);
}

// The browser loads this file directly. Node imports the same functions for tests.
if (typeof module !== 'undefined') {
  module.exports = { parseSen, totalSen, filterByCategory };
}
