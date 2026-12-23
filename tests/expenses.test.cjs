const test = require('node:test');
const assert = require('node:assert/strict');
const { parseSen, totalSen, filterByCategory } = require('../expenses.js');

test('Convert ringgit to integer sen, including both limits', () => {
  assert.equal(parseSen('0.01'), 1);
  assert.equal(parseSen('12'), 1200);
  assert.equal(parseSen(' 12.5 '), 1250);
  assert.equal(parseSen('999999.99'), 99999999);
});

test('Reject empty, malformed, non-positive and excessive amounts', () => {
  const invalid = ['', '  ', '0', '0.00', '-2', '1.234', '1e2', '5abc', '1000000'];
  for (const input of invalid) {
    assert.equal(parseSen(input), null, 'Invalid amount: ' + input);
  }
});

test('RM 0.10 plus RM 0.20 adds up to exactly 30 sen', () => {
  const expenses = [{ sen: parseSen('0.10') }, { sen: parseSen('0.20') }];
  assert.equal(totalSen(expenses), 30);
  assert.equal(totalSen([]), 0);
});

const sample = [
  { id: 1, category: 'Food', sen: 1250 },
  { id: 2, category: 'Transport', sen: 1500 },
  { id: 3, category: 'Food', sen: 800 },
];

test('Filter by category and calculate its subtotal', () => {
  const food = filterByCategory(sample, 'Food');
  assert.deepEqual(food, [sample[0], sample[2]]);
  assert.equal(totalSen(food), 2050);
  assert.equal(totalSen(filterByCategory(sample, 'All')), 3550);
  assert.deepEqual(filterByCategory(sample, 'Education'), []);
});

test('Delete from a filtered view by ID and keep the other categories', () => {
  const selected = filterByCategory(sample, 'Food')[1];
  const remaining = sample.filter(expense => expense.id !== selected.id);
  assert.equal(totalSen(remaining), 2750);
  assert.equal(totalSen(filterByCategory(remaining, 'Food')), 1250);
});

test('Convert RM 8.05 to sen correctly', () => {
  assert.equal(parseSen('8.05'), 805);
});