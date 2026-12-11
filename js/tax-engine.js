/**
 * UK Tax Engine - 2026/27 HMRC Tax Rates & Pure Calculation Functions
 * Foundation module imported by all other calculator modules.
 */

export const TAX_YEAR = '2026/27';

export const RATES = {
  personalAllowance: 12570,
  paTaperThreshold: 100000,
  // Top of the higher (rUK) and advanced (Scotland) bands, as income after allowances
  additionalRateLimit: 125140,

  // England, Wales & NI income tax bands
  incomeTax: {
    basic:      { lower: 12571, upper: 50270,  rate: 0.20 },
    higher:     { lower: 50271, upper: 125140, rate: 0.40 },
    additional: { lower: 125141,               rate: 0.45 },
  },

  // Scottish income tax bands
  scottishTax: {
    starter:      { lower: 12571, upper: 16537,  rate: 0.19 },
    basic:        { lower: 16538, upper: 29526,  rate: 0.20 },
    intermediate: { lower: 29527, upper: 43662,  rate: 0.21 },
    higher:       { lower: 43663, upper: 75000,  rate: 0.42 },
    advanced:     { lower: 75001, upper: 125140, rate: 0.45 },
    top:          { lower: 125141,               rate: 0.48 },
  },

  nationalInsurance: {
    primaryThreshold: 12570,
    upperEarningsLimit: 50270,
    lowerRate: 0.08,
    upperRate: 0.02,
  },

  employerNI: {
    secondaryThreshold: 5000,
    rate: 0.15,
  },

  selfEmployedNI: {
    class2WeeklyRate: 3.65,     // voluntary rate only (below the small profits threshold)
    smallProfitsThreshold: 7105, // at or above this, Class 2 is treated as paid (nothing to pay)
    class4LowerProfit: 12570,
    class4UpperProfit: 50270,
    class4LowerRate: 0.06,
    class4UpperRate: 0.02,
  },

  studentLoan: {
    plan1:        { threshold: 26900, rate: 0.09 },
    plan2:        { threshold: 29385, rate: 0.09 },
    plan4:        { threshold: 33795, rate: 0.09 },
    plan5:        { threshold: 25000, rate: 0.09 },
    postgraduate: { threshold: 21000, rate: 0.06 },
  },

  dividends: {
    allowance: 500,
    basic: 0.1075,
    higher: 0.3575,
    additional: 0.3935,
  },

  capitalGains: {
    annualExempt: 3000,
    basicRate: 0.18,
    higherRate: 0.24,
    badr: 0.18,
    residential: { basic: 0.18, higher: 0.24 },
  },

  pension: {
    annualAllowance: 60000,
    taperedAAThreshold: 200000,
    taperedAAAdjustedThreshold: 260000,
    minimumTaperedAA: 10000,
    moneyPurchaseAA: 10000,
    salarySacrificeNICap2029: 2000,
  },

  corporationTax: {
    smallProfitsRate: 0.19,
    smallProfitsLimit: 50000,
    mainRate: 0.25,
    mainRateLimit: 250000,
  },

  // Company car appropriate percentages for 2026/27 (GOV.UK HMRC 480 appendix 2).
  // Band edges are inclusive maximum CO2 in g/km.
  bik: {
    electric: 0.04,
    pluginHybrid: [
      { maxCO2: 50, ranges: [
        { minRange: 130, rate: 0.04 },
        { minRange: 70,  rate: 0.07 },
        { minRange: 40,  rate: 0.10 },
        { minRange: 30,  rate: 0.14 },
        { minRange: 0,   rate: 0.16 },
      ]},
    ],
    petrol: [
      { maxCO2: 54,  rate: 0.17 },
      { maxCO2: 59,  rate: 0.18 },
      { maxCO2: 64,  rate: 0.19 },
      { maxCO2: 69,  rate: 0.20 },
      { maxCO2: 74,  rate: 0.21 },
      { maxCO2: 79,  rate: 0.21 },
      { maxCO2: 84,  rate: 0.22 },
      { maxCO2: 89,  rate: 0.23 },
      { maxCO2: 94,  rate: 0.24 },
      { maxCO2: 99,  rate: 0.25 },
      { maxCO2: 104, rate: 0.26 },
      { maxCO2: 109, rate: 0.27 },
      { maxCO2: 114, rate: 0.28 },
      { maxCO2: 119, rate: 0.29 },
      { maxCO2: 124, rate: 0.30 },
      { maxCO2: 129, rate: 0.31 },
      { maxCO2: 134, rate: 0.32 },
      { maxCO2: 139, rate: 0.33 },
      { maxCO2: 144, rate: 0.34 },
      { maxCO2: 149, rate: 0.35 },
      { maxCO2: 154, rate: 0.36 },
      { maxCO2: Infinity, rate: 0.37 },
    ],
    dieselSupplement: 0.04,
    maxBikRate: 0.37,
  },

  isa: {
    annualAllowance: 20000,
    cashIsaCap2027: 12000,
  },
};

