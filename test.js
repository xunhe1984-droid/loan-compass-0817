/* Quick sanity checks for engine.js — run: node test.js */
var SLA = require('./engine.js');

function near(a, b, tol, label) {
  var ok = Math.abs(a - b) <= tol;
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + label + ': got ' + a.toFixed(2) + ', expected ~' + b.toFixed(2));
  return ok;
}

var allOk = true;

// Poverty guidelines 2026
allOk &= near(SLA.povertyGuideline(1, '48'), 15960, 0, 'poverty 1 person (48 states)');
allOk &= near(SLA.povertyGuideline(4, '48'), 33000, 0, 'poverty family of 4');
allOk &= near(SLA.povertyGuideline(9, '48'), 55720 + 5680, 40, 'poverty family of 9');
allOk &= near(SLA.povertyGuideline(1, 'AK'), 15960 * 1.25, 20, 'poverty 1 person Alaska');

// Standard amortization: $37,000 @ 6.5% for 120 months ≈ $420
allOk &= near(SLA.amortize(37000, 6.5, 120), 420.1, 1, 'standard payment 37k @ 6.5%');

// RAP bracket checks (from SavingForCollege worked examples)
allOk &= near(SLA.rapMonthly(25000, 0), 41.67, 0.1, 'RAP @25k (2%)');
allOk &= near(SLA.rapMonthly(40000, 0), 100, 0.5, 'RAP @40k (3%)');
allOk &= near(SLA.rapMonthly(60000, 0), 250, 0.5, 'RAP @60k (5%)');
allOk &= near(SLA.rapMonthly(90000, 0), 600, 0.5, 'RAP @90k (8%)');
allOk &= near(SLA.rapMonthly(200000, 0), 1666.67, 0.5, 'RAP @200k (10%)');
allOk &= near(SLA.rapMonthly(25000, 1), 10, 0.01, 'RAP @25k with 1 dependent hits $10 floor');
allOk &= near(SLA.rapMonthly(8000, 0), 10, 0.01, 'RAP @8k flat $10');

// Case 1: typical SAVE refugee — 37k bal, 6.5%, AGI 55k, single, new borrower
var c1 = SLA.comparePlans({ balance: 37000, annualRatePct: 6.5, agi: 55000, familySize: 1, region: '48', newBorrower2014: true });
allOk &= near(c1.standard.monthly, 420.1, 1, 'case1 standard');
allOk &= near(c1.ibr.monthly, 258.83, 0.5, 'case1 IBR (10% of disc. 31,060)');
allOk &= near(c1.rap.monthly, 229.17, 0.5, 'case1 RAP');
console.log('      case1 total paid -> std ' + c1.standard.totalPaid.toFixed(0) +
  ' | IBR(20y) ' + c1.ibr.totalPaid.toFixed(0) + ' | RAP(30y) ' + c1.rap.totalPaid.toFixed(0));

// Case 2: low income family of 2, old borrower — IBR should be $0, RAP $10
var c2 = SLA.comparePlans({ balance: 30000, annualRatePct: 6, agi: 25000, familySize: 2, region: '48', newBorrower2014: false });
allOk &= near(c2.ibr.monthly, 0, 0.01, 'case2 IBR zero (below 150% poverty)');
allOk &= near(c2.rap.monthly, 10, 0.01, 'case2 RAP floor');
allOk &= near(c2.standard.monthly, 333.06, 1, 'case2 standard');

// Case 3: high earner — IBR capped at standard, RAP (10%) more than standard
var c3 = SLA.comparePlans({ balance: 80000, annualRatePct: 7, agi: 150000, familySize: 1, region: '48', newBorrower2014: true });
allOk &= near(c3.ibr.monthly, c3.standard.monthly, 0.5, 'case3 IBR capped at standard');
allOk &= near(c3.rap.monthly, 1250, 0.5, 'case3 RAP 10%');
console.log('      case3 monthly -> std ' + c3.standard.monthly.toFixed(0) + ' | IBR ' + c3.ibr.monthly.toFixed(0) + ' | RAP ' + c3.rap.monthly.toFixed(0));

console.log(allOk ? '\nALL CHECKS PASSED' : '\nSOME CHECKS FAILED');
process.exit(allOk ? 0 : 1);
