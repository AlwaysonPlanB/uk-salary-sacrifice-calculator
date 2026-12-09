# Employed calculator: bonus, overtime and over State Pension age

Approved by the user, 9 December 2026. Item 4 of docs/2026-12-06-seo-competitor-review.md.

## Why
Competitor calculators above UKTaxCal take bonus and overtime (2 of 6) and age or State Pension age (4 of 6). The Employed calculator has neither.

## Facts (GOV.UK, checked 9 Dec 2026)
- Payments to employees include bonuses; employers deduct tax and NI from them (PAYE and payroll for employers).
- At State Pension age the employer changes the NI category letter to C and stops deducting employee NI; the employer still pays employer NI. The employee shows proof of age (What to do when an employee reaches State Pension age; Tax and National Insurance after State Pension age).
- What counts for pension contributions depends on the scheme; in most automatic enrolment schemes total earnings include bonuses, commission and overtime (Workplace pensions).

## Approaches
1. Chosen: bonus and overtime are yearly amounts added to gross pay before the existing engine runs; an `overStatePensionAge` flag in calcSalarySacrifice sets employee NI to 0 in both scenarios. Reuses the tested yearly engine.
2. Not chosen: a bonus-month payslip view (per-period NI). A second engine to verify; the guide already explains why a bonus month differs.
3. Not chosen: date of birth to work out State Pension age. State Pension age is changing (66 to 67), so a tick box is simpler and cannot get the date wrong.

## Design
- Income card: "Bonus (£ per year)" and "Overtime (£ per year)". Total gross pay = salary (from the pay period input) + bonus + overtime, used for tax, NI, student loan, warnings and the period table. A note shows the total when bonus or overtime is entered.
- Pension card: tick box "My pension percentages also apply to bonus and overtime", TICKED by default (user decision, matches GOV.UK on most automatic enrolment schemes). Shown only when pension is entered as % and bonus or overtime is above 0. Unticked: % applies to salary only.
- Income card: tick box "I'm over State Pension age". Ticked: employee NI 0 (so NI saving from salary sacrifice 0); note that the employer still pays employer NI and that you show your employer proof of age, linking GOV.UK. Income Tax and student loan unchanged.
- Period table: bonus and overtime spread evenly (existing note covers payslip differences).
- Guide: step 1 mentions bonus and overtime; NI step says none over State Pension age.

## Calls made by Claude (user can change)
- Bonus and overtime entered per year.
- No bonus-month view.
- Employer pension % follows the same tick box (it only affects the annual allowance check).

## Checks
- Engine: NI 0 over State Pension age in both scenarios; tax and student loan unchanged.
- £35,000 salary + £5,000 bonus, pension 5% with and without the tick, by hand.
- Existing 86 checks pass; preview for the user before go-live.
