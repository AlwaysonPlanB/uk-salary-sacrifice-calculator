/**
 * Pay entered per year, month, week or hour, and yearly figures shown by period.
 * 12 months and 52 weeks a year. Month and week figures are the yearly figures divided
 * by 12 and 52, to the penny; a payslip works out tax and NI each pay period, so it can
 * differ slightly.
 */

export const MONTHS_PER_YEAR = 12;
export const WEEKS_PER_YEAR = 52;

function round2(x) {
  return Math.round(x * 100) / 100;
}

/** Entered pay to yearly pay. Hourly pay needs hours per week; without them it is 0. */
export function toYearly(amount, period = 'year', hoursPerWeek = 0) {
  const pay = Math.max(0, Number(amount) || 0);
  switch (period) {
    case 'month': return round2(pay * MONTHS_PER_YEAR);
    case 'week': return round2(pay * WEEKS_PER_YEAR);
    case 'hour': return round2(pay * Math.max(0, Number(hoursPerWeek) || 0) * WEEKS_PER_YEAR);
    default: return pay;
  }
}

/** A yearly figure as { year, month, week }, each to the penny. */
export function perPeriod(yearly) {
  const y = Number(yearly) || 0;
  return { year: round2(y), month: round2(y / MONTHS_PER_YEAR), week: round2(y / WEEKS_PER_YEAR) };
}
