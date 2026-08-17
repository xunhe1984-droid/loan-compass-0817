/*
 * SAVE Exit Planner — repayment plan calculation engine
 * Pure functions, no DOM. Loaded by index.html (browser) and test.js (node).
 *
 * Rule sources (verified July 2026):
 * - RAP (Repayment Assistance Plan), launched 2026-07-01 under OBBBA:
 *   payment = 1%-10% of AGI by $10k brackets, $50/mo credit per dependent,
 *   $10/mo minimum, forgiveness after 360 on-time payments (30 years),
 *   unpaid monthly interest waived.
 * - IBR: discretionary income = AGI - 150% of HHS poverty guideline;
 *   10% (new borrowers on/after 2014-07-01, 20-yr forgiveness) or
 *   15% (older borrowers, 25-yr forgiveness); capped at 10-yr standard payment.
 * - Standard: fixed amortization over 10 years.
 * - 2026 HHS poverty guidelines (48 states + DC), ASPE Federal Register table.
 */

var SLA = (function () {
  'use strict';

  // 2026 HHS poverty guidelines, 48 contiguous states + DC, family size 1..8.
  var POVERTY_2026 = [15960, 21640, 27320, 33000, 38680, 44360, 50040, 55720];
  var POVERTY_EXTRA = 5680; // per additional person beyond 8
  // Alaska / Hawaii are higher; HHS derives them at ~1.25x / ~1.15x of the base.
  var AK_FACTOR = 1.25;
  var HI_FACTOR = 1.15;

  function povertyGuideline(familySize, region) {
    var n = Math.max(1, Math.round(familySize));
    var base = n <= POVERTY_2026.length
      ? POVERTY_2026[n - 1]
      : POVERTY_2026[POVERTY_2026.length - 1] + (n - POVERTY_2026.length) * POVERTY_EXTRA;
    if (region === 'AK') base *= AK_FACTOR;
    if (region === 'HI') base *= HI_FACTOR;
    return Math.round(base / 20) * 20; // HHS rounds to nearest $20
  }

  // Fixed amortization payment for principal P, annual rate (e.g. 6.5), n months.
  function amortize(principal, annualRatePct, months) {
    if (principal <= 0) return 0;
    var r = annualRatePct / 100 / 12;
    if (r === 0) return principal / months;
    var factor = Math.pow(1 + r, months);
    return principal * r / (1 - 1 / factor);
  }

  // RAP: percentage of AGI owed annually, by $10k bracket. 0 => flat $10/mo.
  function rapPercentOfAGI(agi) {
    if (agi <= 10000) return 0;
    return Math.min(10, Math.ceil(agi / 10000) - 1);
  }

  function rapMonthly(agi, dependents) {
    if (agi <= 10000) return 10;
    var pct = rapPercentOfAGI(agi);
    var raw = (agi * pct / 100) / 12 - 50 * Math.max(0, dependents);
    return Math.max(10, raw);
  }

  function ibrMonthly(agi, familySize, region, isNewBorrower2014, standardMonthly) {
    var guideline = povertyGuideline(familySize, region);
    var discretionary = Math.max(0, agi - 1.5 * guideline);
    var pct = isNewBorrower2014 ? 0.10 : 0.15;
    var pay = (discretionary * pct) / 12;
    return Math.min(pay, standardMonthly); // statutory cap
  }

  /**
   * Compute all three plans for one borrower profile.
   * input: { balance, annualRatePct, agi, familySize, region, newBorrower2014 }
   * Convention used on the site: dependents for the RAP credit = familySize - 1.
   */
  function comparePlans(input) {
    var balance = Math.max(0, Number(input.balance) || 0);
    var rate = Number(input.annualRatePct) || 0;
    var agi = Math.max(0, Number(input.agi) || 0);
    var familySize = Math.max(1, Math.round(Number(input.familySize) || 1));
    var dependents = Math.max(0, familySize - 1);
    var newBorrower = !!input.newBorrower2014;

    var standardMonthly = amortize(balance, rate, 120);
    var ibrPay = ibrMonthly(agi, familySize, input.region, newBorrower, standardMonthly);
    var rapPay = rapMonthly(agi, dependents);

    var ibrYears = newBorrower ? 20 : 25;

    return {
      standard: {
        id: 'standard',
        monthly: standardMonthly,
        years: 10,
        totalPaid: standardMonthly * 120,
        forgivenAtEnd: false
      },
      ibr: {
        id: 'ibr',
        monthly: ibrPay,
        years: ibrYears,
        totalPaid: ibrPay * 12 * ibrYears,
        forgivenAtEnd: true,
        cappedAtStandard: ibrPay >= standardMonthly - 0.005,
        version: newBorrower ? '10% (post-2014 borrower)' : '15% (pre-2014 borrower)'
      },
      rap: {
        id: 'rap',
        monthly: rapPay,
        years: 30,
        totalPaid: rapPay * 360,
        forgivenAtEnd: true,
        percentOfAGI: agi <= 10000 ? 0 : rapPercentOfAGI(agi)
      },
      meta: {
        dependents: dependents,
        povertyGuideline: povertyGuideline(familySize, input.region),
        discretionaryIncome: Math.max(0, agi - 1.5 * povertyGuideline(familySize, input.region))
      }
    };
  }

  return {
    povertyGuideline: povertyGuideline,
    amortize: amortize,
    rapPercentOfAGI: rapPercentOfAGI,
    rapMonthly: rapMonthly,
    ibrMonthly: ibrMonthly,
    comparePlans: comparePlans
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = SLA;
