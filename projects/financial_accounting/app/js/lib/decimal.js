/*
 * Financial Intelligence Studio — exact decimal helpers.
 * Monetary amounts are integer cents (JS safe integers). Rates are kept both as
 * a floating value (display, TREMA/WACC) and as an exact rational used when a
 * rate is applied to a monetary amount, so that half-up rounding to cents is
 * exact (knowledge: financial_statements_and_periods.md §2.1).
 * No DOM dependency: usable from the browser and from Node tests.
 */
(function (root) {
  'use strict';
  const FIS = (root.FIS = root.FIS || {});

  /** Parse a decimal text ("19666.2", "-3", "1.5E-3") into {n: BigInt, d: BigInt} (d = 10^k). */
  function parseRational(text) {
    if (typeof text !== 'string') text = String(text);
    const s = text.trim();
    const m = /^([+-])?(\d+)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$|^([+-])?\.(\d+)(?:[eE]([+-]?\d+))?$/.exec(s);
    if (!m) return null;
    let sign, intPart, frac, exp;
    if (m[2] !== undefined) { sign = m[1]; intPart = m[2]; frac = m[3] || ''; exp = m[4]; }
    else { sign = m[5]; intPart = '0'; frac = m[6]; exp = m[7]; }
    let digits = BigInt(intPart + frac);
    let scale = frac.length - (exp ? parseInt(exp, 10) : 0);
    if (Math.abs(scale) > 60) return null;
    let n, d;
    if (scale >= 0) { n = digits; d = 10n ** BigInt(scale); }
    else { n = digits * 10n ** BigInt(-scale); d = 1n; }
    if (sign === '-') n = -n;
    return reduce(n, d);
  }

  function gcd(a, b) { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { [a, b] = [b, a % b]; } return a; }
  function reduce(n, d) { if (n === 0n) return { n: 0n, d: 1n }; const g = gcd(n, d); return { n: n / g, d: d / g }; }

  /** Round the rational n/d (d > 0) to an integer, half away from zero ("mitad hacia arriba"). */
  function roundHalfUp(n, d) {
    const neg = n < 0n;
    const a = neg ? -n : n;
    const q = (2n * a + d) / (2n * d);
    return neg ? -q : q;
  }

  /** Convert a rational to integer cents if it has at most two decimals; tolerate binary-float noise below 1e-7. */
  function rationalToCents(q) {
    const scaled = { n: q.n * 100n, d: q.d };
    if (scaled.n % scaled.d === 0n) return toSafe(scaled.n / scaled.d);
    const rounded = roundHalfUp(scaled.n, scaled.d);
    // |value*100 - rounded| * 1e5 < 1  <=>  |value - rounded/100| < 1e-7
    let diff = scaled.n - rounded * scaled.d;
    if (diff < 0n) diff = -diff;
    if (diff * 100000n < scaled.d) return toSafe(rounded);
    return null;
  }

  function toSafe(big) {
    const num = Number(big);
    return Number.isSafeInteger(num) ? num : null;
  }

  /** cents × (rate n/d) ÷ divisor, rounded half-up to cents. */
  function applyRate(cents, rate, divisor) {
    const div = BigInt(divisor || 1);
    return toSafe(roundHalfUp(BigInt(cents) * rate.n, rate.d * div));
  }

  /** cents ÷ integer divisor, rounded half-up. */
  function divRound(cents, divisor) {
    return toSafe(roundHalfUp(BigInt(cents), BigInt(divisor)));
  }

  function rationalToNumber(q) { return Number(q.n) / Number(q.d); }

  FIS.decimal = { parseRational, roundHalfUp, rationalToCents, applyRate, divRound, rationalToNumber };
})(typeof globalThis !== 'undefined' ? globalThis : this);
