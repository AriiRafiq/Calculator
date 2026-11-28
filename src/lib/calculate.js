/**
 * Calculator logic (framework-free so it can be unit tested with `npm test`).
 *
 * Formula (identical to the original site):
 *
 *   result = profit
 *          + (creditorsEnd - creditorsStart)   // داواکارەکان
 *          + (cashStart     - cashEnd)         // پارەی ماڵەوە
 *          -  expenses
 *          - (stockEnd      - stockStart)      // هەیەی بەرهەم
 *          - (debtorsEnd    - debtorsStart)    // قەرزدارەکان
 */

/** Field ids in the order they appear on the page. */
export const FIELD_IDS = [
  'cashStart', 'cashEnd',
  'expenses',
  'stockStart', 'stockEnd',
  'profit',
  'debtorsStart', 'debtorsEnd',
  'creditorsStart', 'creditorsEnd',
];

/**
 * Convert what the user typed into a number.
 * Accepts Latin, Arabic-Indic (٠-٩) and Persian (۰-۹) digits, the Arabic
 * decimal separator (٫) and thousands separators (, ٬ and spaces).
 * Returns 0 for an empty field and NaN for something that isn't a number.
 * @param {string} raw
 * @returns {number}
 */
export function parseValue(raw) {
  const text = String(raw)
    .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x0660)
    .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x06f0)
    .replace(/٫/g, '.')
    .replace(/[,٬\s]/g, '')
    .replace(/−/g, '-');
  if (text === '') return 0;
  return /^-?(\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : NaN;
}

/**
 * Each term of the formula, with its signed contribution to the result.
 * @param {Record<string, number>} v values keyed by FIELD_IDS
 * @returns {{ key: string, value: number }[]}
 */
export function breakdown(v) {
  return [
    { key: 'profit', value: v.profit },
    { key: 'creditors', value: v.creditorsEnd - v.creditorsStart },
    { key: 'cash', value: v.cashStart - v.cashEnd },
    { key: 'expenses', value: -v.expenses },
    { key: 'stock', value: -(v.stockEnd - v.stockStart) },
    { key: 'debtors', value: -(v.debtorsEnd - v.debtorsStart) },
  ];
}

/**
 * @param {Record<string, number>} v values keyed by FIELD_IDS
 * @returns {number}
 */
export function calculate(v) {
  return (
    v.profit +
    (v.creditorsEnd - v.creditorsStart) +
    (v.cashStart - v.cashEnd) -
    v.expenses -
    (v.stockEnd - v.stockStart) -
    (v.debtorsEnd - v.debtorsStart)
  );
}

/**
 * Round to 2 decimals (hides 0.1 + 0.2 = 0.30000000000000004) and format.
 * @param {number} n
 * @param {boolean} [signed] prefix "+" for positive numbers
 * @returns {string}
 */
export function formatNumber(n, signed = false) {
  const rounded = Math.round((n + Number.EPSILON) * 100) / 100;
  const clean = Object.is(rounded, -0) ? 0 : rounded;
  const text = clean.toLocaleString('en-US', { maximumFractionDigits: 2 });
  return signed && clean > 0 ? '+' + text : text;
}
