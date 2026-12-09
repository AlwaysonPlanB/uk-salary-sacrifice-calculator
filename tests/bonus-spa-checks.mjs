// Checks for over State Pension age (no employee NI) and bonus/overtime added to pay.
// Run: node tests/bonus-spa-checks.mjs
// GOV.UK: at State Pension age employee NI stops (category C); Income Tax and student loans carry on.

import { calcSalarySacrifice } from '../js/salary-sacrifice.js';

let passed = 0;
let failed = 0;

function check(label, actual, expected, tolerance = 0.011) {
  const ok = Math.abs(actual - expected) <= tolerance;
  if (ok) passed++; else failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: got ${actual}, expected ${expected}`);
}

// £40,000 a year, under State Pension age (today's behaviour)
const under = calcSalarySacrifice({ grossSalary: 40000 });
check('Under SPA: NI 8% of £27,430', under.scenarioA.nationalInsurance, 2194.40);
check('Under SPA: Income Tax', under.scenarioA.incomeTax, 5486);
check('Under SPA: take-home', under.scenarioA.takeHome, 32319.60);

// £40,000 a year, over State Pension age
const over = calcSalarySacrifice({ grossSalary: 40000, overStatePensionAge: true });
check('Over SPA: no employee NI (scenario A)', over.scenarioA.nationalInsurance, 0);
check('Over SPA: no employee NI (scenario B)', over.scenarioB.nationalInsurance, 0);
check('Over SPA: Income Tax unchanged', over.scenarioA.incomeTax, 5486);
check('Over SPA: take-home', over.scenarioA.takeHome, 34514);

// Over SPA with £2,000 pension salary sacrifice: saves tax only
const overSac = calcSalarySacrifice({ grossSalary: 40000, personalPension: 2000, overStatePensionAge: true });
check('Over SPA sacrifice: NI saving 0', overSac.comparison.niSaving, 0);
check('Over SPA sacrifice: tax saving 20% of £2,000', overSac.comparison.taxSaving, 400);
check('Over SPA sacrifice: take-home', overSac.scenarioA.takeHome, 32914);

// Over SPA with Plan 2: student loan still deducted, 9% above £29,385
const overLoan = calcSalarySacrifice({ grossSalary: 40000, studentLoanPlans: ['plan2'], overStatePensionAge: true });
check('Over SPA: Plan 2 student loan unchanged', overLoan.scenarioA.studentLoan.total, 955.35);

// Salary £35,000 + bonus £5,000 is taxed as £40,000 of pay
const bonus = calcSalarySacrifice({ grossSalary: 35000 + 5000 });
check('Salary + bonus: Income Tax', bonus.scenarioA.incomeTax, 5486);
check('Salary + bonus: NI', bonus.scenarioA.nationalInsurance, 2194.40);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
