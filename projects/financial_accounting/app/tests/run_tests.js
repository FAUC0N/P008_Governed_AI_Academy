#!/usr/bin/env node
/*
 * Financial Intelligence Studio — automated checks (Node 18+, no dependencies).
 *
 *   node app/tests/run_tests.js [path/to/Financial_Business_Case.xlsx]
 *
 * Loads the same classic scripts the browser loads, runs the real import pipeline against the case workbook and
 * against negative variants built in memory from it (the original file is never written), and renders every view for
 * every period. No expected financial figure is hard-coded: positive checks are structural or recompute a result
 * independently from workbook inputs; negative checks assert that a specific contract rejects the input.
 * Exit code 0 = all PASS, 1 = at least one FAIL.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const APP = path.resolve(__dirname, '..');
const EXERCISE = path.resolve(APP, '..');
const XLSX = path.resolve(process.argv[2] || path.join(EXERCISE, 'data', 'Financial_Business_Case.xlsx'));
const SCRIPTS = [
  'js/lib/decimal.js', 'js/lib/periods.js', 'js/import/xlsx_reader.js', 'js/import/schema.js', 'js/import/validator.js',
  'js/domain/engine.js', 'js/domain/analysis.js', 'js/app/pipeline.js', 'js/app/state.js', 'js/ui/format.js',
  'js/ui/components.js', 'js/ui/views_business.js', 'js/ui/views_statements.js', 'js/ui/views_analysis.js',
];
for (const s of SCRIPTS) vm.runInThisContext(fs.readFileSync(path.join(APP, s), 'utf8'), { filename: s });
const FIS = globalThis.FIS;

// ------------------------------------------------------------------ harness --
const results = [];
async function test(id, title, fn) {
  try {
    const detail = await fn();
    results.push({ id, title, status: 'PASS', detail: detail || '' });
  } catch (e) {
    results.push({ id, title, status: 'FAIL', detail: e && e.message ? e.message : String(e) });
    if (process.env.DEBUG) console.error(e);
  }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }
const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');

const { Book } = require('./xlsx_variants.js');

// ----------------------------------------------------------------- helpers --
const process_ = (bytes, name) => FIS.pipeline.processWorkbook(bytes, { fileName: name || 'Financial_Business_Case.xlsx', fileSize: bytes.length });
function failedChecks(res) { return res.checks.filter((c) => c.status === 'FAIL').map((c) => c.id); }
async function expectReject(mutate, checkId, name) {
  const b = new Book(ORIGINAL);
  mutate(b);
  const res = await process_(b.bytes(), name);
  assert(!res.ok, 'the variant was accepted');
  const failed = failedChecks(res);
  assert(failed.includes(checkId), `expected ${checkId} to FAIL; failed: ${failed.join(', ') || '(none)'}`);
  const iss = res.issues.filter((i) => i.check === checkId && i.severity === 'error');
  assert(iss.length > 0, `no error issue reported under ${checkId}`);
  assert(iss.every((i) => typeof i.message === 'string' && i.message.length > 0), 'issue without message');
  const loc = iss.find((i) => i.sheet || i.row || i.key || i.period);
  return `${checkId} FAIL · ${iss.length} incidencia(s) · ej.: ${(loc || iss[0]).sheet || ''}${(loc || iss[0]).row ? ' fila ' + (loc || iss[0]).row : ''} ${((loc || iss[0]).message || '').slice(0, 90)}`;
}
function scanNumbers(obj, where, seen = new Set()) {
  if (obj === null || typeof obj !== 'object') {
    if (typeof obj === 'number') assert(Number.isFinite(obj), `non-finite number at ${where}`);
    return;
  }
  if (seen.has(obj)) return;
  seen.add(obj);
  for (const [k, v] of Object.entries(obj)) if (typeof v !== 'function') scanNumbers(v, `${where}.${k}`, seen);
}

let ORIGINAL;
(async () => {
  assert(fs.existsSync(XLSX), `workbook not found: ${path.basename(XLSX)}`);
  ORIGINAL = fs.readFileSync(XLSX);
  const hashBefore = sha256(ORIGINAL);
  let base;

  // ----------------------------------------------------------- positive --
  await test('P01', 'schema.js es idéntico a data/business_case_schema.json', () => {
    const json = JSON.parse(fs.readFileSync(path.join(EXERCISE, 'data', 'business_case_schema.json'), 'utf8'));
    assert(JSON.stringify(json) === JSON.stringify(FIS.schema), 'embedded schema differs from the JSON schema');
    return `${json.sheets ? json.sheets.length : Object.keys(json).length} hojas descritas`;
  });

  await test('P02', 'El libro del caso supera el contrato de datos (DC) sin errores', async () => {
    const imp = await FIS.validator.importWorkbook(new Uint8Array(ORIGINAL), { fileName: 'Financial_Business_Case.xlsx' });
    assert(imp.ok, `rejected: ${imp.issues.filter((i) => i.severity === 'error').slice(0, 3).map((i) => i.message).join(' | ')}`);
    const notPass = imp.checks.filter((c) => c.status !== 'PASS');
    assert(notPass.length === 0, `checks not PASS: ${notPass.map((c) => `${c.id}=${c.status}`).join(', ')}`);
    return `${imp.checks.length} controles DC PASS; advertencias: ${imp.issues.filter((i) => i.severity === 'warning').length}`;
  });

  await test('P03', 'Pipeline completo: invariantes I-01..I-19 e I-DIV en PASS', async () => {
    base = await process_(new Uint8Array(ORIGINAL));
    assert(base.ok, base.ok ? '' : `rejected: ${failedChecks(base).join(', ')}`);
    const fc = base.current.report.financialChecks;
    const notPass = fc.filter((c) => c.status !== 'PASS');
    assert(notPass.length === 0, `not PASS: ${notPass.map((c) => c.id).join(', ')}`);
    return `${fc.length} invariantes PASS`;
  });
  if (!base || !base.ok) return finish(hashBefore);
  const { cd, model, A } = base.current;

  await test('P04', 'Determinismo: dos procesamientos producen el mismo modelo', async () => {
    const again = await process_(new Uint8Array(ORIGINAL));
    const strip = (m) => JSON.stringify(m, (k, v) => (typeof v === 'bigint' ? v.toString() : v));
    assert(strip(again.current.model) === strip(model), 'models differ between runs');
    return `${model.months.length} meses idénticos`;
  });

  await test('P05', 'Horizonte: 60 meses consecutivos 2022-01..2026-12 y 5 ejercicios', () => {
    assert(model.months.length === 60, `months=${model.months.length}`);
    assert(model.months[0].period === '2022-01' && model.months[59].period === '2026-12', 'bad endpoints');
    for (let k = 1; k < 60; k++) assert(FIS.periods.periodIndex(model.months[k].period) === FIS.periods.periodIndex(model.months[k - 1].period) + 1, `gap at ${model.months[k].period}`);
    assert(JSON.stringify(Object.keys(model.years).map(Number)) === JSON.stringify([2022, 2023, 2024, 2025, 2026]), 'years');
  });

  await test('P06', 'Recomputación independiente mensual: ecuación contable, encadenamiento de efectivo y ventas', () => {
    let prevCash = model.openingBS.cash;
    for (const m of model.months) {
      const bs = m.bs, cf = m.cf, is = m.is;
      assert(bs.totalAssets === bs.totalLiabilities + bs.totalEquity, `A≠L+E in ${m.period}`);
      assert(cf.openingCash === prevCash, `opening cash chain broken in ${m.period}`);
      assert(cf.openingCash + cf.netChange === cf.closingCash && cf.closingCash === bs.cash, `cash roll-forward in ${m.period}`);
      assert(cf.operating + cf.investing + cf.financing === cf.netChange, `CF subtotals in ${m.period}`);
      const sales = cd.sales.filter((s) => s.period === m.period);
      assert(sales.reduce((a, s) => a + s.net_sales, 0) === is.sales, `sales ≠ Σ Sales rows in ${m.period}`);
      assert(sales.reduce((a, s) => a + s.cost_of_goods_sold, 0) === is.cogs, `COGS ≠ Σ Sales rows in ${m.period}`);
      assert(is.sales - is.cogs === is.gross && is.gross - is.opex - is.depreciation === is.ebit && is.ebit - is.interest === is.pretax && is.pretax - is.tax === is.netIncome, `IS arithmetic in ${m.period}`);
      const opex = cd.expenses.filter((e) => e.period === m.period && cd.expenseAccounts.find((a) => a.account_id === e.account_id).cost_destination === 'OPERATING_EXPENSE');
      assert(opex.reduce((a, e) => a + e.amount, 0) === is.opex, `opex ≠ Σ Expenses (OPERATING_EXPENSE) in ${m.period}`);
      const wc = cd.workingCapital[m.period];
      assert(bs.ar === wc.accounts_receivable_closing && bs.inventory === wc.inventory_closing && bs.ap === wc.accounts_payable_closing, `WC closings not authoritative in ${m.period}`);
      assert(m.recon.cashDifference === 0 && m.recon.receiptsDifference === 0 && m.recon.paymentsDifference === 0, `bank reconciliation in ${m.period}`);
      prevCash = bs.cash;
    }
    return '60 meses: A = P + C, efectivo encadenado, flujo = Δ efectivo, ventas/costo/gastos = Σ filas, conciliación bancaria al centavo';
  });

  await test('P07', 'Agregación anual: flujos = Σ 12 meses, saldos = diciembre', () => {
    const flowKeys = ['units', 'sales', 'cogs', 'gross', 'opex', 'depreciation', 'ebit', 'interest', 'pretax', 'tax', 'netIncome'];
    for (const [y, Y] of Object.entries(model.years)) {
      const ms = model.months.filter((m) => m.year === +y);
      assert(ms.length === 12, `year ${y} months`);
      for (const k of flowKeys) assert(Y.is[k] === ms.reduce((a, m) => a + m.is[k], 0), `${k} ${y}`);
      for (const k of Object.keys(Y.bs)) assert(Y.bs[k] === ms[11].bs[k], `bs.${k} ${y}`);
      assert(Y.cf.openingCash === ms[0].cf.openingCash && Y.cf.closingCash === ms[11].cf.closingCash, `cash endpoints ${y}`);
      assert(Y.cf.netChange === ms.reduce((a, m) => a + m.cf.netChange, 0), `net change ${y}`);
    }
  });

  await test('P08', 'TREMA y WACC recalculados desde Market/TREMA_Assumptions con las fórmulas de knowledge/', () => {
    for (const y of cd.horizon.years) {
      const m = cd.market[y], t = cd.trema[y], r = A.rates(y);
      const trema = (1 + t.real_required_return) * (1 + t.expected_inflation) - 1;
      const ke = m.risk_free_rate + m.equity_beta * m.market_risk_premium;
      const wacc = m.target_equity_weight * ke + m.target_debt_weight * m.pre_tax_cost_of_debt * (1 - m.tax_shield_rate);
      assert(Math.abs(r.trema - trema) < 1e-12 && Math.abs(r.wacc - wacc) < 1e-12 && Math.abs(r.ke - ke) < 1e-12, `rates ${y}`);
      assert(Math.abs(m.target_equity_weight + m.target_debt_weight - 1) < 1e-12, `weights ${y}`);
    }
    return '5 ejercicios';
  });

  await test('P09', 'Reglas de comparación por periodo', () => {
    let c = A.comparison({ year: 2022, month: null });
    assert(c.flows === null && c.stocks === 'opening', '2022 annual must compare stocks with opening only');
    c = A.comparison({ year: 2022, month: 1 });
    assert(c.flows === null && c.stocks === null, 'Jan 2022 has no comparable');
    c = A.comparison({ year: 2023, month: 1 });
    assert(c.flows && c.flows.year === 2022 && c.flows.month === 1, 'Jan 2023 vs Jan 2022');
    c = A.comparison({ year: 2026, month: null });
    assert(c.flows && c.flows.year === 2025 && !c.flows.month, '2026 vs 2025');
  });

  await test('P10', 'Razones: 16 por periodo, valor finito o N/A con motivo, en los 65 periodos', () => {
    const sels = cd.horizon.years.flatMap((y) => [{ year: y, month: null }].concat(Array.from({ length: 12 }, (_, k) => ({ year: y, month: k + 1 }))));
    let na = 0;
    for (const sel of sels) {
      const r = A.ratios(sel);
      const list = r.groups.flatMap((g) => g.items);
      assert(list.length === 16, `${sel.year}-${sel.month}: ${list.length} ratios`);
      for (const x of list) {
        if (x.value === null) { na++; assert(x.naReason || x.interpretation, `${x.id} N/A without reason`); } else assert(Number.isFinite(x.value), `${x.id} not finite`);
        assert(x.formula && x.interpretation, `${x.id} missing formula/interpretation`);
      }
      // independent recomputation of two ratios
      const bs = A.balance(sel), is = A.income(sel);
      assert(Math.abs(r.byId.currentRatio.value - bs.currentAssets / bs.currentLiabilities) < 1e-12, 'current ratio');
      if (is.sales > 0) assert(Math.abs(r.byId.grossMargin.value - is.gross / is.sales) < 1e-12, 'gross margin');
    }
    return `${sels.length} periodos × 16 razones; N/A: ${na}`;
  });

  await test('P11', 'Las nueve vistas se generan para los 65 periodos sin NaN, undefined ni errores', () => {
    const views = ['dashboard', 'sales', 'expenses', 'income', 'balance', 'cash', 'ratios', 'capital', 'case'];
    const cats = ['all'].concat(cd.categories.map((c) => c.category_id));
    let n = 0;
    for (const y of cd.horizon.years) for (const m of [null, ...Array.from({ length: 12 }, (_, k) => k + 1)]) for (const v of views) {
      for (const category of v === 'sales' ? cats : ['all']) {
        const state = { view: v, year: y, month: m, category, caseTab: 'startup' };
        const html = FIS.views[v]({ A, cd, model, report: base.current.report, sel: { year: y, month: m }, state });
        assert(typeof html === 'string' && html.includes('id="view-title"'), `${v} ${y}-${m} has no title`);
        assert(!/NaN|undefined|Infinity|\[object Object\]/.test(html.replace(/data-lineage="[^"]*"/g, '')), `${v} ${y}-${m} ${category}: invalid token in output`);
        n++;
      }
    }
    for (const tab of ['startup', 'opening', 'data']) {
      const html = FIS.views.case({ A, cd, model, report: base.current.report, sel: { year: 2026, month: null }, state: { view: 'case', caseTab: tab } });
      assert(!/NaN|undefined/.test(html), `case tab ${tab}`);
    }
    return `${n} combinaciones vista × periodo × categoría`;
  });

  await test('P12', 'Modelo y datos sin números no finitos', () => { scanNumbers(model, 'model'); scanNumbers(cd, 'case'); });

  await test('P13', 'Trazabilidad (ⓘ): linaje con regla, hojas y registros para medidas clave', () => {
    const sel = { year: 2024, month: 7 };
    for (const k of ['sales', 'cogs', 'opex', 'netIncome', 'cash', 'ar', 'debtCurrent', 'operating']) {
      const L = A.lineage(k, sel, {});
      assert(L && L.rule && ((L.sheets && L.sheets.length) || (L.components && L.components.length)), `lineage ${k}`);
    }
    const L = A.lineage('sales', sel, { category: cd.categories[0].category_id });
    assert(L.records.every((r) => r.sheet === 'Sales'), 'filtered sales lineage');
  });

  await test('P14', 'Razones: denominadores cero o no positivos producen N/A con motivo (modelo alterado en memoria)', () => {
    // Edge cases the case data does not contain: a copy of the model with zeroed denominators in 2022-01.
    const m2 = JSON.parse(JSON.stringify(model, (k, v) => (typeof v === 'bigint' ? Number(v) : v)));
    const mm = m2.months[0];
    Object.assign(mm.is, { sales: 0, cogs: 0, gross: 0, interest: 0 });
    Object.assign(mm.bs, { currentLiabilities: 0, totalEquity: -100 });
    Object.assign(m2.openingBS, { totalEquity: -100 });
    const r = FIS.analysis.createAnalysis(cd, m2).ratios({ year: 2022, month: 1 }).byId;
    const expectNA = ['currentRatio', 'quickRatio', 'grossMargin', 'operatingMargin', 'netMargin', 'interestCoverage', 'inventoryDays', 'payableDays', 'receivableDays', 'cashConversionCycle', 'liabilitiesToEquity', 'roe'];
    const wrong = expectNA.filter((k) => !(r[k].value === null && r[k].na && (r[k].naReason || '').length > 0));
    assert(wrong.length === 0, `expected N/A with reason: ${wrong.join(', ')}`);
    return `${expectNA.length} razones en N/A con motivo`;
  });

  // ----------------------------------------------------------- negative --
  await test('N01', 'Archivo que no es ZIP/XLSX se rechaza', async () => {
    const res = await process_(new Uint8Array(Buffer.from('esto no es un libro de Excel')), 'falso.xlsx');
    assert(!res.ok && failedChecks(res).includes('DC-FILE'), 'not rejected as DC-FILE');
    return res.issues[0].key;
  });
  await test('N02', 'ZIP truncado se rechaza', async () => {
    const res = await process_(new Uint8Array(ORIGINAL.subarray(0, Math.floor(ORIGINAL.length / 2))), 'truncado.xlsx');
    assert(!res.ok && failedChecks(res).includes('DC-FILE'), 'not rejected');
    return res.issues[0].key;
  });
  await test('N03', 'Extensión distinta de .xlsx se rechaza', async () => {
    const res = await process_(new Uint8Array(ORIGINAL), 'Financial_Business_Case.csv');
    assert(!res.ok && res.issues[0].key === 'FILE-TYPE', 'not rejected');
  });
  await test('N04', 'Celda con fórmula se rechaza', () => expectReject((b) => b.formula('Tax', b.rows('Tax')[0].cells.B, 2, '0.15*2', 0.3), 'DC-PACKAGE'));
  await test('N05', 'Hoja obligatoria ausente (Sales)', () => expectReject((b) => b.dropSheet('Sales'), 'DC-SHEETS'));
  await test('N06', 'Columna obligatoria ausente (Products.category_id renombrada)', () => expectReject((b) => b.set('Products', 'category_id', 1, 'category'), 'DC-HEADERS'));
  await test('N07', 'Llave primaria duplicada (Products.product_id)', () => expectReject((b) => b.set('Products', 'product_id', 3, b.get('Products', 'product_id', 2)), 'DC-KEYS'));
  await test('N08', 'Llave foránea inexistente (Products.category_id)', () => expectReject((b) => b.set('Products', 'category_id', 2, 'CAT-NOEXISTE'), 'DC-REFS'));
  await test('N09', 'Periodo inválido (Sales.period = 2024-13)', () => expectReject((b) => b.set('Sales', 'period', 2, '2024-13'), 'DC-TYPES'));
  await test('N10', 'Importe con tres decimales (Expenses.amount)', () => expectReject((b) => b.set('Expenses', 'amount', 2, Number(b.get('Expenses', 'amount', 2)) + 0.001), 'DC-TYPES'));
  await test('N11', 'Valor obligatorio vacío (Products.product_name)', () => expectReject((b) => b.clear('Products', 'product_name', 2), 'DC-REQUIRED'));
  await test('N12', 'Mes faltante en Working_Capital', () => expectReject((b) => b.deleteRow('Working_Capital', b.rowWhere('Working_Capital', 'period', '2023-06')), 'DC-COMPLETE'));
  await test('N13', 'Pesos del WACC que no suman 100 %', () => expectReject((b) => b.set('Market_Assumptions', 'target_debt_weight', 2, 0.5), 'DC-RULES'));
  await test('N14', 'Horizonte distinto de 2022-01..2026-12 (Company.reporting_end_period)', () => expectReject((b) => {
    const rows = b.rows('Company');
    const r = rows.find((x) => Object.values(x.cells).includes('reporting_end_period'));
    const valueCol = Object.keys(rows[0].cells).find((k) => /value/i.test(rows[0].cells[k]));
    b.setCell('Company', `${valueCol}${r.r}`, '<is><t>2026-11</t></is>', ' t="inlineStr"');
  }, 'DC-HORIZON'));
  await test('N15', 'Venta neta ≠ unidades × precio (Sales.net_sales)', () => expectReject((b) => b.set('Sales', 'net_sales', 2, Number(b.get('Sales', 'net_sales', 2)) + 1), 'DC-ARITH'));
  await test('N16', 'Apertura que no cuadra (Opening_Balance OB-CASH + 1,000)', () => expectReject((b) => {
    const r = b.rowWhere('Opening_Balance', 'line_id', 'OB-CASH');
    b.set('Opening_Balance', 'amount', r, Number(b.get('Opening_Balance', 'amount', r)) + 1000);
  }, 'I-01'));
  await test('N17', 'Control bancario alterado de forma internamente consistente: lo detecta la conciliación I-13', () => expectReject((b) => {
    const r = b.rowWhere('Bank_Control', 'period', '2024-07');
    b.set('Bank_Control', 'total_receipts', r, Number(b.get('Bank_Control', 'total_receipts', r)) + 100);
    b.set('Bank_Control', 'total_payments', r, Number(b.get('Bank_Control', 'total_payments', r)) + 100);
  }, 'I-13'));
  await test('N18', 'El libro original queda intacto tras todas las pruebas (solo lectura)', () => {
    const after = sha256(fs.readFileSync(XLSX));
    assert(after === hashBefore, 'the workbook on disk changed');
    return `SHA-256 ${after.slice(0, 16)}… sin cambios`;
  });

  finish(hashBefore);
})().catch((e) => { console.error(e); process.exit(2); });

function finish() {
  const w = Math.max(...results.map((r) => r.title.length));
  for (const r of results) console.log(`${r.status.padEnd(4)}  ${r.id}  ${r.title.padEnd(w)}  ${r.detail}`);
  const failed = results.filter((r) => r.status !== 'PASS').length;
  console.log(`\n${results.length - failed}/${results.length} PASS${failed ? ` · ${failed} FAIL` : ''}`);
  process.exitCode = failed ? 1 : 0;
}
