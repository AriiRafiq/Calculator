# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Astro 7 (static output), deployed to GitHub Pages via GitHub Actions. No UI framework; plain Astro components, one global stylesheet plus scoped styles.

## Users
The owner and their team, using it on a phone (a private working tool, not a public site). They enter nine figures and need one trustworthy number quickly, often repeatedly, so remembered values and offline use matter.

## Product Purpose
حاسیبە ("calculator") turns nine start/end figures into one result. Success is entering the figures fast and trusting the number, with the breakdown available to check how each term contributed.

## Positioning
A purpose-built, Kurdish Sorani right-to-left calculator for this specific calculation, not a generic arithmetic calculator. It shows which term pushed the result up or down.

## Operating Context
Phone-first, one-handed entry of ten numbers in a fixed order (Enter moves to the next field). Digits may be typed as Latin, Arabic-Indic or Persian numerals; results display in Latin digits rounded to 2 decimals. Installable and usable offline.

## Capabilities and Constraints
- The formula and the nine fields are fixed and must not change without the owner's say (src/lib/calculate.js, unit-tested against the original implementation with expenses = 0):
  result = profit + (creditorsEnd - creditorsStart) + (cashStart - cashEnd) - (stockEnd - stockStart) - (debtorsEnd - debtorsStart)
- History: the original site also had an Expenses field subtracted in the formula. The owner always entered 0 there and had it removed (the profit field takes the app's Net profit, which is already after expenses).
- Kurdish Sorani, right-to-left UI. Existing wording is kept (field names, "ئەنجام", "پاککردنەوە").
- Values persist in localStorage; reset clears them; validation flags non-numeric input; live result as you type.
- Offline/installable (web manifest + service worker). Static hosting under a possible sub-path (BASE_PATH).
- The accounting meaning of the formula is not documented beyond the code; do not invent explanatory copy about it.

## Brand Commitments
Name "حاسیبە" and the existing app icons in public/icons (slate ground, orange "=" key). Green is NOT a binding brand colour (user did not select it as a must-keep).
Standing preference (user's choice in the direction round): the category-standard look, played straight and executed at full fidelity, with no themed "world". The craft bar is Apple Calculator / Notes and Wise / Revolut.

## Evidence on Hand
No testimonials, screenshots, or marketing assets exist and none should be invented. The only real content is the ten field labels and the six breakdown labels.

## Product Principles
- The number is the product: the result must be unmistakable and trustworthy.
- Entering nine figures on a phone should be fast and forgiving (digits in any script, no dead ends).
- Show your working: the breakdown makes the result checkable.
- RTL is the native direction, not a mirrored afterthought.
- Work offline and remember the user's figures.

## Accessibility & Inclusion
Kurdish Sorani RTL; text must stay legible with Arabic-script type, inputs at 16px or larger (no iOS zoom), 44px touch targets, visible keyboard focus, reduced-motion respected, WCAG AA contrast in both colour schemes.
