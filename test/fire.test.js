'use strict';
const test = require('node:test');
const assert = require('node:assert');
const FIRE = require('../assets/fire.js');

test('realReturn follows the Fisher equation', () => {
  assert.ok(Math.abs(FIRE.realReturn(0.07, 0.03) - 0.0388349) < 1e-6);
  assert.strictEqual(FIRE.realReturn(0.05, 0.05), 0);
});

test('fiNumber = annual expenses / SWR (4% -> 25x)', () => {
  assert.strictEqual(FIRE.fiNumber(40000, 0.04), 1000000);
  assert.strictEqual(FIRE.fiNumber(40000, 0.035), 40000 / 0.035);
  assert.strictEqual(FIRE.fiNumber(40000, 0), Infinity);
});

test('iterative project() agrees with the closed form (cross-validation)', () => {
  const scenarios = [
    { currentNetWorth: 0,      annualContribution: 50000, realReturn: 0.05, target: 1250000 },
    { currentNetWorth: 200000, annualContribution: 30000, realReturn: 0.04, target: 1500000 },
    { currentNetWorth: 0,      annualContribution: 25000, realReturn: 0.05, target: 1875000 },
    { currentNetWorth: 500000, annualContribution: 80000, realReturn: 0.06, target: 2000000 }
  ];
  for (const s of scenarios) {
    const iter = FIRE.yearsToFI(s);
    const closed = FIRE.yearsToFIClosedForm(s);
    assert.ok(Math.abs(iter - closed) < 0.1, `iter ${iter} vs closed ${closed} for ${JSON.stringify(s)}`);
  }
});

test('already at or above FI returns 0 years', () => {
  assert.strictEqual(FIRE.yearsToFI({ currentNetWorth: 2e6, annualContribution: 0, realReturn: 0.05, target: 1e6 }), 0);
  assert.strictEqual(FIRE.yearsToFIClosedForm({ currentNetWorth: 1e6, annualContribution: 0, realReturn: 0.05, target: 1e6 }), 0);
});

test('no savings and no return never reaches a higher target', () => {
  assert.strictEqual(
    FIRE.yearsToFIClosedForm({ currentNetWorth: 1e5, annualContribution: 0, realReturn: 0, target: 1e6 }),
    Infinity
  );
});

test('coastNumber inverts compound growth', () => {
  const target = 1e6, r = 0.05, n = 30;
  const coast = FIRE.coastNumber(target, r, n);
  assert.ok(Math.abs(coast * Math.pow(1 + r, n) - target) < 1e-6);
  assert.ok(coast < target); // you need less than the target today, thanks to growth
});

test('shockingly simple math: savings rate -> years (within ~1yr of canonical)', () => {
  // Canonical figures (start from $0, 5% real return, 4% SWR, retire on current spend).
  const opts = { income: 100000, swr: 0.04, realReturn: 0.05, currentNetWorth: 0 };
  const canonical = { '0.10': 51, '0.25': 32, '0.50': 17, '0.75': 7 };
  for (const p in canonical) {
    const y = FIRE.yearsForSavingsRate(Number(p), opts);
    assert.ok(Math.abs(y - canonical[p]) <= 1.5,
      `savings rate ${p}: got ${y.toFixed(1)}, expected ~${canonical[p]}`);
  }
});

test('a higher savings rate always reaches FI sooner', () => {
  const opts = { income: 100000, swr: 0.04, realReturn: 0.05, currentNetWorth: 0 };
  let prev = Infinity;
  for (const p of [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7]) {
    const y = FIRE.yearsForSavingsRate(p, opts);
    assert.ok(y < prev, `p=${p} (${y.toFixed(1)}y) should beat previous (${prev})`);
    prev = y;
  }
});

test('sensitivity ranks levers and reports years saved', () => {
  const s = FIRE.sensitivity({ income: 100000, spending: 60000, currentNetWorth: 100000, realReturn: 0.05, swr: 0.04 });
  assert.ok(isFinite(s.base));
  assert.strictEqual(s.levers.length, 3);
  // sorted descending by yearsSaved
  assert.ok(s.levers[0].yearsSaved >= s.levers[1].yearsSaved);
  assert.ok(s.levers[1].yearsSaved >= s.levers[2].yearsSaved);
});
