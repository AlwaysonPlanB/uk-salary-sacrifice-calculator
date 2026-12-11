/**
 * Tax codes: read a PAYE tax code and work out the year's Income Tax the way payroll does.
 *
 * Sources:
 * - GOV.UK "Tax codes" (what the numbers and letters mean, emergency codes W1, M1, X, NONCUM)
 * - HMRC PAYE Manual PAYE11015 (0T, BR, D0, D1, other D codes always with S, NT, K codes,
 *   tax on any pay day cannot exceed 50% of the gross pay for that period)
 * - HMRC PAYE Manual PAYE70025 (Tables A give free pay for suffix codes and additional pay for K codes)
 * - HMRC Tables A (monthly): Month 12 figure for code 257 is 2,579.04, code 500 is 5,009.04,
 *   so the year's figure for a code number n is n x 10 + 9; code 0 is Nil.
 * - GOV.UK "Rates and thresholds for employers 2026 to 2027" (Welsh rates match England for 2026/27)
 */

import { calcTaxThroughBands } from './tax-engine.js';

function round2(x) {
  return Math.round(x * 100) / 100;
}

/** Year's free pay (suffix codes) or additional pay (K codes) for a code number (HMRC Tables A). */
export function payAdjustment(codeNumber) {
  return codeNumber > 0 ? codeNumber * 10 + 9 : 0;
}

// Flat-rate codes. rUK and Wales use the same rates for 2026/27.
const FLAT_RATES = {
  rUK:      { BR: { rate: 0.20, band: 'basic' }, D0: { rate: 0.40, band: 'higher' }, D1: { rate: 0.45, band: 'additional' } },
  wales:    { BR: { rate: 0.20, band: 'basic' }, D0: { rate: 0.40, band: 'higher' }, D1: { rate: 0.45, band: 'additional' } },
  scotland: {
    BR: { rate: 0.20, band: 'basic' },
    D0: { rate: 0.21, band: 'intermediate' },
    D1: { rate: 0.42, band: 'higher' },
    D2: { rate: 0.45, band: 'advanced' },
    D3: { rate: 0.48, band: 'top' },
  },
};

/**
 * Read a tax code.
 * Returns null for a blank code, { valid: false, raw, error } for one not recognised,
 * otherwise { valid: true, raw, code, region, kind, ... }.
 *   kind 'allowance': freePay (L, M, N, T suffix codes and 0T)
 *   kind 'k':         additionalPay (K codes)
 *   kind 'flat':      rate, band (BR, D0, D1, and Scottish SD0 to SD3)
 *   kind 'nt':        no tax
 */
export function parseTaxCode(input) {
  const raw = String(input ?? '').trim();
  if (raw === '') return null;

  let s = raw.toUpperCase().replace(/[\s/]+/g, '');
  const invalid = { valid: false, raw, error: 'not-recognised' };

  // Emergency basis: W1, M1, X, NONCUM after the code (GOV.UK "Emergency tax codes")
  let emergency = null;
  const em = s.match(/^(.+?)(W1|M1|X|NONCUM)$/);
  if (em) {
    emergency = em[2];
    s = em[1];
  }

  // Region prefix: S Scotland, C Wales
  let region = 'rUK';
  if (s.startsWith('S') && s !== 'S') {
    region = 'scotland';
    s = s.slice(1);
  } else if (s.startsWith('C') && s !== 'C') {
    region = 'wales';
    s = s.slice(1);
  }

  const prefix = { rUK: '', scotland: 'S', wales: 'C' }[region];
  const base = { valid: true, raw, region, emergency };

  if (s === 'NT') {
    // S and C prefixes do not apply to NT (PAYE11015)
    if (region !== 'rUK') return invalid;
    return { ...base, code: 'NT', kind: 'nt' };
  }

  if (s === '0T') {
    return { ...base, code: prefix + '0T', kind: 'allowance', letter: 'T', codeNumber: 0, freePay: 0 };
  }

  if (s === 'BR' || /^D\d$/.test(s)) {
    const flat = FLAT_RATES[region][s];
    if (!flat) return invalid; // D2 to D8 only exist with S; SD4 and above not set for 2026/27
    return { ...base, code: prefix + s, kind: 'flat', rate: flat.rate, band: flat.band };
  }

  const k = s.match(/^K(\d{1,4})$/);
  if (k) {
    const n = parseInt(k[1], 10);
    if (n < 1) return invalid; // K codes run from 1 to 9999 (PAYE11015)
    return { ...base, code: prefix + 'K' + n, kind: 'k', codeNumber: n, additionalPay: payAdjustment(n) };
  }

  const sfx = s.match(/^(\d{1,5})([LMNT])$/);
  if (sfx) {
    const n = parseInt(sfx[1], 10);
    return { ...base, code: prefix + n + sfx[2], kind: 'allowance', letter: sfx[2], codeNumber: n, freePay: payAdjustment(n) };
  }

  return invalid;
}

