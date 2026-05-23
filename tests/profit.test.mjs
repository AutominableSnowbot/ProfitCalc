import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateGrowth, formatMoney, formatPercent } from '../src/profit.js';

test('calculateGrowth compounds profit over each period', () => {
  const rows = calculateGrowth({ principal: 1000, ratePercent: 10, periods: 3, mode: 'compound' });

  assert.deepEqual(rows.map((row) => row.period), [0, 1, 2, 3]);
  assert.deepEqual(rows.map((row) => Number(row.amount.toFixed(2))), [1000, 1100, 1210, 1331]);
  assert.deepEqual(rows.map((row) => Number(row.profit.toFixed(2))), [0, 100, 210, 331]);
});

test('calculateGrowth can show simple non-compounding profit', () => {
  const rows = calculateGrowth({ principal: 1000, ratePercent: 10, periods: 3, mode: 'simple' });

  assert.deepEqual(rows.map((row) => Number(row.amount.toFixed(2))), [1000, 1100, 1200, 1300]);
  assert.deepEqual(rows.map((row) => Number(row.periodProfit.toFixed(2))), [0, 100, 100, 100]);
});

test('calculateGrowth validates numeric inputs', () => {
  assert.throws(() => calculateGrowth({ principal: -1, ratePercent: 10, periods: 3 }), /starting amount/i);
  assert.throws(() => calculateGrowth({ principal: 100, ratePercent: -101, periods: 3 }), /profit rate/i);
  assert.throws(() => calculateGrowth({ principal: 100, ratePercent: 10, periods: 0 }), /periods/i);
});

test('formatters produce readable values', () => {
  assert.equal(formatMoney(1331, 'USD'), '$1,331.00');
  assert.equal(formatPercent(10), '10%');
  assert.equal(formatPercent(2.5), '2.5%');
});