/* ------------------------------------------------------------------ */
/*  Helper                                                            */
/* ------------------------------------------------------------------ */

function round2(x) {
  return Math.round(x * 100) / 100;
}

/* ------------------------------------------------------------------ */
/*  Personal Allowance                                                */
/* ------------------------------------------------------------------ */

/**
 * Effective personal allowance after taper.
 * Reduces by £1 for every £2 above £100,000.
 */
export function calcPersonalAllowance(grossIncome) {
  if (grossIncome <= RATES.paTaperThreshold) {
    return RATES.personalAllowance;
  }
  const reduction = Math.floor((grossIncome - RATES.paTaperThreshold) / 2);
  return Math.max(0, RATES.personalAllowance - reduction);
}

/* ------------------------------------------------------------------ */
/*  Income Tax                                                        */
/* ------------------------------------------------------------------ */

/**
 * Tax on income left after allowances, run through the rUK or Scottish bands.
 * Band widths match GOV.UK "Rates and thresholds for employers" (above the PAYE threshold).
 * Returns { tax, marginalRate, breakdown[] }
 */
export function calcTaxThroughBands(incomeAfterPA, isScottish = false) {
  const bands = isScottish ? RATES.scottishTax : RATES.incomeTax;
  const breakdown = [];
  let totalTax = 0;
  let remaining = Math.max(0, incomeAfterPA);
  let marginalRate = 0;

  for (const [name, band] of Object.entries(bands)) {
    if (remaining <= 0) break;

    // Width of this band: from (band.lower - PA offset) to band.upper
    // We work on income-after-PA, so bands are relative to 0.
    // Band edges are stored as gross income with the full PA, except the £125,140
    // limit, which GOV.UK sets on income after allowances.
    const bandStart = band.lower - RATES.personalAllowance - 1; // offset from 0
    let bandWidth = Infinity;
    if (band.upper === RATES.additionalRateLimit) {
      bandWidth = RATES.additionalRateLimit - bandStart;
    } else if (band.upper) {
      bandWidth = band.upper - band.lower + 1;
    }

    const taxableInBand = Math.min(remaining, bandWidth);
    const taxForBand = round2(taxableInBand * band.rate);

    if (taxableInBand > 0) {
      breakdown.push({
        band: name,
        rate: band.rate,
        taxableAmount: round2(taxableInBand),
        tax: taxForBand,
      });
      totalTax += taxForBand;
      marginalRate = band.rate;
    }

    remaining -= taxableInBand;
  }

  return { tax: round2(totalTax), marginalRate, breakdown };
}

/**
 * Progressive income tax for England/Wales/NI or Scotland.
 * Returns { tax, effectiveRate, marginalRate, personalAllowance, breakdown[] }
 */
export function calcIncomeTax(taxableIncome, isScottish = false, allowanceIncome = taxableIncome) {
  // allowanceIncome: income used to taper the PA (pass salary + dividends for directors)
  const pa = calcPersonalAllowance(allowanceIncome);
  const incomeAfterPA = Math.max(0, taxableIncome - pa);

  const banded = calcTaxThroughBands(incomeAfterPA, isScottish);
  const breakdown = banded.breakdown;
  let totalTax = banded.tax;
  let marginalRate = banded.marginalRate;

  totalTax = round2(totalTax);

  // Detect 60% effective marginal rate in PA taper zone (£100k-£125,140)
  if (
    taxableIncome > RATES.paTaperThreshold &&
    taxableIncome <= RATES.additionalRateLimit
  ) {
    // In the taper zone the effective marginal rate is 60% for rUK (40% tax + 20% lost PA)
    // or 67.5% for Scotland (45% advanced + 22.5% lost PA)
    if (isScottish) {
      // The whole taper zone falls in the Scottish advanced band (£62,431 to £125,140 after allowances)
      marginalRate = 0.675; // 45% + 22.5% effective from PA taper
    } else {
      marginalRate = 0.60; // 40% + 20% effective from PA taper
    }
  }

  const effectiveRate = taxableIncome > 0
    ? round2((totalTax / taxableIncome) * 100) / 100
    : 0;

  return {
    tax: totalTax,
    effectiveRate,
    marginalRate,
    personalAllowance: pa,
    breakdown,
  };
}

/* ------------------------------------------------------------------ */
/*  Employee National Insurance                                       */
/* ------------------------------------------------------------------ */

