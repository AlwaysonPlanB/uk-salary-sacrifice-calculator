# Employed calculator: tax code input

Approved by the user, 9 December 2026 ("Yes, build it", K codes included). Item from docs/2026-12-06-seo-competitor-review.md: four of six competitors take a tax code.

## Why
People compare the calculator with their payslip, and payroll works from their tax code, not the standard allowance.

## Approaches
1. Chosen: optional code box; blank keeps today's results exactly; a valid code is worked the way payroll works it.
2. Not chosen: leave out K codes (smaller, but K codes are common for company benefits and the State Pension, per GOV.UK).

## Rules and sources
- Suffix codes L, M, N, T: tax-free pay for the year = number x 10 + 9 (HMRC Tables A monthly: Month 12 code 257 = 2,579.04, code 500 = 5,009.04). No £100,000 taper with a code; a note warns when income is over £100,000.
- 0T: no tax-free pay. BR 20%, D0 40%, D1 45%. S prefix: Scottish bands; SBR 20%, SD0 21%, SD1 42%, SD2 45%, SD3 48% (GOV.UK Tax codes). C prefix: Welsh rates, the same as England for 2026/27 (GOV.UK Rates and thresholds for employers 2026 to 2027). NT: no tax; S and C do not apply (PAYE11015).
- K codes: number x 10 + 9 added to taxable pay (Tables A give additional pay for K codes, PAYE70025); tax held to 50% of pay (PAYE11015).
- Emergency endings W1, M1, X, NONCUM accepted; same yearly total for steady pay.
- S prefix decides Scottish rates when a code is entered; a note says so when the Scottish box disagrees.
- Company car note: tax is often collected through the code, so the BIK line may count it twice.
- Codes not recognised: message, standard allowance used.

## Checks
tests/tax-code-checks.mjs (hand-worked figures); all older checks unchanged.