/**
 * Year's Income Tax on taxable pay under a parsed tax code.
 * Same shape as calcIncomeTax: { tax, effectiveRate, marginalRate, personalAllowance, breakdown[] }
 * plus freePay, additionalPay and capped (K code tax held to half of pay).
 */
export function calcIncomeTaxWithCode(taxablePay, parsed) {
  const pay = Math.max(0, taxablePay);
  const isScottish = parsed.region === 'scotland';
  let tax = 0;
  let marginalRate = 0;
  let breakdown = [];
  let freePay = 0;
  let additionalPay = 0;
  let capped = false;

  if (parsed.kind === 'nt') {
    // no tax at this source
  } else if (parsed.kind === 'flat') {
    tax = round2(pay * parsed.rate);
    marginalRate = pay > 0 ? parsed.rate : 0;
    if (pay > 0) breakdown = [{ band: parsed.band, rate: parsed.rate, taxableAmount: round2(pay), tax }];
  } else if (parsed.kind === 'k') {
    additionalPay = parsed.additionalPay;
    const banded = calcTaxThroughBands(pay + additionalPay, isScottish);
    tax = banded.tax;
    marginalRate = banded.marginalRate;
    breakdown = banded.breakdown;
    const limit = round2(pay * 0.5);
    if (tax > limit) {
      tax = limit;
      capped = true;
    }
  } else {
    freePay = parsed.freePay;
    const banded = calcTaxThroughBands(pay - freePay, isScottish);
    tax = banded.tax;
    marginalRate = banded.marginalRate;
    breakdown = banded.breakdown;
  }

  return {
    tax,
    effectiveRate: pay > 0 ? round2((tax / pay) * 100) / 100 : 0,
    marginalRate,
    personalAllowance: freePay,
    freePay,
    additionalPay,
    capped,
    breakdown,
  };
}

/** Plain words for what a parsed code means (GOV.UK "Tax codes"). */
export function describeTaxCode(parsed) {
  const where = { rUK: '', scotland: ' Scottish rates.', wales: ' Welsh rates (the same as England for 2026/27).' }[parsed.region];
  let text;
  if (parsed.kind === 'nt') {
    text = 'NT: no tax is taken from this pay.';
  } else if (parsed.kind === 'flat') {
    text = `${parsed.code}: all pay taxed at ${Math.round(parsed.rate * 1000) / 10}%, usually for a second job or pension.`;
  } else if (parsed.kind === 'k') {
    text = `${parsed.code}: £${parsed.additionalPay.toLocaleString('en-GB')} is added to your taxable pay for the year, to collect tax on income or benefits not taxed elsewhere.`;
  } else if (parsed.codeNumber === 0) {
    text = `${parsed.code}: no tax-free pay; all pay is taxed through the bands.`;
  } else {
    const letters = {
      L: 'the standard tax-free Personal Allowance',
      M: 'Marriage Allowance received from your partner',
      N: 'Marriage Allowance transferred to your partner',
      T: 'other calculations in your Personal Allowance',
    };
    text = `${parsed.code}: £${parsed.freePay.toLocaleString('en-GB')} tax-free pay for the year in payroll (${letters[parsed.letter]}).`;
  }
  if (parsed.emergency) {
    text += ` ${parsed.emergency} means an emergency basis: each payday is taxed on its own, which gives the same yearly total when your pay is the same every payday.`;
  }
  return text + where;
}
