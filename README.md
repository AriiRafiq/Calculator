# حاسیبە (Calculator)

A small calculator website (Kurdish Sorani, right-to-left) built with [Astro](https://astro.build). Results update live as you type, with a breakdown of each term.

## Formula

```
result = profit
       + (creditorsEnd - creditorsStart)   // داواکارەکان
       + (cashStart     - cashEnd)         // پارەی ماڵەوە
       -  expenses
       - (stockEnd      - stockStart)      // هەیەی بەرهەم
       - (debtorsEnd    - debtorsStart)    // قەرزدارەکان
```

Empty fields count as 0. Negative numbers: tap the ± button on a row (phone keypads such as iOS's have no minus key) or type `-`. Latin, Arabic-Indic and Persian digits are accepted. Results are rounded to 2 decimals.
The formula lives in `src/lib/calculate.js` and is unit-tested against the original implementation.

## Commands

| Command           | What it does                         |
| ----------------- | ------------------------------------ |
| `npm install`     | Install dependencies                 |
| `npm run dev`     | Dev server at `localhost:4321`       |
| `npm run build`   | Build the static site into `dist/`   |
| `npm run preview` | Preview the production build         |
| `npm test`        | Run the formula/parsing unit tests   |

Requires Node 22.23+ (Astro 7).

## Structure

```
src/lib/calculate.js        formula, parsing, formatting (framework-free, tested)
src/components/             Calculator.astro (UI + behaviour)
src/layouts/Layout.astro    <head>, fonts, service-worker registration
src/styles/global.css       colour tokens (dark/light), base styles
public/                     favicon.svg, PNG icons (home screen/PWA), web manifest, service worker
tests/                      node:test unit tests
```

## Deployment

`.github/workflows/deploy.yml` builds and deploys to GitHub Pages on every push to `main`.
In the repository settings, set **Pages → Source** to **GitHub Actions**.
`BASE_PATH` / `SITE_URL` are set automatically for project sites; for other hosts build with `BASE_PATH=/subpath npm run build` (leave unset for a root domain).
