/*
 * Financial Intelligence Studio — reusable view components (spec UI-01..UI-05).
 * Pure functions returning HTML strings. Every workbook text passes through esc().
 * Charts are inline SVG with a keyboard-reachable data table (no hover required).
 */
(function (root) {
  'use strict';
  const FIS = (root.FIS = root.FIS || {});
  const F = FIS.fmt;
  const esc = F.esc;

  const COLORS = { blue: '#286c95', teal: '#258b86', gold: '#b88442', slate: '#6d8193', red: '#a64141', light: '#8cb5cc' };
  const SERIES = [COLORS.blue, COLORS.teal, COLORS.gold, COLORS.slate];

  function title(periodLabel, h, desc, tag) {
    return `<div class="intro"><div><div class="eyebrow">${esc(periodLabel)}</div><h1 tabindex="-1" id="view-title">${esc(h)}</h1><p class="desc">${desc}</p></div>${tag ? `<div class="tag">${tag}</div>` : ''}</div>`;
  }
  function notice(html, kind) { return `<div class="notice ${kind || ''}" role="note">${html}</div>`; }
  function head(t, sub, extra) { return `<div class="cardhead"><div><h2>${esc(t)}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${extra || ''}</div>`; }
  function card(inner, cls) { return `<section class="card ${cls || ''}">${inner}</section>`; }
  function source(t) { return `<div class="source">Fuente: ${t}</div>`; }

  /** Lineage disclosure button; payload is read by the app's single click handler. */
  function src(measure, opts) {
    const payload = esc(JSON.stringify(Object.assign({ m: measure }, opts || {})));
    const label = (opts && opts.label) ? opts.label : measure;
    return `<button type="button" class="srcbtn" data-lineage="${payload}" aria-label="Ver origen y fórmula: ${esc(label)}" title="Origen y fórmula">ⓘ</button>`;
  }

  function delta(cur, prev, label, opts) {
    if (prev == null || label == null) return '<span class="muted">Sin periodo comparable (N/A)</span>';
    const v = FIS.analysis.variation(cur, prev);
    const arrow = v.abs > 0 ? '▲' : v.abs < 0 ? '▼' : '■';
    const rel = v.rel == null ? 'N/A' : F.signedPct(v.rel);
    return `<span class="delta"><span aria-hidden="true">${arrow}</span> ${rel}${opts && opts.money ? ` (${F.signedMoney(v.abs)})` : ''} vs. ${esc(label)}</span>`;
  }

  function kpi(label, valueHtml, sub, srcBtn) {
    return `<div class="card kpi"><div class="kpi-label">${esc(label)}${srcBtn || ''}</div><div class="kpi-value">${valueHtml}</div><div class="kpi-sub">${sub || ''}</div></div>`;
  }

  function table(headers, rows, opts) {
    opts = opts || {};
    const th = headers.map((h, i) => `<th scope="col"${i === 0 ? ' class="left"' : ''}>${h}</th>`).join('');
    return `<div class="tablewrap" ${opts.label ? `role="region" aria-label="${esc(opts.label)}" tabindex="0"` : ''}><table${opts.cls ? ` class="${opts.cls}"` : ''}>${opts.caption ? `<caption class="sr-only">${esc(opts.caption)}</caption>` : ''}<thead><tr>${th}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  }
  function row(cells, cls) { return `<tr class="${cls || ''}">${cells.map((c, i) => i === 0 ? `<th scope="row">${c}</th>` : `<td>${c}</td>`).join('')}</tr>`; }
  function group(t, n) { return `<tr class="group"><th scope="rowgroup" colspan="${n}">${esc(t)}</th></tr>`; }

  function bar(name, value, max, color, label) {
    const w = max > 0 && value > 0 ? Math.min(100, (value / max) * 100) : 0;
    return `<div class="barrow"><div class="barlabel"><span>${name}</span><strong>${label}</strong></div><div class="track" aria-hidden="true"><div class="fill" style="width:${w.toFixed(2)}%;background:${color}"></div></div></div>`;
  }

  function statusBadge(status) {
    const map = { PASS: ['ok', 'PASS'], FAIL: ['fail', 'FAIL'], WARN: ['warn', 'ADVERTENCIA'], NOT_EXECUTED: ['muted', 'NO EJECUTADO'] };
    const [cls, txt] = map[status] || ['muted', status];
    return `<span class="badge ${cls}">${txt}</span>`;
  }

  // ---------------------------------------------------------------- charts --
  function niceStep(range) {
    if (!(range > 0)) return 1;
    const raw = range / 4, mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const n = raw / mag;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
  }

  /**
   * Grouped or stacked bar chart.
   * cfg: {labels, series:[{name, color, values}], highlight, stacked, fmt:(v)=>text, axisFmt, aria, tableHead}
   */
  function barChart(cfg) {
    const W = 720, H = 236, L = 58, R = 10, T = 14, B = 30, ww = W - L - R, hh = H - T - B;
    const n = cfg.labels.length;
    let lo = 0, hi = 0;
    for (let i = 0; i < n; i++) {
      if (cfg.stacked) {
        let pos = 0, neg = 0; for (const s of cfg.series) { const v = s.values[i] || 0; if (v >= 0) pos += v; else neg += v; }
        hi = Math.max(hi, pos); lo = Math.min(lo, neg);
      } else for (const s of cfg.series) { const v = s.values[i]; if (v != null) { hi = Math.max(hi, v); lo = Math.min(lo, v); } }
    }
    const step = niceStep(hi - lo || 1);
    hi = Math.ceil(hi / step) * step; lo = Math.floor(lo / step) * step;
    if (hi === lo) hi = lo + step;
    const y = (v) => T + hh * (hi - v) / (hi - lo);
    const axisFmt = cfg.axisFmt || F.axis;
    let out = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(cfg.aria)}" focusable="false">`;
    const bw = ww / n;
    if (cfg.highlight != null && cfg.highlight >= 0) out += `<rect x="${L + bw * cfg.highlight}" y="${T}" width="${bw}" height="${hh}" fill="#fff4dc" stroke="#e5b65e" stroke-dasharray="3 3"/>`;
    for (let v = lo; v <= hi + step / 2; v += step) {
      const yy = y(v);
      out += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="${Math.abs(v) < step / 1e6 ? '#9fb2c1' : '#e4ebf0'}"/><text x="${L - 7}" y="${yy + 3}" text-anchor="end">${esc(axisFmt(v))}</text>`;
    }
    cfg.labels.forEach((lab, i) => {
      const cx = L + bw * (i + 0.5);
      out += `<text x="${cx}" y="${H - 9}" text-anchor="middle"${cfg.highlight === i ? ' font-weight="700" fill="#172b40"' : ''}>${esc(lab)}</text>`;
      if (cfg.stacked) {
        let pos = 0, neg = 0; const width = Math.min(30, bw * 0.6);
        cfg.series.forEach((s) => {
          const v = s.values[i] || 0; const base = v >= 0 ? pos : neg; const top = base + v;
          const y1 = y(Math.max(base, top)), y2 = y(Math.min(base, top));
          out += `<rect x="${cx - width / 2}" y="${y1}" width="${width}" height="${Math.max(0, y2 - y1)}" fill="${s.color}"><title>${esc(lab)} · ${esc(s.name)}: ${esc(cfg.fmt(v))}</title></rect>`;
          if (v >= 0) pos = top; else neg = top;
        });
      } else {
        const k = cfg.series.length, width = Math.min(22, bw / (k + 1.2));
        cfg.series.forEach((s, j) => {
          const v = s.values[i]; if (v == null) return;
          const xx = cx + (j - (k - 1) / 2) * width * 1.15 - width / 2;
          const y1 = y(Math.max(0, v)), y2 = y(Math.min(0, v));
          out += `<rect x="${xx}" y="${y1}" width="${width}" height="${Math.max(0.5, y2 - y1)}" rx="2" fill="${s.color}"${v < 0 ? ' stroke="#7a2d2d" stroke-dasharray="2 1"' : ''}><title>${esc(lab)} · ${esc(s.name)}: ${esc(cfg.fmt(v))}</title></rect>`;
        });
      }
    });
    out += '</svg>';
    return out + legend(cfg.series) + dataTable(cfg);
  }

  /** Line chart for rates (values are decimal fractions). */
  function lineChart(cfg) {
    const W = 720, H = 236, L = 50, R = 14, T = 14, B = 30, ww = W - L - R, hh = H - T - B;
    const all = cfg.series.flatMap((s) => s.values).filter((v) => v != null);
    let lo = Math.min(...all), hi = Math.max(...all);
    const pad = (hi - lo) * 0.25 || 0.01; lo = Math.max(0, lo - pad); hi = hi + pad;
    const step = niceStep(hi - lo); lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
    const n = cfg.labels.length, bw = ww / n;
    const x = (i) => L + bw * (i + 0.5), y = (v) => T + hh * (hi - v) / (hi - lo);
    let out = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(cfg.aria)}" focusable="false">`;
    if (cfg.highlight != null && cfg.highlight >= 0) out += `<rect x="${L + bw * cfg.highlight}" y="${T}" width="${bw}" height="${hh}" fill="#fff4dc" stroke="#e5b65e" stroke-dasharray="3 3"/>`;
    for (let v = lo; v <= hi + step / 2; v += step) out += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#e4ebf0"/><text x="${L - 7}" y="${y(v) + 3}" text-anchor="end">${esc(F.pctPlain(v).replace(' %', '%'))}</text>`;
    cfg.labels.forEach((lab, i) => { out += `<text x="${x(i)}" y="${H - 9}" text-anchor="middle"${cfg.highlight === i ? ' font-weight="700" fill="#172b40"' : ''}>${esc(lab)}</text>`; });
    cfg.series.forEach((s, j) => {
      out += `<polyline points="${s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')}" fill="none" stroke="${s.color}" stroke-width="2.5"${j ? ' stroke-dasharray="6 4"' : ''}/>`;
      s.values.forEach((v, i) => { out += `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${s.color}"><title>${esc(cfg.labels[i])} · ${esc(s.name)}: ${esc(F.pctPlain(v))}</title></circle>`; });
    });
    out += '</svg>';
    return out + legend(cfg.series, true) + dataTable(Object.assign({ fmt: F.pctPlain }, cfg));
  }

  function legend(series, dashed) {
    return `<div class="legend" aria-hidden="true">${series.map((s, j) => `<span><i class="dot${dashed && j ? ' dash' : ''}" style="background:${s.color}"></i>${esc(s.name)}</span>`).join('')}</div>`;
  }
  function dataTable(cfg) {
    const rows = cfg.labels.map((lab, i) => `<tr><th scope="row">${esc(lab)}</th>${cfg.series.map((s) => `<td>${esc(cfg.fmt(s.values[i]))}</td>`).join('')}</tr>`).join('');
    return `<details class="chartdata"><summary>Ver datos de la gráfica</summary><div class="tablewrap"><table><thead><tr><th scope="col" class="left">${esc(cfg.tableHead || 'Periodo')}</th>${cfg.series.map((s) => `<th scope="col">${esc(s.name)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div></details>`;
  }

  FIS.ui = { COLORS, SERIES, title, notice, head, card, source, src, delta, kpi, table, row, group, bar, statusBadge, barChart, lineChart, esc };
})(typeof globalThis !== 'undefined' ? globalThis : this);
