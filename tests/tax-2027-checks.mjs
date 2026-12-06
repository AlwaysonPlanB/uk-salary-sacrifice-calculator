// Checks for js/tax-2027.js (property and savings rates from 6 April 2027).
// Run: node tests/tax-2027-checks.mjs
// Expected values come from HMRC's worked example (Budget 2025 technical note), GOV.UK
// statements, or the existing 2026/27 engine, which tests/audit-checks.mjs already pins.

import { calcIncomeTax, calcDividendTax } from '../js/tax-engine.js';
import { calcTaxByType, calcFinanceCostRelief, YEARS } from '../js/tax-2027.js';

let passed = 0;
let failed = 0;

function check(label, actual, expected, tolerance = 0.011) {
  const ok = Math.abs(actual - expected) <= tolerance;
  if (ok) passed++; else failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: got ${actual}, expected ${expected}`);
}

// HMRC technical note annex: employment £30,000, property profit £3,000, finance costs £1,000,
// savings interest £400, dividends £200. At the Budget 2025 rates (22/42/47) the total is
// £4,146 before relief, relief £220, Income Tax due £3,926.
const budget2025 = { ...YEARS['2027/28'], property: [0.22, 0.42, 0.47], savings: [0.22, 0.42, 0.47], financeRelief: 0.22 };
const hmrc = calcTaxByType({ other: 30000, property: 3000, savings: 400, dividends: 200 }, '2027/28', budget2025);
check('HMRC example: employment income tax', hmrc.byType.other, 3486);
check('HMRC example: property income tax', hmrc.byType.property, 660);
check('HMRC example: savings tax (Personal Savings Allowance)', hmrc.byType.savings, 0);
check('HMRC example: dividend tax (Dividend Allowance)', hmrc.byType.dividends, 0);
check('HMRC example: total before relief', hmrc.tax, 4146);
const hmrcRelief = calcFinanceCostRelief(1000, 3000, 30000 + 3000 - 12570, '2027/28', budget2025);
check('HMRC example: finance cost relief', hmrcRelief.relief, 220);
check('HMRC example: Income Tax due', hmrc.tax - hmrcRelief.relief, 3926);

// The same person at the Budget 2026 rates (24/44/49, relief at the property basic rate)
const b26 = calcTaxByType({ other: 30000, property: 3000, savings: 400, dividends: 200 }, '2027/28');
const b26Relief = calcFinanceCostRelief(1000, 3000, 30000 + 3000 - 12570, '2027/28');
check('Budget 2026 rates: property income tax', b26.byType.property, 720);
check('Budget 2026 rates: Income Tax due', b26.tax - b26Relief.relief, 3966);

// 2026/27 must match the existing engine exactly (property taxed at the main rates)
for (const [other, property] of [[0, 30000], [40000, 20000], [90000, 30000], [150000, 20000], [10000, 4000]]) {
  check(`2026/27 matches engine, other £${other} + property £${property}`,
    calcTaxByType({ other, property }, '2026/27').tax, calcIncomeTax(other + property).tax);
}

// Dividends at 2026/27 match the engine's calcDividendTax (audit cases L4 and L6)
check('2026/27 dividends £30,000, no other income (L4)', calcTaxByType({ dividends: 30000 }, '2026/27').byType.dividends, calcDividendTax(30000, 0).tax);
check('2026/27 salary £5,000 + dividends £40,000 (L4)', calcTaxByType({ other: 5000, dividends: 40000 }, '2026/27').byType.dividends, 3432.48);
check('2026/27 salary £12,570 + dividends £50,000 (L6)', calcTaxByType({ other: 12570, dividends: 50000 }, '2026/27').byType.dividends, 8396.25);

// Savings: GOV.UK says a basic rate taxpayer using the starting rate and the Personal Savings
// Allowance pays no tax on interest up to £6,000 (£5,000 + £1,000)
check('2027/28 savings £6,000, other income £12,570', calcTaxByType({ other: 12570, savings: 6000 }, '2027/28').byType.savings, 0);
check('2027/28 savings £6,100, other income £12,570', calcTaxByType({ other: 12570, savings: 6100 }, '2027/28').byType.savings, 24);
// Higher rate taxpayer: £500 allowance, the rest at the savings higher rate
check('2027/28 savings £1,000, other income £60,000', calcTaxByType({ other: 60000, savings: 1000 }, '2027/28').byType.savings, 220);
check('2026/27 savings £1,000, other income £60,000', calcTaxByType({ other: 60000, savings: 1000 }, '2026/27').byType.savings, 200);

// Finance cost relief is capped by income above the Personal Allowance
const capped = calcFinanceCostRelief(25000, 20000, 4000, '2027/28');
check('Relief capped by income above the allowance', capped.relief, 960);
check('Relief carried forward', capped.carriedForward, 21000);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