/**
 * Employee NI: 8% on £12,570-£50,270, 2% above £50,270.
 */
export function calcEmployeeNI(niableIncome) {
  if (niableIncome <= RATES.nationalInsurance.primaryThreshold) {
    return 0;
  }

  const { primaryThreshold, upperEarningsLimit, lowerRate, upperRate } =
    RATES.nationalInsurance;

  let ni = 0;

  const mainBand = Math.min(niableIncome, upperEarningsLimit) - primaryThreshold;
  ni += Math.max(0, mainBand) * lowerRate;

  if (niableIncome > upperEarningsLimit) {
    ni += (niableIncome - upperEarningsLimit) * upperRate;
  }

  return round2(ni);
}

/* ------------------------------------------------------------------ */
/*  Employer National Insurance                                       */
/* ------------------------------------------------------------------ */

/**
 * Employer NI: 15% above £5,000.
 */
export function calcEmployerNI(salary) {
  if (salary <= RATES.employerNI.secondaryThreshold) {
    return 0;
  }
  return round2(
    (salary - RATES.employerNI.secondaryThreshold) * RATES.employerNI.rate
  );
}

/* ------------------------------------------------------------------ */
/*  Self-Employed National Insurance                                  */
/* ------------------------------------------------------------------ */

/**
 * Self-employed NI: Class 2 + Class 4.
 * Class 2 is never compulsory: at profits of £7,105 or more it is treated as paid,
 * and below that it is voluntary (not included here).
 * Returns { class2, class4, total }
 */
export function calcSelfEmployedNI(profit) {
  const se = RATES.selfEmployedNI;

  // Class 2: nothing to pay (treated as paid, or voluntary below £7,105)
  const class2 = 0;

  // Class 4: 6% on £12,570-£50,270, 2% above £50,270
  let class4 = 0;
  if (profit > se.class4LowerProfit) {
    const mainBand =
      Math.min(profit, se.class4UpperProfit) - se.class4LowerProfit;
    class4 += Math.max(0, mainBand) * se.class4LowerRate;

    if (profit > se.class4UpperProfit) {
      class4 += (profit - se.class4UpperProfit) * se.class4UpperRate;
    }
    class4 = round2(class4);
  }

  return {
    class2,
    class4,
    total: round2(class2 + class4),
  };
}

/* ------------------------------------------------------------------ */
/*  Corporation Tax                                                   */
/* ------------------------------------------------------------------ */

/**
 * Corporation tax with marginal relief.
 * 19% if profit <= £50k, 25% if >= £250k, marginal relief between.
 * Returns { tax, effectiveRate }
 */
export function calcCorporationTax(profit) {
  const { smallProfitsRate, smallProfitsLimit, mainRate, mainRateLimit } =
    RATES.corporationTax;

  if (profit <= 0) {
    return { tax: 0, effectiveRate: 0 };
  }

  let tax;

  if (profit <= smallProfitsLimit) {
    tax = round2(profit * smallProfitsRate);
  } else if (profit >= mainRateLimit) {
    tax = round2(profit * mainRate);
  } else {
    // Marginal relief band
    // HMRC formula: MR = (upper limit - profit) × 3/200
    // See: gov.uk/guidance/corporation-tax-marginal-relief
    const mainTax = profit * mainRate;
    const marginalRelief = (mainRateLimit - profit) * 3 / 200;
    tax = round2(mainTax - marginalRelief);
  }

  const effectiveRate = round2((tax / profit) * 100) / 100;

  return { tax, effectiveRate };
}

/* ------------------------------------------------------------------ */
/*  Dividend Tax                                                      */
/* ------------------------------------------------------------------ */

/**
 * Dividend tax considering other income already occupying bands.
 * Returns { tax, breakdown[] }
 */
