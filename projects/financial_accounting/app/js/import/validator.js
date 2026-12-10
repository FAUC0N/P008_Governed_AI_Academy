/*
 * Financial Intelligence Studio — input validation and normalization (spec DC-01..DC-04).
 *
 * Turns the raw workbook returned by FIS.xlsx.readWorkbook into a validated,
 * normalized, read-only case keyed by stable identifiers and YYYY-MM periods.
 * Owns: schema conformance, types, keys, references, completeness and record-level
 * arithmetic. Does NOT own financial interpretation: statement derivation and the
 * financial invariants I-01..I-19 live in the calculation engine.
 * Amounts become integer cents; rates keep a float value and an exact rational.
 */
(function (root) {
  'use strict';
  const FIS = (root.FIS = root.FIS || {});
  const D = FIS.decimal;

  const { PERIOD_RE, periodIndex, periodRange } = FIS.periods;
  const HORIZON = { start: '2022-01', end: '2026-12' }; // schema conventions.period
  const MAX_ISSUES_PER_CHECK = 40;

  /** Excel serial date (1900 system) -> 'YYYY-MM'. */
  function serialToPeriod(serial, date1904) {
    const base = date1904 ? Date.UTC(1904, 0, 1) : Date.UTC(1899, 11, 30);
    const d = new Date(base + Math.floor(serial) * 86400000);
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  }

  // ------------------------------------------------------------ issues ---
  function makeCollector() {
    const checks = new Map();
    const issues = [];
    return {
      checks,
      issues,
      define(id, title, stage) { if (!checks.has(id)) checks.set(id, { id, title, stage, status: 'PASS', errors: 0, warnings: 0 }); return id; },
      add(id, severity, info) {
        const c = checks.get(id);
        if (severity === 'error') { c.errors++; c.status = 'FAIL'; } else { c.warnings++; if (c.status === 'PASS') c.status = 'WARN'; }
        if ((severity === 'error' ? c.errors : c.warnings) <= MAX_ISSUES_PER_CHECK) issues.push(Object.assign({ check: id, stage: c.stage, severity }, info));
      },
      skip(id, reason) { const c = checks.get(id); c.status = 'NOT_EXECUTED'; c.reason = reason; },
    };
  }

  // ------------------------------------------------------- cell parsing --
  function parseCell(cell, col, ctx) {
    // returns {ok, value, empty, message}
    if (!cell || (cell.type === 'string' && cell.raw.trim() === '')) return { ok: true, empty: true, value: null };
    if (cell.type === 'error') return { ok: false, message: `celda con error de Excel (${cell.raw})` };
    const t = col.type;
    if (t === 'text' || t === 'enum') {
      if (cell.type === 'boolean') return { ok: true, value: cell.raw === '1' ? 'TRUE' : 'FALSE' };
      const v = cell.type === 'number' ? cell.raw : cell.raw.trim();
      if (t === 'enum' && !col.values.includes(v)) return { ok: false, message: `valor no permitido "${v}"; se esperaba uno de ${col.values.join(', ')}` };
      return { ok: true, value: v };
    }
    if (t === 'period') {
      if (cell.type === 'string') {
        const v = cell.raw.trim();
        return PERIOD_RE.test(v) ? { ok: true, value: v } : { ok: false, message: `periodo inválido "${v}"; formato AAAA-MM` };
      }
      if (cell.type === 'date') { const m = /^(\d{4})-(\d{2})/.exec(cell.raw); return m ? { ok: true, value: `${m[1]}-${m[2]}`, normalized: true } : { ok: false, message: 'fecha inválida' }; }
      if (cell.type === 'number') {
        const n = Number(cell.raw);
        if (Number.isFinite(n) && n > 20000 && n < 80000) return { ok: true, value: serialToPeriod(n, ctx.date1904), normalized: true };
      }
      return { ok: false, message: `periodo inválido "${cell.raw}"; formato AAAA-MM` };
    }
    if (cell.type !== 'number') return { ok: false, message: `se esperaba un número y se encontró texto "${String(cell.raw).slice(0, 40)}"` };
    const q = D.parseRational(cell.raw);
    if (!q) return { ok: false, message: `número inválido "${cell.raw}"` };
    if (t === 'amount' || t === 'amount_signed') {
      const cents = D.rationalToCents(q);
      if (cents === null) return { ok: false, message: `monto con más de dos decimales o fuera de rango (${cell.raw})` };
      if (t === 'amount' && cents < 0) return { ok: false, message: `monto negativo (${cell.raw}); los montos de entrada son positivos` };
      return { ok: true, value: cents };
    }
    if (t === 'integer' || t === 'fiscal_year') {
      if (q.d !== 1n) return { ok: false, message: `se esperaba un entero (${cell.raw})` };
      const n = Number(q.n);
      if (!Number.isSafeInteger(n) || n < 0) return { ok: false, message: `entero inválido (${cell.raw})` };
      if (t === 'fiscal_year' && (n < 1900 || n > 2100)) return { ok: false, message: `ejercicio inválido (${cell.raw})` };
      return { ok: true, value: n };
    }
    if (t === 'rate' || t === 'decimal') {
      // remove binary-float noise: keep at most 12 decimals
      let r = q;
      if (r.d > 10n ** 12n) { const s = 10n ** 12n; r = { n: D.roundHalfUp(q.n * s, q.d), d: s }; }
      const value = D.rationalToNumber(r);
      if (!Number.isFinite(value)) return { ok: false, message: `valor no finito (${cell.raw})` };
      if (t === 'rate' && (value < -1 || value > 1)) return { ok: false, message: `tasa fuera de rango (${cell.raw}); las tasas son fracciones decimales` };
      if (t === 'decimal' && Math.abs(value) > 100) return { ok: false, message: `valor fuera de rango (${cell.raw})` };
      return { ok: true, value, exact: r };
    }
    return { ok: false, message: `tipo de columna desconocido ${t}` };
  }

  // ---------------------------------------------------------- sheets -----
  function readSheet(sheetDef, raw, C, ctx) {
    const sheet = raw.sheets.find((s) => s.name === sheetDef.name);
    if (!sheet) return null;
    const headerRow = sheet.rows.find((r) => r.cells.some((c) => c && String(c.raw).trim() !== ''));
    const colMap = {};
    if (!headerRow || headerRow.rowNumber !== 1) {
      C.add('DC-HEADERS', 'error', { sheet: sheetDef.name, message: 'La fila 1 debe contener los encabezados de columna.' });
      return { rows: [], headerOk: false };
    }
    const seen = new Map();
    headerRow.cells.forEach((c, i) => {
      if (!c) return;
      const name = String(c.raw).trim();
      if (!name) return;
      if (seen.has(name)) C.add('DC-HEADERS', 'error', { sheet: sheetDef.name, field: name, message: `Encabezado duplicado "${name}".` });
      seen.set(name, i);
    });
    let headerOk = true;
    for (const col of sheetDef.columns) {
      if (!seen.has(col.name)) { headerOk = false; C.add('DC-HEADERS', 'error', { sheet: sheetDef.name, field: col.name, message: `Falta la columna obligatoria "${col.name}".` }); }
      else colMap[col.name] = seen.get(col.name);
    }
    for (const name of seen.keys()) {
      if (!sheetDef.columns.some((c) => c.name === name)) C.add('DC-HEADERS', 'warning', { sheet: sheetDef.name, field: name, message: `Columna no prevista en el esquema "${name}"; se ignora.` });
    }
    if (!headerOk) return { rows: [], headerOk };
    const rows = [];
    for (const r of sheet.rows) {
      if (r.rowNumber <= headerRow.rowNumber) continue;
      const relevant = sheetDef.columns.map((c) => r.cells[colMap[c.name]]);
      if (relevant.every((c) => !c || (c.type === 'string' && c.raw.trim() === ''))) continue; // blank row
      const rec = { _row: r.rowNumber, _sheet: sheetDef.name };
      let rowOk = true;
      for (const col of sheetDef.columns) {
        const res = parseCell(r.cells[colMap[col.name]], col, ctx);
        if (!res.ok) { rowOk = false; C.add('DC-TYPES', 'error', { sheet: sheetDef.name, row: r.rowNumber, field: col.name, message: res.message }); continue; }
        if (res.empty) {
          if (col.required) { rowOk = false; C.add('DC-REQUIRED', 'error', { sheet: sheetDef.name, row: r.rowNumber, field: col.name, message: 'Valor obligatorio vacío.' }); }
          rec[col.name] = null;
          continue;
        }
        if (res.normalized) C.add('DC-TYPES', 'warning', { sheet: sheetDef.name, row: r.rowNumber, field: col.name, message: `Fecha de Excel normalizada al periodo ${res.value}.` });
        rec[col.name] = res.value;
        if (res.exact) rec[col.name + '_q'] = res.exact;
      }
      rec._valid = rowOk;
      rows.push(rec);
    }
    return { rows, headerOk };
  }

  function keyOf(rec, pk) { return pk.map((k) => rec[k]).join(' | '); }

  // ------------------------------------------------------------ main -----
  /**
   * Validate and normalize. Returns {ok, issues, checks, caseData|null}.
   * caseData is frozen; any error leaves caseData null.
   */
  function buildCase(raw, schema, meta) {
    const C = makeCollector();
    const ctx = { date1904: !!raw.findings.date1904 };
    C.define('DC-PACKAGE', 'Paquete seguro: sin fórmulas, macros ni vínculos externos', 'Archivo');
    C.define('DC-SHEETS', 'Hojas requeridas por el esquema', 'Estructura');
    C.define('DC-HEADERS', 'Encabezados exactos del esquema', 'Estructura');
    C.define('DC-TYPES', 'Tipos, formatos y rangos de los valores', 'Registros');
    C.define('DC-REQUIRED', 'Valores obligatorios presentes', 'Registros');
    C.define('DC-KEYS', 'Llaves primarias únicas', 'Llaves y referencias');
    C.define('DC-REFS', 'Llaves foráneas existentes', 'Llaves y referencias');
    C.define('DC-HORIZON', 'Horizonte de reporte 2022-01 a 2026-12', 'Completitud');
    C.define('DC-COMPLETE', 'Registros completos por periodo (sin huecos ni periodos ajenos)', 'Completitud');
    C.define('DC-ARITH', 'Aritmética interna de cada registro', 'Consistencia de registros');
    C.define('DC-RULES', 'Reglas de dominio del esquema y del diccionario', 'Consistencia de registros');

    // package
    const f = raw.findings;
    if (f.formulaCells.length) C.add('DC-PACKAGE', 'error', { message: `El libro contiene ${f.formulaCells.length} celda(s) con fórmula; la aplicación solo acepta valores capturados.`, actual: f.formulaCells.slice(0, 12).join(', ') });
    if (f.macros) C.add('DC-PACKAGE', 'error', { message: 'El libro contiene macros; no se admite.' });
    if (f.externalLinks) C.add('DC-PACKAGE', 'error', { message: 'El libro contiene vínculos externos; no se admite.' });

    // sheets
    const known = new Set(schema.sheets.map((s) => s.name).concat(['README']));
    for (const s of raw.sheets) if (!known.has(s.name)) C.add('DC-SHEETS', 'warning', { sheet: s.name, message: `Hoja no prevista "${s.name}"; se ignora.` });
    const T = {};
    for (const sd of schema.sheets) {
      const res = readSheet(sd, raw, C, ctx);
      if (!res) { C.add('DC-SHEETS', 'error', { sheet: sd.name, message: `Falta la hoja requerida "${sd.name}".` }); T[sd.name] = []; continue; }
      T[sd.name] = res.rows;
    }
    const structuralFail = C.checks.get('DC-SHEETS').status === 'FAIL' || C.checks.get('DC-HEADERS').status === 'FAIL';

    // keys
    const byKey = {};
    for (const sd of schema.sheets) {
      const map = new Map();
      for (const rec of T[sd.name]) {
        if (!rec._valid && sd.primary_key.some((k) => rec[k] == null)) continue;
        const k = keyOf(rec, sd.primary_key);
        if (map.has(k)) C.add('DC-KEYS', 'error', { sheet: sd.name, row: rec._row, key: k, message: `Llave primaria duplicada (${sd.primary_key.join(', ')} = ${k}); también en la fila ${map.get(k)._row}.` });
        else map.set(k, rec);
      }
      byKey[sd.name] = map;
    }
    const recordsFail = ['DC-TYPES', 'DC-REQUIRED', 'DC-KEYS', 'DC-PACKAGE'].some((id) => C.checks.get(id).status === 'FAIL');

    if (structuralFail || recordsFail) {
      for (const id of ['DC-REFS', 'DC-HORIZON', 'DC-COMPLETE', 'DC-ARITH', 'DC-RULES']) C.skip(id, 'No se ejecuta: el libro no superó las comprobaciones de estructura o de registros.');
      return finish(C, null);
    }

    // ------------------------------------------------------ references --
    const ref = (sheet, rec, field, target, extra) => {
      const v = rec[field];
      if (v == null) return null;
      const hit = byKey[target].get(String(v));
      if (!hit) C.add('DC-REFS', 'error', { sheet, row: rec._row, field, key: String(v), message: `${field} = ${v} no existe en ${target}.${extra ? ' ' + extra : ''}` });
      return hit || null;
    };
    T.Products.forEach((r) => ref('Products', r, 'category_id', 'Categories'));
    T.Sales.forEach((r) => ref('Sales', r, 'product_id', 'Products'));
    T.Expenses.forEach((r) => ref('Expenses', r, 'account_id', 'Expense_Accounts'));
    T.Startup_Expenses.forEach((r) => {
      const target = { FIXED_ASSET: 'Fixed_Assets', LOAN_DRAWDOWN: 'Debt', EQUITY_CONTRIBUTION: 'Equity_Events' }[r.classification];
      if (target) {
        if (r.related_id == null) C.add('DC-REFS', 'error', { sheet: 'Startup_Expenses', row: r._row, key: r.startup_item_id, field: 'related_id', message: `El evento ${r.classification} requiere related_id hacia ${target}.` });
        else ref('Startup_Expenses', r, 'related_id', target);
      } else if (r.related_id != null && !byKey.Fixed_Assets.has(r.related_id) && !byKey.Debt.has(r.related_id) && !byKey.Equity_Events.has(r.related_id)) {
        C.add('DC-REFS', 'error', { sheet: 'Startup_Expenses', row: r._row, key: r.startup_item_id, field: 'related_id', message: `related_id ${r.related_id} no existe.` });
      }
    });
    T.Equity_Events.forEach((r) => {
      if (r.event_type === 'DIVIDEND_PAYMENT') {
        if (r.related_event_id == null) C.add('DC-REFS', 'error', { sheet: 'Equity_Events', row: r._row, key: r.event_id, field: 'related_event_id', message: 'Un pago de dividendos debe indicar el decreto que liquida.' });
        else {
          const dec = ref('Equity_Events', r, 'related_event_id', 'Equity_Events');
          if (dec && dec.event_type !== 'DIVIDEND_DECLARED') C.add('DC-REFS', 'error', { sheet: 'Equity_Events', row: r._row, key: r.event_id, message: `related_event_id ${r.related_event_id} no es un DIVIDEND_DECLARED.` });
        }
      }
    });

    // ---------------------------------------------------------- company --
    const company = {};
    T.Company.forEach((r) => { company[r.parameter] = { value: r.value, description: r.description }; });
    for (const p of ['company_name', 'currency', 'reporting_start_period', 'reporting_end_period']) {
      if (!company[p]) C.add('DC-RULES', 'error', { sheet: 'Company', key: p, message: `Falta el parámetro obligatorio "${p}".` });
    }
    if (company.currency && company.currency.value !== 'MXN') C.add('DC-RULES', 'error', { sheet: 'Company', key: 'currency', message: 'La moneda del caso debe ser MXN (moneda única).', expected: 'MXN', actual: company.currency.value });
    if (company.reporting_start_period && company.reporting_start_period.value !== HORIZON.start) C.add('DC-HORIZON', 'error', { sheet: 'Company', key: 'reporting_start_period', message: 'El horizonte educativo inicia en 2022-01.', expected: HORIZON.start, actual: company.reporting_start_period.value });
    if (company.reporting_end_period && company.reporting_end_period.value !== HORIZON.end) C.add('DC-HORIZON', 'error', { sheet: 'Company', key: 'reporting_end_period', message: 'El horizonte educativo termina en 2026-12.', expected: HORIZON.end, actual: company.reporting_end_period.value });
    if (company.day_count_basis && company.day_count_basis.value !== '360') C.add('DC-RULES', 'error', { sheet: 'Company', key: 'day_count_basis', message: 'La convención de días adoptada es 360.', expected: '360', actual: company.day_count_basis.value });

    const periods = periodRange(HORIZON.start, HORIZON.end);
    const pset = new Set(periods);
    const years = [...new Set(periods.map((p) => +p.slice(0, 4)))];
    const firstIdx = periodIndex(HORIZON.start);

    // ------------------------------------------------------- completeness --
    const inHorizon = (sheet, rec, field) => {
      if (!pset.has(rec[field])) { C.add('DC-COMPLETE', 'error', { sheet, row: rec._row, period: rec[field], message: `Periodo ${rec[field]} fuera del horizonte 2022-01 a 2026-12.` }); return false; }
      return true;
    };
    for (const name of ['Working_Capital', 'Bank_Control']) {
      T[name].forEach((r) => inHorizon(name, r, 'period'));
      for (const p of periods) if (!byKey[name].has(p)) C.add('DC-COMPLETE', 'error', { sheet: name, period: p, message: `Falta el registro del periodo ${p}.` });
    }
    for (const name of ['Tax', 'Market_Assumptions', 'TREMA_Assumptions']) {
      T[name].forEach((r) => { if (!years.includes(r.fiscal_year)) C.add('DC-COMPLETE', 'error', { sheet: name, row: r._row, key: String(r.fiscal_year), message: `Ejercicio ${r.fiscal_year} fuera del horizonte.` }); });
      for (const y of years) if (!byKey[name].has(String(y))) C.add('DC-COMPLETE', 'error', { sheet: name, key: String(y), message: `Falta el registro del ejercicio ${y}.` });
    }
    T.Expenses.forEach((r) => inHorizon('Expenses', r, 'period'));
    for (const acc of T.Expense_Accounts) for (const p of periods) {
      if (!byKey.Expenses.has(`${p} | ${acc.account_id}`)) C.add('DC-COMPLETE', 'error', { sheet: 'Expenses', period: p, key: acc.account_id, message: `Falta el gasto de ${acc.account_id} en ${p} (un importe cero debe capturarse como 0).` });
    }
    const productsById = byKey.Products;
    for (const prod of T.Products) {
      if (periodIndex(prod.launch_period) < firstIdx || !pset.has(prod.launch_period)) {
        C.add('DC-RULES', 'error', { sheet: 'Products', row: prod._row, key: prod.product_id, message: `launch_period ${prod.launch_period} fuera del horizonte.` });
        continue;
      }
      for (const p of periodRange(prod.launch_period, HORIZON.end)) {
        if (!byKey.Sales.has(`${p} | ${prod.product_id}`)) C.add('DC-COMPLETE', 'error', { sheet: 'Sales', period: p, key: prod.product_id, message: `Falta la venta de ${prod.product_id} en ${p} (activo desde ${prod.launch_period}).` });
      }
    }
    T.Sales.forEach((r) => {
      if (!inHorizon('Sales', r, 'period')) return;
      const prod = productsById.get(r.product_id);
      if (prod && periodIndex(r.period) < periodIndex(prod.launch_period)) C.add('DC-COMPLETE', 'error', { sheet: 'Sales', row: r._row, key: `${r.period} | ${r.product_id}`, message: `Venta anterior al lanzamiento del producto (${prod.launch_period}).` });
    });

    // ---------------------------------------------------- record arithmetic --
    T.Sales.forEach((r) => {
      const ns = r.units_sold * r.unit_price, cg = r.units_sold * r.unit_cost;
      if (ns !== r.net_sales) C.add('DC-ARITH', 'error', { sheet: 'Sales', row: r._row, key: `${r.period} | ${r.product_id}`, field: 'net_sales', message: 'net_sales ≠ units_sold × unit_price.', expected: ns, actual: r.net_sales, money: true });
      if (cg !== r.cost_of_goods_sold) C.add('DC-ARITH', 'error', { sheet: 'Sales', row: r._row, key: `${r.period} | ${r.product_id}`, field: 'cost_of_goods_sold', message: 'cost_of_goods_sold ≠ units_sold × unit_cost.', expected: cg, actual: r.cost_of_goods_sold, money: true });
    });
    T.Startup_Expenses.forEach((r) => {
      if (r.paid_amount + r.unpaid_amount !== r.amount) C.add('DC-ARITH', 'error', { sheet: 'Startup_Expenses', row: r._row, key: r.startup_item_id, message: 'amount ≠ paid_amount + unpaid_amount.', expected: r.amount, actual: r.paid_amount + r.unpaid_amount, money: true });
      if (periodIndex(r.period) >= firstIdx) C.add('DC-RULES', 'error', { sheet: 'Startup_Expenses', row: r._row, key: r.startup_item_id, message: `Los eventos de arranque deben ser anteriores a 2022-01 (${r.period}).` });
      if ((r.classification === 'EQUITY_CONTRIBUTION' || r.classification === 'LOAN_DRAWDOWN') && r.unpaid_amount !== 0) C.add('DC-RULES', 'error', { sheet: 'Startup_Expenses', row: r._row, key: r.startup_item_id, message: 'Una fuente de financiamiento no puede tener importe pendiente.' });
    });
    let prevClose = null;
    for (const p of periods) {
      const b = byKey.Bank_Control.get(p);
      if (!b) { prevClose = null; continue; }
      const expectedClose = b.opening_bank_balance + b.total_receipts - b.total_payments;
      if (expectedClose !== b.closing_bank_balance) C.add('DC-ARITH', 'error', { sheet: 'Bank_Control', row: b._row, period: p, message: 'closing_bank_balance ≠ opening + receipts − payments.', expected: expectedClose, actual: b.closing_bank_balance, money: true });
      if (prevClose !== null && b.opening_bank_balance !== prevClose) C.add('DC-ARITH', 'error', { sheet: 'Bank_Control', row: b._row, period: p, message: 'El saldo inicial no coincide con el saldo final del mes anterior.', expected: prevClose, actual: b.opening_bank_balance, money: true });
      prevClose = b.closing_bank_balance;
    }

    // ----------------------------------------------------------- domain rules --
    T.Fixed_Assets.forEach((a) => {
      const k = a.asset_id;
      if (a.residual_value > a.cost) C.add('DC-RULES', 'error', { sheet: 'Fixed_Assets', row: a._row, key: k, message: 'El valor residual excede el costo.' });
      if (!(a.useful_life_months > 0)) C.add('DC-RULES', 'error', { sheet: 'Fixed_Assets', row: a._row, key: k, message: 'La vida útil debe ser mayor que cero.' });
      if (periodIndex(a.depreciation_start_period) < periodIndex(a.acquisition_period)) C.add('DC-RULES', 'error', { sheet: 'Fixed_Assets', row: a._row, key: k, message: 'La depreciación no puede iniciar antes de la adquisición.' });
      if (a.origin === 'ACQUISITION' && !pset.has(a.acquisition_period)) C.add('DC-RULES', 'error', { sheet: 'Fixed_Assets', row: a._row, key: k, message: `Una adquisición del horizonte debe ocurrir entre 2022-01 y 2026-12 (${a.acquisition_period}).` });
      if (a.origin === 'OPENING' && periodIndex(a.acquisition_period) >= firstIdx) C.add('DC-RULES', 'error', { sheet: 'Fixed_Assets', row: a._row, key: k, message: 'Un activo de apertura debe adquirirse antes de 2022-01.' });
    });
    T.Debt.forEach((l) => {
      const k = l.loan_id;
      if (!(l.term_months > 0)) C.add('DC-RULES', 'error', { sheet: 'Debt', row: l._row, key: k, message: 'El plazo debe ser mayor que cero.' });
      if (l.annual_interest_rate < 0) C.add('DC-RULES', 'error', { sheet: 'Debt', row: l._row, key: k, message: 'La tasa de interés no puede ser negativa.' });
      if (periodIndex(l.first_payment_period) <= periodIndex(l.drawdown_period)) C.add('DC-RULES', 'error', { sheet: 'Debt', row: l._row, key: k, message: 'El primer pago debe ser posterior a la disposición.' });
      if (periodIndex(l.drawdown_period) > periodIndex(HORIZON.end)) C.add('DC-RULES', 'error', { sheet: 'Debt', row: l._row, key: k, message: 'Disposición posterior al horizonte.' });
      if (periodIndex(l.drawdown_period) >= firstIdx && l.balance_at_opening !== 0) C.add('DC-RULES', 'error', { sheet: 'Debt', row: l._row, key: k, message: 'Un préstamo dispuesto en el horizonte debe tener saldo de apertura 0.' });
    });
    const declared = new Map();
    T.Equity_Events.forEach((e) => {
      const before = periodIndex(e.period) < firstIdx;
      if (before && e.event_type !== 'CAPITAL_CONTRIBUTION') C.add('DC-RULES', 'error', { sheet: 'Equity_Events', row: e._row, key: e.event_id, message: 'Antes de 2022-01 solo se admiten aportaciones de arranque.' });
      if (!before && !pset.has(e.period)) C.add('DC-RULES', 'error', { sheet: 'Equity_Events', row: e._row, key: e.event_id, message: `Periodo ${e.period} fuera del horizonte.` });
      if (e.event_type === 'DIVIDEND_DECLARED') declared.set(e.event_id, { rec: e, paid: 0 });
    });
    T.Equity_Events.forEach((e) => {
      if (e.event_type !== 'DIVIDEND_PAYMENT' || !declared.has(e.related_event_id)) return;
      const d = declared.get(e.related_event_id);
      d.paid += e.amount;
      if (periodIndex(e.period) < periodIndex(d.rec.period)) C.add('DC-RULES', 'error', { sheet: 'Equity_Events', row: e._row, key: e.event_id, message: `El pago ocurre antes del decreto ${d.rec.event_id}.` });
    });
    for (const d of declared.values()) if (d.paid > d.rec.amount) C.add('DC-RULES', 'error', { sheet: 'Equity_Events', key: d.rec.event_id, message: 'Los pagos exceden el dividendo decretado.', expected: d.rec.amount, actual: d.paid, money: true });
    T.Tax.forEach((t) => {
      if (t.income_tax_rate < 0) C.add('DC-RULES', 'error', { sheet: 'Tax', row: t._row, key: String(t.fiscal_year), message: 'La tasa de ISR no puede ser negativa.' });
      if (t.payment_lag_months !== 1) C.add('DC-RULES', 'error', { sheet: 'Tax', row: t._row, key: String(t.fiscal_year), message: 'Rezago de pago no cubierto por la convención educativa de ISR (solo 1 mes).', expected: 1, actual: t.payment_lag_months });
      if (t.fiscal_year !== years[0] && t.tax_loss_carryforward_at_opening != null) C.add('DC-RULES', 'error', { sheet: 'Tax', row: t._row, key: String(t.fiscal_year), message: 'La pérdida fiscal de apertura solo se captura en el primer ejercicio.' });
    });
    T.Market_Assumptions.forEach((m) => {
      const k = String(m.fiscal_year);
      for (const fld of ['target_debt_weight', 'target_equity_weight']) if (m[fld] < 0 || m[fld] > 1) C.add('DC-RULES', 'error', { sheet: 'Market_Assumptions', row: m._row, key: k, field: fld, message: 'El peso objetivo debe estar entre 0 y 100 %.' });
      const sum = m.target_debt_weight_q && m.target_equity_weight_q
        ? (m.target_debt_weight_q.n * m.target_equity_weight_q.d + m.target_equity_weight_q.n * m.target_debt_weight_q.d === m.target_debt_weight_q.d * m.target_equity_weight_q.d)
        : false;
      if (!sum) C.add('DC-RULES', 'error', { sheet: 'Market_Assumptions', row: m._row, key: k, message: 'Pesos del WACC inválidos: deuda + capital debe ser exactamente 100 %.', expected: '100 %', actual: `${((m.target_debt_weight + m.target_equity_weight) * 100).toFixed(6)} %` });
    });

    if (['DC-REFS', 'DC-HORIZON', 'DC-COMPLETE', 'DC-ARITH', 'DC-RULES'].some((id) => C.checks.get(id).status === 'FAIL')) return finish(C, null);

    // ------------------------------------------------------- normalized case --
    const mapBy = (rows, k) => Object.fromEntries(rows.map((r) => [String(r[k]), r]));
    const caseData = deepFreeze({
      meta: Object.assign({
        schemaVersion: schema.schema_version,
        datasetVersion: company.dataset_version ? company.dataset_version.value : null,
        companyName: company.company_name.value,
        sheetCounts: Object.fromEntries(schema.sheets.map((s) => [s.name, T[s.name].length])),
      }, meta || {}),
      horizon: { start: HORIZON.start, end: HORIZON.end, periods, years },
      company,
      startup: T.Startup_Expenses,
      opening: { lines: T.Opening_Balance, byId: mapBy(T.Opening_Balance, 'line_id') },
      categories: T.Categories,
      products: T.Products,
      sales: T.Sales,
      expenseAccounts: T.Expense_Accounts,
      expenses: T.Expenses,
      fixedAssets: T.Fixed_Assets,
      debt: T.Debt,
      workingCapital: mapBy(T.Working_Capital, 'period'),
      equityEvents: T.Equity_Events,
      tax: mapBy(T.Tax, 'fiscal_year'),
      market: mapBy(T.Market_Assumptions, 'fiscal_year'),
      trema: mapBy(T.TREMA_Assumptions, 'fiscal_year'),
      bank: mapBy(T.Bank_Control, 'period'),
    });
    return finish(C, caseData);
  }

  function finish(C, caseData) {
    const checks = [...C.checks.values()];
    const ok = !checks.some((c) => c.status === 'FAIL') && !!caseData;
    return { ok, issues: C.issues, checks, caseData: ok ? caseData : null };
  }

  function deepFreeze(o) {
    if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); for (const v of Object.values(o)) deepFreeze(v); }
    return o;
  }

  /** Full import pipeline: bytes -> read -> validate. Never throws; returns a uniform result. */
  async function importWorkbook(bytes, meta) {
    try {
      const raw = await FIS.xlsx.readWorkbook(bytes);
      return buildCase(raw, FIS.schema, meta);
    } catch (e) {
      const code = e && e.code ? e.code : 'FILE-READ';
      return {
        ok: false,
        caseData: null,
        checks: [{ id: 'DC-FILE', title: 'Lectura del archivo XLSX', stage: 'Archivo', status: 'FAIL', errors: 1, warnings: 0 }],
        issues: [{ check: 'DC-FILE', stage: 'Archivo', severity: 'error', key: code, message: e && e.message ? e.message : 'No se pudo leer el archivo.' }],
      };
    }
  }

  FIS.validator = { buildCase, importWorkbook, HORIZON };
})(typeof globalThis !== 'undefined' ? globalThis : this);
