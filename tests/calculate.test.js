import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIELD_IDS, parseValue, isIncomplete, calculate, breakdown, formatNumber } from '../src/lib/calculate.js';

// The original site's formula, copied verbatim from the old script.js. It had a
// third input (num3 = expenses) that was later removed from the site because it was
// always 0, so comparisons below pass 0 there.
function legacy([num1, num2, num3, num4, num5, num6, num7, num8, num9, num10]) {
  const A = num1 - num2;
  const B = num3;
  const C = num5 - num4;
  const D = num6;
  const E = num8 - num7;
  const F = num10 - num9;
  return D + F + A - B - C - E;
}

// Map the site's 9 fields (FIELD_IDS order) onto the original 10 inputs, with expenses (num3) = 0.
const ORIGINAL_ORDER = ['cashStart', 'cashEnd', null, 'stockStart', 'stockEnd', 'profit', 'debtorsStart', 'debtorsEnd', 'creditorsStart', 'creditorsEnd'];
const toValues = (arr) => Object.fromEntries(FIELD_IDS.map((id, i) => [id, arr[i]]));
const toLegacy = (v) => ORIGINAL_ORDER.map((id) => (id ? v[id] : 0));

test('calculate() matches the original formula for random inputs', () => {
  for (let t = 0; t < 1000; t++) {
    const arr = FIELD_IDS.map(() => Math.round((Math.random() * 2000 - 500) * 100) / 100);
    assert.equal(calculate(toValues(arr)), legacy(toLegacy(toValues(arr))));
  }
});

test('breakdown() terms add up to calculate()', () => {
  for (let t = 0; t < 200; t++) {
    const v = toValues(FIELD_IDS.map(() => Math.floor(Math.random() * 1000)));
    const sum = breakdown(v).reduce((s, x) => s + x.value, 0);
    assert.equal(sum, calculate(v));
  }
});

test('parseValue handles digits, separators and bad input', () => {
  assert.equal(parseValue(''), 0);
  assert.equal(parseValue('  '), 0);
  assert.equal(parseValue('12.5'), 12.5);
  assert.equal(parseValue('-3'), -3);
  assert.equal(parseValue('.5'), 0.5);
  assert.equal(parseValue('١٢٣٫٥'), 123.5);
  assert.equal(parseValue('۱۲۳'), 123);
  assert.equal(parseValue('1,234,567'), 1234567);
  assert.ok(Number.isNaN(parseValue('abc')));
  assert.ok(Number.isNaN(parseValue('1e5')));
  assert.ok(Number.isNaN(parseValue('1.2.3')));
});

test('formatNumber hides floating-point noise', () => {
  assert.equal(formatNumber(0.1 - 0.3), '-0.2');
  assert.equal(formatNumber(0.1 + 0.2), '0.3');
  assert.equal(formatNumber(1234567.891), '1,234,567.89');
  assert.equal(formatNumber(-0.001), '0');
  assert.equal(formatNumber(5, true), '+5');
  assert.equal(formatNumber(-5, true), '-5');
});

test('negative numbers parse, including Unicode minus and Arabic digits', () => {
  assert.equal(parseValue('-50'), -50);
  assert.equal(parseValue('-0.5'), -0.5);
  assert.equal(parseValue('-.5'), -0.5);
  assert.equal(parseValue('\u2212300'), -300);
  assert.equal(parseValue('-\u0661\u0662\u0663'), -123);
  assert.ok(Number.isNaN(parseValue('--5')));
  assert.ok(Number.isNaN(parseValue('5-')));
});

test('isIncomplete flags numbers still being typed, not errors or empties', () => {
  for (const t of ['-', '.', '-.', '\u2212']) assert.equal(isIncomplete(t), true, t);
  for (const t of ['', ' ', '5', '-5', 'abc', '1.2.3', '--']) assert.equal(isIncomplete(t), false, JSON.stringify(t));
});

test('calculate() handles negative inputs like the original formula', () => {
  for (let t = 0; t < 500; t++) {
    const arr = FIELD_IDS.map(() => Math.round((Math.random() * 2000 - 1000) * 100) / 100);
    assert.equal(calculate(toValues(arr)), legacy(toLegacy(toValues(arr))));
  }
});

test('worked example: net profit already after expenses gives 0 when the books balance', () => {
  // Figures from the owner's accounting app (amounts in dollars).
  const v = {
    cashStart: 859.4, cashEnd: -169,
    stockStart: 0, stockEnd: 0,
    profit: 2361.6,
    debtorsStart: 74490, debtorsEnd: 80355,
    creditorsStart: 50476, creditorsEnd: 52951,
  };
  assert.equal(formatNumber(calculate(v)), '0');
});

test('there is no expenses field any more', () => {
  assert.equal(FIELD_IDS.length, 9);
  assert.ok(!FIELD_IDS.includes('expenses'));
  assert.ok(!breakdown(toValues(FIELD_IDS.map(() => 1))).some((t) => t.key === 'expenses'));
});
