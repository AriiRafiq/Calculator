# حاسیبە (Calculator)

A small static web calculator (Kurdish Sorani, right-to-left). No build step: open `index.html`, or serve the folder over http(s) to enable offline/PWA support.

## Formula

```
result = profit
       + (creditorsEnd - creditorsStart)   // داواکارەکان
       + (cashStart     - cashEnd)         // پارەی ماڵەوە
       -  expenses
       - (stockEnd      - stockStart)      // هەیەی بەرهەم
       - (debtorsEnd    - debtorsStart)    // قەرزدارەکان
```

Empty fields count as 0. Latin, Arabic-Indic and Persian digits are accepted. Results are rounded to 2 decimals.

## Files

- `index.html`, `styles.css`, `script.js` – the app
- `manifest.json`, `sw.js` – installable/offline support (bump `CACHE` in `sw.js` when files change)
- `icons/` – favicon and Apple touch icons
