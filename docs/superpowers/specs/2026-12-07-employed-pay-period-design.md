# Employed calculator: pay period input and results by period

Approved by the user, 7 December 2026. Item 3 of docs/2026-12-06-seo-competitor-review.md.

## Why
The Employed page lost most of its impressions in the November 2026 core update. Four of the six competitor calculators above it take pay by period (hourly, weekly, monthly), and several show results by period. UKTaxCal takes a yearly salary only and shows yearly and monthly take-home.

## Approaches
1. Chosen: convert the entered pay to a yearly figure, run the existing yearly engine, show month and week as the yearly figures divided by 12 and 52. Matches how the page and the tested engine already work; one source of truth.
2. Not chosen: a per-period payroll engine (weekly or monthly tax and NI thresholds). More accurate for one payslip, but a second engine to verify, and the yearly figure is what the page and its tests are built on. The guide already explains why a payslip can differ.

## Design
- Income card: "Gross Pay" with a "Paid per" select: Year (default), Month, Week, Hour. Year keeps today's behaviour exactly.
- Hour shows "Hours per week" (no default; results stay at zero until filled).
- Yearly pay = monthly x 12, weekly x 52, hourly x hours x 52. A note under the input says so.
- Pension, cycle to work and EV lease inputs stay per year; pension % applies to the yearly pay.
- New card "Your Pay by Period" under the Tax Breakdown: columns Year, Month, Week; rows Gross pay, Salary sacrifice, Income Tax, National Insurance, Student loan, Company car tax (rows with nothing hidden except Gross, Tax, NI, Take-home), Take-home. Month = year / 12, week = year / 52, to the penny. Note links to the guide's "Why your payslip might not match".
- Unchanged: Tax Breakdown, scenario comparison, mobile summary.

## Calls made by Claude (user can change)
- 52 weeks a year (not 52.14).
- No daily, fortnightly or four-weekly options.

## Checks
- New tests for the conversions and the GBP 35,000 example by month (2,393.30) and week (552.30).
- Existing audit checks (45) and 2027 checks (23) still pass.
- Preview for the user before go-live.
