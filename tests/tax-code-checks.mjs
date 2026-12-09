// Checks for the tax code input (PAYE codes, worked the way payroll works them).
// Run: node tests/tax-code-checks.mjs
// Sources: GOV.UK "Tax codes"; HMRC PAYE Manual PAYE11015 and PAYE70025; HMRC Tables A
// (Month 12: code 257 = 2,579.04, code 500 = 5,009.04, so a code number n gives n x 10 + 9 for the year).

import { parseTaxCode, calcIncomeTaxWithCode, payAdjustment } from '../js/tax-code.js';
import { calcSalarySacrifice } from '../js/salary-sacrifice.js';

let passed = 0;
let failed = 0;

function check(label, actual, expected, tolerance = 0.011) {
  const ok = typeof expected === 'number'
    ? Math.abs(actual - expected) <= tolerance
    : actual === expected;
  if (ok) passed++; else failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: got ${actual}, expected ${expected}`);
}

const tax = (code, pay) => calcIncomeTaxWithCode(pay, parseTaxCode(code)).tax;

// Tables A figures
check('Tables A: code 257', payAdjustment(257), 2579);
check('Tables A: code 500', payAdjustment(500), 5009);
check('Tables A: code 0 is Nil', payAdjustment(0), 0);

// Reading codes
check('Blank code is null', parseTaxCode('  '), null);
check('1257L free pay', parseTaxCode('1257L').freePay, 12579);
check('lower case 1257l', parseTaxCode('1257l').freePay, 12579);
check('1100L free pay', parseTaxCode('1100L').freePay, 11009);
check('1383M free pay', parseTaxCode('1383M').freePay, 13839);
check('1131N free pay', parseTaxCode('1131N').freePay, 11319);
check('S1257L is Scottish', parseTaxCode('S1257L').region, 'scotland');
check('S1257L shown with its S', parseTaxCode('s1257l').code, 'S1257L');
check('SK100 shown with its S', parseTaxCode('SK100').code, 'SK100');
check('C0T shown with its C', parseTaxCode('C0T').code, 'C0T');
check('C1257L is Welsh', parseTaxCode('C1257L').region, 'wales');
check('1257L W1 emergency', parseTaxCode('1257L W1').emergency, 'W1');
check('1257LM1 emergency', parseTaxCode('1257LM1').emergency, 'M1');
check('1257L/X emergency', parseTaxCode('1257L/X').emergency, 'X');
check('1257L NONCUM emergency', parseTaxCode('1257L NONCUM').emergency, 'NONCUM');
check('K154 additional pay', parseTaxCode('K154').additionalPay, 1549);
for (const bad of ['ABC', '1257Q', 'K0', 'D2', 'SD4', 'SNT', 'CNT', 'L', '12345678L']) {
  check(`${bad} not recognised`, parseTaxCode(bad).valid, false);
}

// Tax for the year
check('1257L on £35,000: (35,000 - 12,579) x 20%', tax('1257L', 35000), 4484.20);
check('1100L on £35,000: (35,000 - 11,009) x 20%', tax('1100L', 35000), 4798.20);
check('S1257L on £35,000: 3,967 x 19% + 12,989 x 20% + 5,465 x 21%', tax('S1257L', 35000), 4499.18);
check('C1257L on £35,000 same as England', tax('C1257L', 35000), 4484.20);
check('1257L W1 on £35,000 same yearly total', tax('1257L W1', 35000), 4484.20);
check('0T on £35,000: all at 20%', tax('0T', 35000), 7000);
check('0T on £150,000: 7,540 + 87,440 x 40% + 24,860 x 45%', tax('0T', 150000), 53703);
check('1257L on £120,000: no taper in the code', tax('1257L', 120000), 35428.40);
check('BR on £20,000', tax('BR', 20000), 4000);
check('D0 on £20,000', tax('D0', 20000), 8000);
check('D1 on £20,000', tax('D1', 20000), 9000);
check('SBR on £20,000', tax('SBR', 20000), 4000);
check('SD0 on £20,000 (21%)', tax('SD0', 20000), 4200);
check('SD1 on £20,000 (42%)', tax('SD1', 20000), 8400);
check('SD2 on £20,000 (45%)', tax('SD2', 20000), 9000);
check('SD3 on £20,000 (48%)', tax('SD3', 20000), 9600);
check('CD0 on £20,000 (40%)', tax('CD0', 20000), 8000);
check('NT on £50,000', tax('NT', 50000), 0);
check('K154 on £30,000: 31,549 x 20%', tax('K154', 30000), 6309.80);
check('K5000 on £20,000: held to half of pay', tax('K5000', 20000), 10000);
check('K5000 on £20,000 shows capped', calcIncomeTaxWithCode(20000, parseTaxCode('K5000')).capped, true);
check('1257L on £35,000 marginal rate', calcIncomeTaxWithCode(35000, parseTaxCode('1257L')).marginalRate, 0.20);

// Through the Employed engine
const withCode = calcSalarySacrifice({ grossSalary: 35000, taxCode: parseTaxCode('1257L') });
check('Engine 1257L £35,000: Income Tax', withCode.scenarioA.incomeTax, 4484.20);
check('Engine 1257L £35,000: take-home (NI 1,794.40)', withCode.scenarioA.takeHome, 28721.40);
const noCode = calcSalarySacrifice({ grossSalary: 35000 });
check('Engine no code £35,000: Income Tax unchanged', noCode.scenarioA.incomeTax, 4486);
const sacCode = calcSalarySacrifice({ grossSalary: 35000, personalPension: 1750, taxCode: parseTaxCode('1257L') });
check('Engine 1257L with £1,750 pension: tax on £33,250', sacCode.scenarioA.incomeTax, 4134.20);
check('Engine 1257L with £1,750 pension: tax without sacrifice', sacCode.scenarioB.incomeTax, 4484.20);
const invalidCode = calcSalarySacrifice({ grossSalary: 35000, taxCode: parseTaxCode('XYZ') });
check('Engine invalid code falls back to standard', invalidCode.scenarioA.incomeTax, 4486);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
