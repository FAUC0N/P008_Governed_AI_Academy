/*
 * Financial Intelligence Studio — display formatting (spec UI-03). es-MX locale, MXN.
 * Display only: never changes a calculated value. Amounts arrive as integer cents.
 */
(function (root) {
  'use strict';
  const FIS = (root.FIS = root.FIS || {});
  const nf2 = new Intl.NumberFormat('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const nf1 = new Intl.NumberFormat('es-MX', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const nf0 = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 });
  const MINUS = '−';

  const NA = '<span class="na" title="No aplica o no disponible">N/A</span>';
  const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

  /** Full monetary amount from cents: $1,234.56 / −$1,234.56 */
  function money(c) { if (!isNum(c)) return NA; return (c < 0 ? MINUS + '$' : '$') + nf2.format(Math.abs(c) / 100); }
  /** Compact KPI amount; the exact amount goes in the title/aria. */
  function compact(c) {
    if (!isNum(c)) return NA;
    const v = Math.abs(c) / 100, s = c < 0 ? MINUS : '';
    const txt = v >= 1e6 ? `${s}$${nf2.format(v / 1e6)} M` : v >= 1e3 ? `${s}$${nf1.format(v / 1e3)} mil` : `${s}$${nf2.format(v)}`;
    return `<span title="${money(c).replace(/<[^>]+>/g, '')}">${txt}</span>`;
  }
  function moneyPlain(c) { return isNum(c) ? (c < 0 ? MINUS + '$' : '$') + nf2.format(Math.abs(c) / 100) : 'N/A'; }
  function pct(v) { return isNum(v) ? (v < 0 ? MINUS : '') + nf2.format(Math.abs(v) * 100) + ' %' : NA; }
  function pctPlain(v) { return isNum(v) ? (v < 0 ? MINUS : '') + nf2.format(Math.abs(v) * 100) + ' %' : 'N/A'; }
  function times(v) { return isNum(v) ? (v < 0 ? MINUS : '') + nf2.format(Math.abs(v)) + ' ×' : NA; }
  function days(v) { return isNum(v) ? (v < 0 ? MINUS : '') + nf2.format(Math.abs(v)) + ' días' : NA; }
  function int(v) { return isNum(v) ? (v < 0 ? MINUS : '') + nf0.format(Math.abs(v)) : NA; }
  function num(v, d) { return isNum(v) ? (v < 0 ? MINUS : '') + Math.abs(v).toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d }) : NA; }
  function byUnit(v, unit) { return unit === '%' ? pct(v) : unit === 'días' ? days(v) : times(v); }
  /** Signed variation, e.g. +4.85 % — never colored alone (UI-03). */
  function signedPct(v) { return isNum(v) ? (v > 0 ? '+' : v < 0 ? MINUS : '') + nf2.format(Math.abs(v) * 100) + ' %' : NA; }
  function signedMoney(c) { return isNum(c) ? (c > 0 ? '+' : c < 0 ? MINUS : '') + '$' + nf2.format(Math.abs(c) / 100) : NA; }
  function axis(c) { const v = c / 100, a = Math.abs(v), s = v < 0 ? MINUS : ''; return a >= 1e6 ? `${s}${nf1.format(a / 1e6)} M` : a >= 1e3 ? `${s}${nf0.format(a / 1e3)} mil` : `${s}${nf0.format(a)}`; }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  FIS.fmt = { money, compact, moneyPlain, pct, pctPlain, times, days, int, num, byUnit, signedPct, signedMoney, axis, esc, NA, MINUS };
})(typeof globalThis !== 'undefined' ? globalThis : this);
