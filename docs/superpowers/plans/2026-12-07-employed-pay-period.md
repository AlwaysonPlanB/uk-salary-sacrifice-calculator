# Employed pay period Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let people enter pay per year, month, week or hour, and show results by year, month and week.

**Architecture:** A small pure module converts entered pay to yearly and splits yearly figures by period. The Employed page reads the period, feeds the yearly figure to the existing engine, and fills a new table.

**Tech Stack:** Static HTML, ES modules, Node test scripts (no framework).

**Spec:** docs/superpowers/specs/2026-12-07-employed-pay-period-design.md

## Global Constraints
- 52 weeks a year; 12 months a year.
- Default period Year; behaviour with Year identical to today.
- No double dashes in any copy.
- Pension, cycle and EV inputs stay per year.

## Review Focus
- Hour chosen, hours blank or 0: yearly pay is 0, hint shown, no NaN anywhere.
- Commas or spaces in the amount ("2,916.67"): parsed as today by getNumericInput.
- Pension % with monthly pay: % applies to the yearly figure.
- Month and week cells rounded to the penny each; take-home per period equals yearly take-home / 12 or / 52 rounded, not the sum of rounded rows.
- Switching period after typing: figure reinterpreted, table and breakdown update at once.

---

### Task 1: pay period maths

**Files:** Create `js/pay-period.js`; Test `tests/pay-period-checks.mjs`

**Interfaces:**
- Produces: `toYearly(amount: number, period: 'year'|'month'|'week'|'hour', hoursPerWeek?: number): number` and `perPeriod(yearly: number): { year, month, week }` (pence-rounded), `WEEKS_PER_YEAR = 52`.

- [ ] Write checks: toYearly(35000,'year')=35000; (2916.67,'month')=35000.04; (673.08,'week')=35000.16; (15,'hour',37.5)=29250; (15,'hour',0)=0; (15,'hour',undefined)=0; negative amount gives 0; perPeriod(28719.60) = {28719.60, 2393.30, 552.30}; perPeriod(35000).week = 673.08; perPeriod(4486).month = 373.83.
- [ ] Run, expect failure (module missing).
- [ ] Implement.
- [ ] Run, expect all pass; run audit-checks (45) and tax-2027-checks (23).
- [ ] Commit.

### Task 2: Employed page input and table

**Files:** Modify `profiles/employed.html` (Income card, results column, calcFn), `css/style.css` (table styles reuse `.guide` table look), `CHANGELOG.md` (P1, P2).

**Interfaces:** Consumes `toYearly`, `perPeriod` from Task 1.

- [ ] Income card: label "Gross Pay", select `#payPeriod` (Year selected, autocomplete off), `#hoursGroup` with `#hoursPerWeek` (shown only for Hour), note `#payPeriodNote`.
- [ ] calcFn: `grossSalary = toYearly(getNumericInput('grossSalary'), period, getNumericInput('hoursPerWeek'))`; everything else unchanged.
- [ ] New card "Your Pay by Period" after Tax Breakdown: table Year/Month/Week, rows Gross pay, Salary sacrifice, Income Tax, National Insurance, Student loan, Company car tax, Take-home; optional rows hidden when zero; note linking to the guide's payslip section.
- [ ] Browser checks: Year 35000 matches today; Month 2916.67, Week 673.08, Hour 15 x 37.5; blank hours; mobile width; dark theme; console clean; Lighthouse.
- [ ] Commit.