export function calcDividendTax(dividendIncome, otherTaxableIncome) {
  if (dividendIncome <= 0) {
    return { tax: 0, breakdown: [] };
  }

  // Personal Allowance tapers on total income (other income plus dividends).
  // It is used against other income first; any unused part covers dividends.
  const pa = calcPersonalAllowance(otherTaxableIncome + dividendIncome);
  const paLeftForDividends = Math.max(0, pa - otherTaxableIncome);
  const dividendsAfterPA = Math.max(0, dividendIncome - paLeftForDividends);

  // Bands as income after allowances (GOV.UK): basic to £37,700, higher to £125,140.
  // Scottish taxpayers use these UK bands for dividends.
  const basicLimit = RATES.incomeTax.basic.upper - RATES.personalAllowance; // 37700
  const higherLimit = RATES.additionalRateLimit;                              // 125140

  // Dividends sit on top of other income. The £500 allowance is taxed at 0%
  // but still uses up band space.
  const otherAfterPA = Math.max(0, otherTaxableIncome - pa);
  const start = otherAfterPA + Math.min(RATES.dividends.allowance, dividendsAfterPA);
  const end = otherAfterPA + dividendsAfterPA;

  const breakdown = [];
  let totalTax = 0;

  const slices = [
    { band: 'basic', rate: RATES.dividends.basic, from: 0, to: basicLimit },
    { band: 'higher', rate: RATES.dividends.higher, from: basicLimit, to: higherLimit },
    { band: 'additional', rate: RATES.dividends.additional, from: higherLimit, to: Infinity },
  ];

  for (const slice of slices) {
    const inBand = Math.max(0, Math.min(end, slice.to) - Math.max(start, slice.from));
    if (inBand > 0) {
      const t = round2(inBand * slice.rate);
      breakdown.push({
        band: slice.band,
        rate: slice.rate,
        taxableAmount: round2(inBand),
        tax: t,
      });
      totalTax += t;
    }
  }

  return {
    tax: round2(totalTax),
    breakdown,
  };
}

/* ------------------------------------------------------------------ */
/*  Capital Gains Tax                                                 */
/* ------------------------------------------------------------------ */

/**
 * CGT with £3k annual exempt amount.
 * 18%/24% based on remaining basic rate band. BADR flat 18%.
 * Returns { tax }
 */
export function calcCapitalGainsTax(
  gains,
  otherTaxableIncome,
  isResidential = false,
  isBADR = false
) {
  if (gains <= 0) {
    return { tax: 0 };
  }

  const taxableGains = Math.max(0, gains - RATES.capitalGains.annualExempt);

  if (taxableGains <= 0) {
    return { tax: 0 };
  }

  // BADR: flat 18%
  if (isBADR) {
    return { tax: round2(taxableGains * RATES.capitalGains.badr) };
  }

  const pa = calcPersonalAllowance(otherTaxableIncome);
  const otherAfterPA = Math.max(0, otherTaxableIncome - pa);
  const basicBandRemaining = Math.max(
    0,
    RATES.incomeTax.basic.upper - pa - otherAfterPA
  );

  const basicRateAmount = Math.min(taxableGains, basicBandRemaining);
  const higherRateAmount = taxableGains - basicRateAmount;

  let basicRate, higherRate;
  if (isResidential) {
    basicRate = RATES.capitalGains.residential.basic;
    higherRate = RATES.capitalGains.residential.higher;
  } else {
    basicRate = RATES.capitalGains.basicRate;
    higherRate = RATES.capitalGains.higherRate;
  }

  const tax = round2(
    basicRateAmount * basicRate + higherRateAmount * higherRate
  );

  return { tax };
}

/* ------------------------------------------------------------------ */
/*  Tapered Annual Allowance (Pension)                                */
/* ------------------------------------------------------------------ */

/**
 * Pension annual allowance (GOV.UK): £60k. Reduced only when threshold income is
 * over £200k AND adjusted income is over £260k: £1 less per £2 over £260k, min £10k.
 * Threshold income: income with pension salary sacrifice added back.
 * Adjusted income: threshold income plus employer pension contributions.
 */
export function calcTaperedAA(thresholdIncome, adjustedIncome = thresholdIncome) {
  if (
    thresholdIncome <= RATES.pension.taperedAAThreshold ||
    adjustedIncome <= RATES.pension.taperedAAAdjustedThreshold
  ) {
    return RATES.pension.annualAllowance;
  }

  const reduction = Math.floor(
    (adjustedIncome - RATES.pension.taperedAAAdjustedThreshold) / 2
  );

  return Math.max(
    RATES.pension.minimumTaperedAA,
    RATES.pension.annualAllowance - reduction
  );
}

/* ------------------------------------------------------------------ */
/*  Formatting Utilities                                              */
/* ------------------------------------------------------------------ */

/**
 * Format as currency, no pence for whole numbers. e.g. "£55,000"
 */
export function formatCurrency(amount) {
  const rounded = round2(amount);
  if (Number.isInteger(rounded)) {
    return '\u00A3' + rounded.toLocaleString('en-GB');
  }
  return (
    '\u00A3' +
    rounded.toLocaleString('en-GB', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

/**
 * Format as currency, always 2dp. e.g. "£55,000.00"
 */
export function formatCurrencyPence(amount) {
  return (
    '\u00A3' +
    round2(amount).toLocaleString('en-GB', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

/**
 * Format a rate as percentage. e.g. 0.20 -> "20.0%"
 */
export function formatPercent(rate) {
  return (rate * 100).toFixed(1) + '%';
}
