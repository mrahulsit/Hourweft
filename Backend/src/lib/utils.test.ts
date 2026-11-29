import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeMissingWeekdays,
  formatDateKey,
  getDaysInMonth,
  getMonthEnd,
  getMonthStart,
  getWeekdaysInMonth,
  parseMonth,
} from './utils';

test('getDaysInMonth handles leap years', () => {
  assert.equal(getDaysInMonth(2, 2024), 29);
  assert.equal(getDaysInMonth(2, 2026), 28);
  assert.equal(getDaysInMonth(12, 2026), 31);
});

test('month boundaries are the first and last instant in UTC', () => {
  assert.equal(getMonthStart(11, 2026).toISOString(), '2026-11-01T00:00:00.000Z');
  assert.equal(getMonthEnd(11, 2026).toISOString(), '2026-11-30T23:59:59.999Z');
});

test('parseMonth keeps valid input and falls back on out-of-range values', () => {
  assert.deepEqual(parseMonth('3', '2025'), { month: 3, year: 2025 });

  const fallback = parseMonth(undefined, undefined, 'UTC');
  assert.deepEqual(parseMonth('13', '1800', 'UTC'), fallback);
  assert.deepEqual(parseMonth('abc', 'xyz', 'UTC'), fallback);
});

test('getWeekdaysInMonth skips weekends', () => {
  const weekdays = getWeekdaysInMonth(11, 2026);
  assert.equal(weekdays.length, 21);
  assert.ok(weekdays.every((d) => d.getUTCDay() !== 0 && d.getUTCDay() !== 6));
  assert.equal(formatDateKey(weekdays[0]), '2026-11-02');
});

test('computeMissingWeekdays returns only unlogged weekdays', () => {
  const logged = new Set(getWeekdaysInMonth(11, 2026).map(formatDateKey));
  logged.delete('2026-11-10');
  logged.delete('2026-11-27');
  assert.deepEqual(computeMissingWeekdays(11, 2026, logged).map(formatDateKey), ['2026-11-10', '2026-11-27']);
});
