/*!
 * fire-compass — core FIRE math engine.
 * Dependency-free. Runs in the browser (window.FIRE) and in Node (require).
 *
 * Convention: all amounts are in TODAY'S purchasing power, and growth uses a
 * REAL (inflation-adjusted) return. Contributions compound monthly, applied at
 * the end of each month (ordinary annuity). This matches how people actually
 * save and reproduces the classic "shockingly simple math" table within ~1yr.
 *
 * MIT License.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FIRE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function num(v, d) { v = Number(v); return isFinite(v) ? v : (d === undefined ? 0 : d); }
  function round2(v) { return Math.round(v * 100) / 100; }

  /** Fisher equation: real return from nominal return and inflation.
   *  realReturn(0.07, 0.03) ≈ 0.03883 */
  function realReturn(nominal, inflation) {
    return (1 + num(nominal)) / (1 + num(inflation)) - 1;
  }

  /** Monthly rate equivalent of an annual rate. */
  function monthlyRate(annualRate) {
    return Math.pow(1 + num(annualRate), 1 / 12) - 1;
  }

  /** FI target net worth = annual retirement expenses / safe withdrawal rate.
   *  A 4% SWR implies 25x annual expenses. */
  function fiNumber(annualExpenses, swr) {
    swr = num(swr);
    if (swr <= 0) return Infinity;
    return num(annualExpenses) / swr;
  }

  /**
   * Project net worth forward, month by month, until `target` is reached or
   * `maxYears` elapses.
   * @returns {{years:number, reached:boolean, trajectory:{year:number,netWorth:number}[]}}
   */
  function project(opts) {
    opts = opts || {};
    var nw0 = num(opts.currentNetWorth, 0);
    var annualContribution = num(opts.annualContribution, 0);
    var rAnnual = num(opts.realReturn, 0);
    var target = num(opts.target, Infinity);
    var maxYears = num(opts.maxYears, 100);

    var rm = monthlyRate(rAnnual);
    var cm = annualContribution / 12;
    var nw = nw0;
    var trajectory = [{ year: 0, netWorth: round2(nw) }];
    var maxMonths = Math.round(maxYears * 12);
    var reachedMonth = nw >= target ? 0 : -1;

    for (var m = 1; m <= maxMonths; m++) {
      nw = nw * (1 + rm) + cm;
      if (reachedMonth < 0 && nw >= target) reachedMonth = m;
      if (m % 12 === 0) trajectory.push({ year: m / 12, netWorth: round2(nw) });
    }
    return {
      years: reachedMonth < 0 ? Infinity : reachedMonth / 12,
      reached: reachedMonth >= 0,
      trajectory: trajectory
    };
  }

  /** Fractional years to reach FI (iterative). */
  function yearsToFI(opts) { return project(opts).years; }

  /** Closed-form years to target — used to cross-check project(). */
  function yearsToFIClosedForm(opts) {
    opts = opts || {};
    var nw0 = num(opts.currentNetWorth, 0);
    var c = num(opts.annualContribution, 0) / 12;
    var rm = monthlyRate(num(opts.realReturn, 0));
    var T = num(opts.target, Infinity);
    if (nw0 >= T) return 0;
    if (rm === 0) return c <= 0 ? Infinity : ((T - nw0) / c) / 12;
    var base = nw0 + c / rm;
    var top = T + c / rm;
    if (base <= 0 || top / base <= 0) return Infinity;
    var n = Math.log(top / base) / Math.log(1 + rm);
    return n < 0 ? Infinity : n / 12;
  }

  /** Coast FIRE number: net worth needed TODAY so that, with NO further
   *  contributions, it grows to `target` in `yearsToGrow` years. */
  function coastNumber(target, realReturnRate, yearsToGrow) {
    return num(target) / Math.pow(1 + num(realReturnRate), num(yearsToGrow));
  }

  /**
   * "Shockingly simple math": assuming you retire on your CURRENT spending,
   * how many years to FI at savings rate p (0..1), holding income constant?
   * Higher p both raises contributions AND lowers the target — the double effect.
   */
  function yearsForSavingsRate(p, opts) {
    opts = opts || {};
    p = num(p);
    var income = num(opts.income, 0);
    var spending = income * (1 - p);
    return yearsToFIClosedForm({
      currentNetWorth: num(opts.currentNetWorth, 0),
      annualContribution: income * p,
      realReturn: num(opts.realReturn, 0.05),
      target: fiNumber(spending, num(opts.swr, 0.04))
    });
  }

  /**
   * "Biggest lever" sensitivity. Given the core inputs, compute how many years
   * each standardized improvement would shave off. Returns the base case plus a
   * sorted list of levers.
   */
  function sensitivity(opts) {
    opts = opts || {};
    var income = num(opts.income), spending = num(opts.spending);
    var nw0 = num(opts.currentNetWorth), r = num(opts.realReturn), swr = num(opts.swr, 0.04);
    function yrs(inc, spend, rr) {
      return yearsToFIClosedForm({
        currentNetWorth: nw0, annualContribution: inc - spend,
        realReturn: rr, target: fiNumber(spend, swr)
      });
    }
    var base = yrs(income, spending, r);
    var levers = [
      { key: 'save5', incomeDelta: 0, spendFactor: 1 - 0.05 * income / (spending || 1), years: yrs(income, Math.max(0, spending - 0.05 * income), r) },
      { key: 'earn10', incomeDelta: 0.10, spendFactor: 1, years: yrs(income * 1.10, spending, r) },
      { key: 'return1', incomeDelta: 0, spendFactor: 1, years: yrs(income, spending, r + 0.01) }
    ].map(function (l) {
      l.yearsSaved = (isFinite(base) && isFinite(l.years)) ? round2(base - l.years) : Infinity;
      return l;
    }).sort(function (a, b) { return b.yearsSaved - a.yearsSaved; });
    return { base: base, levers: levers };
  }

  return {
    realReturn: realReturn,
    monthlyRate: monthlyRate,
    fiNumber: fiNumber,
    project: project,
    yearsToFI: yearsToFI,
    yearsToFIClosedForm: yearsToFIClosedForm,
    coastNumber: coastNumber,
    yearsForSavingsRate: yearsForSavingsRate,
    sensitivity: sensitivity
  };
});
