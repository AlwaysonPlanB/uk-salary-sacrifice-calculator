/**
 * Income tax by type of income, 2026/27 and 2027/28 (England, Wales and Northern Ireland).
 *
 * From 6 April 2027 property income and savings income have their own rates:
 * 24% / 44% / 49% (Budget 2026, Annex A rates and allowances). Allowances and reliefs
 * are set against other income first, then property, savings and dividends, and income
 * is taxed in that order (HMRC technical note, Budget 2025). Thresholds are unchanged:
 * basic band £37,700, additional rate above £125,140, Personal Allowance £12,570.
 *
 * Sources:
 * https://www.gov.uk/government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar/annex-a-rates-and-allowances
 * https://www.gov.uk/government/publications/income-tax-changes-to-tax-rates-for-property-and-savings-income
 * https://www.gov.uk/government/publications/changes-to-tax-rates-for-property-savings-and-dividend-income/change-to-tax-rates-for-property-savings-and-dividend-income-technical-note
 */

import { RATES, calcPersonalAllowance } from './tax-engine.js';

export const YEARS = {
  '2026/27': {
    main:      [0.20, 0.40, 0.45],
    property:  [0.20, 0.40, 0.45],   // property income is taxed at the main rates
    savings:   [0.20, 0.40, 0.45],
    dividends: [0.1075, 0.3575, 0.3935],
    financeRelief: 0.20,             // Section 24 credit at the basic rate
  },
  '2027/28': {
    main:      [0.20, 0.40, 0.45],
    property:  [0.24, 0.44, 0.49],
    savings:   [0.24, 0.44, 0.49],
    dividends: [0.1075, 0.3575, 0.3935],
    financeRelief: 0.24,             // relief at the property basic rate
  },
};

const BASIC_LIMIT = 37700;                    // basic rate band, income after allowances
const HIGHER_LIMIT = RATES.additionalRateLimit; // 125,140, income after allowances
const STARTING_RATE_LIMIT = 5000;             // starting rate for savings (0%)
const PSA = { basic: 1000, higher: 500, additional: 0 };
const DIVIDEND_ALLOWANCE = RATES.dividends.allowance;

const ORDER = ['other', 'property', 'savings', 'dividends'];

function round2(x) {
  return Math.round(x * 100) / 100;
}

/**
 * Tax on the slice of stacked income from `from` to `to` (income after allowances),
 * at [basic, higher, additional] rates, band by band.
 */
function sliceTax(from, to, rates) {
  const edges = [[0, BASIC_LIMIT], [BASIC_LIMIT, HIGHER_LIMIT], [HIGHER_LIMIT, Infinity]];
  let tax = 0;
  edges.forEach(([lo, hi], i) => {
    const inBand = Math.max(0, Math.min(to, hi) - Math.max(from, lo));
    if (inBand > 0) tax += round2(inBand * rates[i]);
  });
  return tax;
}

/**
 * Income tax split by type of income, before any finance cost relief.
 * income: { other, property, savings, dividends } (gross, after any reliefs the caller deducts)
 * Returns { tax, byType, personalAllowance, taxable, savingsTaxFree, dividendsTaxFree }
 */
export function calcTaxByType(income, year = '2027/28', rates = YEARS[year]) {
  const amounts = {};
  ORDER.forEach((k) => { amounts[k] = Math.max(0, income[k] || 0); });
  const total = ORDER.reduce((s, k) => s + amounts[k], 0);

  // Personal Allowance tapers on total income, then is set against income in ORDER
  const personalAllowance = calcPersonalAllowance(total);
  let paLeft = personalAllowance;
  const taxable = {};
  ORDER.forEach((k) => {
    const used = Math.min(paLeft, amounts[k]);
    taxable[k] = amounts[k] - used;
    paLeft -= used;
  });
  const taxableTotal = ORDER.reduce((s, k) => s + taxable[k], 0);

  // Personal Savings Allowance depends on the highest band the person's income reaches
  const psa = taxableTotal <= BASIC_LIMIT ? PSA.basic
    : taxableTotal <= HIGHER_LIMIT ? PSA.higher
    : PSA.additional;

  // Starting rate for savings: £5,000, reduced by other and property income above the allowance
  const nonSavings = taxable.other + taxable.property;
  const startingRate = Math.max(0, STARTING_RATE_LIMIT - nonSavings);

  const savingsTaxFree = Math.min(taxable.savings, startingRate + psa);
  const dividendsTaxFree = Math.min(taxable.dividends, DIVIDEND_ALLOWANCE);

  // Stack in ORDER; tax-free slices still use up band space
  const byType = {};
  let pos = 0;
  byType.other = sliceTax(pos, pos + taxable.other, rates.main);
  pos += taxable.other;
  byType.property = sliceTax(pos, pos + taxable.property, rates.property);
  pos += taxable.property;
  byType.savings = sliceTax(pos + savingsTaxFree, pos + taxable.savings, rates.savings);
  pos += taxable.savings;
  byType.dividends = sliceTax(pos + dividendsTaxFree, pos + taxable.dividends, rates.dividends);

  ORDER.forEach((k) => { byType[k] = round2(byType[k]); });
  const tax = round2(ORDER.reduce((s, k) => s + byType[k], 0));

  return { tax, byType, personalAllowance, taxable, savingsTaxFree, dividendsTaxFree };
}

/**
 * Relief for residential finance costs (Section 24): a tax reduction at the relief rate on the
 * lowest of finance costs, property profits and adjusted total income above the Personal
 * Allowance. The rest is carried forward (GOV.UK).
 */
export function calcFinanceCostRelief(financeCosts, propertyProfit, incomeAbovePA, year = '2027/28', rates = YEARS[year]) {
  const relievable = Math.max(0, Math.min(financeCosts, propertyProfit, incomeAbovePA));
  return {
    relief: round2(relievable * rates.financeRelief),
    relievable,
    carriedForward: Math.max(0, financeCosts - relievable),
    rate: rates.financeRelief,
  };
}
