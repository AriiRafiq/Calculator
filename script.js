'use strict';

/*
 * Result formula:
 *
 *   result = profit
 *          + (creditorsEnd - creditorsStart)   // داواکارەکان
 *          + (cashStart     - cashEnd)         // پارەی ماڵەوە
 *          -  expenses
 *          - (stockEnd      - stockStart)      // هەیەی بەرهەم
 *          - (debtorsEnd    - debtorsStart)    // قەرزدارەکان
 */

const MESSAGES = {
    allEmpty: 'تکایە لانیکەم یەک ژمارە بنووسە.',
    invalid: 'تکایە ژمارەی دروست بنووسە لە خانە نیشانکراوەکان.'
};

const STORAGE_KEY = 'calculator-values-v1';
const FIELD_IDS = [
    'cashStart', 'cashEnd', 'expenses', 'stockStart', 'stockEnd',
    'profit', 'debtorsStart', 'debtorsEnd', 'creditorsStart', 'creditorsEnd'
];

const form = document.getElementById('calc-form');
const resultEl = document.getElementById('result');
const inputs = FIELD_IDS.map(id => document.getElementById(id));

/**
 * Convert what the user typed into a number.
 * Accepts Latin, Arabic-Indic (٠-٩) and Persian (۰-۹) digits, the Arabic
 * decimal separator (٫) and thousands separators (, ٬ and spaces).
 * Returns 0 for an empty field and NaN for something that isn't a number.
 */
function parseValue(raw) {
    const text = raw
        .replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x0660)
        .replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x06F0)
        .replace(/٫/g, '.')
        .replace(/[,٬\s]/g, '')
        .replace(/−/g, '-');
    if (text === '') return 0;
    return /^-?(\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : NaN;
}

function calculate(v) {
    return v.profit
        + (v.creditorsEnd - v.creditorsStart)
        + (v.cashStart - v.cashEnd)
        - v.expenses
        - (v.stockEnd - v.stockStart)
        - (v.debtorsEnd - v.debtorsStart);
}

function formatNumber(n) {
    // Round to 2 decimals to hide floating-point noise (0.1 + 0.2 = 0.30000000000000004).
    const rounded = Math.round((n + Number.EPSILON) * 100) / 100;
    return (Object.is(rounded, -0) ? 0 : rounded)
        .toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function showResult(text, kind) {
    resultEl.hidden = false;
    resultEl.className = 'result ' + kind;
    resultEl.textContent = text;
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideResult() {
    resultEl.hidden = true;
    resultEl.textContent = '';
}

function handleSubmit(event) {
    event.preventDefault();

    const values = {};
    const badFields = [];
    let anyFilled = false;

    inputs.forEach(input => {
        const raw = input.value.trim();
        const parsed = parseValue(raw);
        if (raw !== '') anyFilled = true;
        const bad = Number.isNaN(parsed);
        input.classList.toggle('invalid', bad);
        input.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (bad) badFields.push(input);
        values[input.id] = parsed;
    });

    if (badFields.length > 0) {
        showResult(MESSAGES.invalid, 'error');
        badFields[0].focus();
        return;
    }
    if (!anyFilled) {
        showResult(MESSAGES.allEmpty, 'error');
        inputs[0].focus();
        return;
    }

    const result = calculate(values);
    showResult('ئەنجام: ' + formatNumber(result),
        result < 0 ? 'negative' : 'positive');
}

/* Remember entered values between visits. Storage may be unavailable (private mode). */
function saveValues() {
    try {
        const data = {};
        inputs.forEach(input => { data[input.id] = input.value; });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) { /* ignore */ }
}

function loadValues() {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        inputs.forEach(input => {
            if (typeof data[input.id] === 'string') input.value = data[input.id];
        });
    } catch (e) { /* ignore */ }
}

function clearValues() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
    inputs.forEach(input => {
        input.classList.remove('invalid');
        input.removeAttribute('aria-invalid');
    });
    hideResult();
    inputs[0].focus();
}

/* Enter moves to the next field; Enter on the last field calculates. */
function handleEnter(event, index) {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    if (index < inputs.length - 1) {
        inputs[index + 1].focus();
    } else {
        form.requestSubmit();
    }
}

form.addEventListener('submit', handleSubmit);
form.addEventListener('reset', clearValues);
inputs.forEach((input, index) => {
    input.addEventListener('keydown', event => handleEnter(event, index));
    input.addEventListener('input', () => {
        input.classList.remove('invalid');
        input.removeAttribute('aria-invalid');
        saveValues();
    });
});

loadValues();
document.getElementById('year').textContent = new Date().getFullYear();

/* Offline support (only works over https or localhost). */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch(() => { /* ignore */ });
    });
}
