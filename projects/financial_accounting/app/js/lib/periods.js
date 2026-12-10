/*
 * Financial Intelligence Studio — period helpers ('YYYY-MM' months, fiscal years).
 * No DOM dependency.
 */
(function (root) {
  'use strict';
  const FIS = (root.FIS = root.FIS || {});
  const PERIOD_RE = /^(\d{4})-(0[1-9]|1[0-2])$/;

  function periodIndex(p) { const m = PERIOD_RE.exec(p); return m ? (+m[1]) * 12 + (+m[2] - 1) : null; }
  function periodFromIndex(i) { const y = Math.floor(i / 12); return `${y}-${String((i % 12) + 1).padStart(2, '0')}`; }
  function periodRange(a, b) { const out = []; for (let i = periodIndex(a); i <= periodIndex(b); i++) out.push(periodFromIndex(i)); return out; }
  function addMonths(p, n) { return periodFromIndex(periodIndex(p) + n); }
  function yearOf(p) { return +p.slice(0, 4); }
  function monthOf(p) { return +p.slice(5, 7); }

  FIS.periods = { PERIOD_RE, periodIndex, periodFromIndex, periodRange, addMonths, yearOf, monthOf };
})(typeof globalThis !== 'undefined' ? globalThis : this);
