// Checks for js/pay-period.js (pay entered per year, month, week or hour; results by period).
// Run: node tests/pay-period-checks.mjs
// 52 weeks and 12 months a year (design: docs/superpowers/specs/2026-12-07-employed-pay-period-design.md).

import { toYearly, perPeriod, WEEKS_PER_YEAR } from '../js/pay-period.js';

let passed = 0;
let failed = 0;

function check(label, actual, expected, tolerance = 0.001) {
  const ok = Math.abs(actual - expected) <= tolerance;
  if (ok) passed++; else failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: got ${actual}, expected ${expected}`);
}

check('52 weeks a year', WEEKS_PER_YEAR, 52);

// Entered pay to yearly pay
check('£35,000 a year', toYearly(35000, 'year'), 35000);
check('£2,916.67 a month', toYearly(2916.67, 'month'), 35000.04);
check('£673.08 a week', toYearly(673.08, 'week'), 35000.16);
check('£15 an hour, 37.5 hours a week', toYearly(15, 'hour', 37.5), 29250);
check('£15 an hour, 0 hours', toYearly(15, 'hour', 0), 0);
check('£15 an hour, hours not entered', toYearly(15, 'hour'), 0);
check('Negative pay counts as 0', toYearly(-500, 'month'), 0);
check('Unknown period counts as yearly', toYearly(35000, undefined), 35000);

// Yearly figures by period, to the penny (£35,000 example in the Employed guide)
const takeHome = perPeriod(28719.60);
check('Take-home a year', takeHome.year, 28719.60);
check('Take-home a month', takeHome.month, 2393.30);
check('Take-home a week', takeHome.week, 552.30);
check('Gross £35,000 a week', perPeriod(35000).week, 673.08);
check('Gross £35,000 a month', perPeriod(35000).month, 2916.67);
check('Income Tax £4,486 a month', perPeriod(4486).month, 373.83);
check('Income Tax £4,486 a week', perPeriod(4486).week, 86.27);
check('NI £1,794.40 a month', perPeriod(1794.40).month, 149.53);
check('NI £1,794.40 a week', perPeriod(1794.40).week, 34.51);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
