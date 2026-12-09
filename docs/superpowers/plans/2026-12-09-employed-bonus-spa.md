# Employed bonus, overtime and State Pension age Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bonus and overtime inputs, a pension tick box for them, and an over State Pension age option on the Employed calculator.
**Architecture:** Page adds bonus and overtime to yearly pay; engine gets an `overStatePensionAge` flag.
**Tech Stack:** Static HTML, ES modules, Node checks.
**Spec:** docs/superpowers/specs/2026-12-09-employed-bonus-spa-design.md

## Global Constraints
- Defaults keep today's results: bonus 0, overtime 0, State Pension age unticked.
- Pension tick box ticked by default.
- No double dashes in copy.

## Review Focus
- Tick box hidden when pension is in £ mode or no bonus/overtime; hidden state must not change results.
- Over State Pension age with salary sacrifice: NI saving shows £0, take-home comparison still right.
- Hourly pay plus overtime: overtime added once, per year.
- Warnings (100k trap) use total pay including bonus.
- Mobile summary and period table use total pay.

---

### Task 1: engine flag
**Files:** Modify `js/salary-sacrifice.js`; Test `tests/bonus-spa-checks.mjs`
**Interfaces:** `calcSalarySacrifice({ ..., overStatePensionAge?: boolean })`; employee NI 0 in scenario A and B when true.
- [ ] Checks: £40,000 over SPA: NI 0, tax 5,486, take-home 34,514; with £2,000 pension: niSaving 0, taxSaving 400; flag false matches today (NI 2,194.40).
- [ ] Run (fail), implement, run (pass), run existing suites, commit.

### Task 2: page
**Files:** Modify `profiles/employed.html`, `css/style.css` if needed, `CHANGELOG.md` (B1 to B3).
- [ ] Inputs #bonus, #overtime, #overSPA, #pensionOnBonus (checked) in #pensionOnBonusGroup.
- [ ] calcFn: totalPay = salary + bonus + overtime; pensionBase = tick ? totalPay : salary; pass overStatePensionAge.
- [ ] Notes: total pay line; SPA note with GOV.UK link.
- [ ] Guide steps 1 and 5.
- [ ] Browser checks by hand figures, mobile, both themes, console, Lighthouse. Commit.
