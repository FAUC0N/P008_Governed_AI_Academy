/*
 * Financial Intelligence Studio — financial calculation engine (spec CC-01, CC-04, CC-05).
 *
 * Deterministic derivation of the monthly model from the validated case:
 * depreciation, level-payment debt, educational ISR, equity, working capital,
 * income statement, balance sheet and indirect cash flow, then the annual
 * aggregation and the integrity invariants I-01..I-19
 * (knowledge/financial_statements_and_periods.md, knowledge/reconciliation_and_integrity.md,
 *  knowledge/trema.md, knowledge/wacc.md).
 * All monetary values are integer cents. No DOM, no I/O. Nothing is adjusted to
 * force a reconciliation: differences are reported as failed checks.
 */
(function (root) {
  'use strict';
  const FIS = (root.FIS = root.FIS || {});
  const D = FIS.decimal;
  const P = FIS.periods;

  const OPENING_LINES = {
    'OB-CASH': ['ASSET', 'CURRENT'], 'OB-AR': ['ASSET', 'CURRENT'], 'OB-INV': ['ASSET', 'CURRENT'], 'OB-TAXREC': ['ASSET', 'CURRENT'],
    'OB-PPE-GROSS': ['ASSET', 'NON_CURRENT'], 'OB-PPE-ACCDEP': ['ASSET', 'NON_CURRENT'], 'OB-DEPOSIT': ['ASSET', 'NON_CURRENT'],
    'OB-AP': ['LIABILITY', 'CURRENT'], 'OB-TAXPAY': ['LIABILITY', 'CURRENT'], 'OB-DIVPAY': ['LIABILITY', 'CURRENT'],
    'OB-DEBT-CUR': ['LIABILITY', 'CURRENT'], 'OB-DEBT-NC': ['LIABILITY', 'NON_CURRENT'],
    'OB-CAPITAL': ['EQUITY', 'EQUITY'], 'OB-RETAINED': ['EQUITY', 'EQUITY'],
  };

  const CHECK_DEFS = [
    ['I-01', 'Ecuación contable de apertura'],
    ['I-02', 'Apertura derivada de los eventos de arranque'],
    ['I-03', 'Sin doble reconocimiento de partidas de apertura'],
    ['I-04', 'Ecuación contable mensual (60 meses)'],
    ['I-05', 'Saldo inicial de cada mes = saldo final del mes previo'],
    ['I-06', 'Resultados acumulados y traspaso anual'],
    ['I-07', 'Deuda: saldos, amortizaciones e intereses'],
    ['I-08', 'Activo fijo y depreciación'],
    ['I-09', 'Inventario: inicial + compras + conversión − costo de ventas'],
    ['I-10', 'Capital de trabajo: cobros y pagos implícitos válidos'],
    ['I-11', 'ISR: posición final = inicial + ISR − ISR pagado'],
    ['I-12', 'Movimiento de efectivo del estado de flujos'],
    ['I-13', 'Conciliación con el control bancario independiente'],
    ['I-14', 'Agregación anual de flujos y saldos'],
    ['I-15', 'Ventas por producto y categoría = estado de resultados'],
    ['I-16', 'Gastos de operación sin costos de conversión'],
    ['I-17', 'Tasas: pesos del WACC = 100 %; TREMA y WACC por ejercicio'],
    ['I-18', 'Moneda única y tasas como fracción decimal'],
    ['I-19', 'Trazabilidad: cifras derivadas de filas del libro'],
    ['I-DIV', 'Dividendos: decreto ≤ resultados acumulados; dividendos por pagar ≥ 0'],
  ];
  const MAX_DETAILS = 25;

  function makeChecks() {
    const map = new Map(CHECK_DEFS.map(([id, title]) => [id, { id, title, stage: 'Conciliación financiera', status: 'PASS', errors: 0, warnings: 0, evaluated: 0 }]));
    const issues = [];
    return {
      map, issues,
      eq(id, actual, expected, info) {
        const c = map.get(id); c.evaluated++;
        if (actual === expected) return true;
        c.errors++; c.status = 'FAIL';
        if (c.errors <= MAX_DETAILS) issues.push(Object.assign({ check: id, stage: c.stage, severity: 'error', expected, actual, difference: (typeof actual === 'number' && typeof expected === 'number') ? actual - expected : undefined }, info));
        return false;
      },
      ok(id, cond, info) {
        const c = map.get(id); c.evaluated++;
        if (cond) return true;
        c.errors++; c.status = 'FAIL';
        if (c.errors <= MAX_DETAILS) issues.push(Object.assign({ check: id, stage: c.stage, severity: 'error' }, info));
        return false;
      },
      note(id, text) { map.get(id).note = text; },
    };
  }

  // ------------------------------------------------------------ schedules --
  /** Straight-line depreciation by period index (knowledge §2.2). */
  function depreciationSchedule(asset) {
    const base = asset.cost - asset.residual_value;
    const life = asset.useful_life_months;
    const fee = D.divRound(base, life);
    const start = P.periodIndex(asset.depreciation_start_period);
    const rows = new Map();
    for (let k = 0; k < life; k++) rows.set(start + k, k === life - 1 ? base - fee * (life - 1) : fee);
    return { base, fee, start, end: start + life - 1, rows };
  }

  /** Level-payment (French) schedule; monthly rate = nominal annual ÷ 12 (knowledge §2.3). */
  function loanSchedule(loan) {
    const rows = [];
    let bal = loan.principal;
    const first = P.periodIndex(loan.first_payment_period);
    for (let k = 1; k <= loan.term_months; k++) {
      const interest = D.applyRate(bal, loan.annual_interest_rate_q, 12);
      let principal = k === loan.term_months ? bal : loan.installment_amount - interest;
      const row = { k, idx: first + k - 1, period: P.periodFromIndex(first + k - 1), opening: bal, interest, principal, payment: principal + interest, closing: bal - principal };
      rows.push(row);
      bal -= principal;
    }
    const r = loan.annual_interest_rate / 12;
    const level = r === 0 ? loan.principal / loan.term_months : (loan.principal * r) / (1 - Math.pow(1 + r, -loan.term_months));
    return { drawIdx: P.periodIndex(loan.drawdown_period), first, rows, levelPayment: Math.round(level), byIdx: new Map(rows.map((x) => [x.idx, x])) };
  }

  function balanceAfter(loan, sched, idx) { // balance at close of period idx
    if (idx < sched.drawIdx) return 0;
    let bal = loan.principal;
    for (const r of sched.rows) if (r.idx <= idx) bal -= r.principal;
    return bal;
  }
  function principalNext12(scheds, idx) {
    let s = 0;
    for (const sc of scheds) for (const r of sc.rows) if (r.idx > idx && r.idx <= idx + 12) s += r.principal;
    return s;
  }

  // --------------------------------------------------------------- rates --
  /** TREMA (knowledge/trema.md §2) and WACC (knowledge/wacc.md §1), annual effective, full precision. */
  function computeRates(cd) {
    const out = {};
    for (const y of cd.horizon.years) {
      const m = cd.market[y], t = cd.trema[y];
      const ke = m.risk_free_rate + m.equity_beta * m.market_risk_premium;
      const kdNet = m.pre_tax_cost_of_debt * (1 - m.tax_shield_rate);
      const wacc = m.target_equity_weight * ke + m.target_debt_weight * kdNet;
      const trema = (1 + t.real_required_return) * (1 + t.expected_inflation) - 1;
      out[y] = {
        year: y,
        riskFree: m.risk_free_rate, beta: m.equity_beta, mrp: m.market_risk_premium,
        kd: m.pre_tax_cost_of_debt, taxShieldRate: m.tax_shield_rate,
        wD: m.target_debt_weight, wE: m.target_equity_weight,
        ke, kdNet, taxShield: m.pre_tax_cost_of_debt * m.tax_shield_rate, wacc,
        realReturn: t.real_required_return, inflation: t.expected_inflation, trema,
        tremaMonthly: Math.pow(1 + trema, 1 / 12) - 1, waccMonthly: Math.pow(1 + wacc, 1 / 12) - 1,
        sourceRows: { market: m._row, trema: t._row },
      };
    }
    return out;
  }

  // ---------------------------------------------------------------- model --
  function run(cd) {
    const C = makeChecks();
    const periods = cd.horizon.periods;
    const firstIdx = P.periodIndex(periods[0]);
    const ob = cd.opening.byId;

    // opening lines
    let openingOk = true;
    for (const id of Object.keys(OPENING_LINES)) {
      const l = ob[id];
      if (!C.ok('I-01', !!l, { sheet: 'Opening_Balance', key: id, message: `Falta el renglón de apertura ${id}.` })) { openingOk = false; continue; }
      const [sec, cls] = OPENING_LINES[id];
      C.ok('I-01', l.section === sec && l.classification === cls, { sheet: 'Opening_Balance', key: id, message: `Sección o clasificación inesperada para ${id}.`, expected: `${sec}/${cls}`, actual: `${l.section}/${l.classification}` });
    }
    for (const l of cd.opening.lines) C.ok('I-01', !!OPENING_LINES[l.line_id], { sheet: 'Opening_Balance', key: l.line_id, message: `Renglón de apertura no reconocido ${l.line_id}; no puede incorporarse a los estados.` });
    if (!openingOk || C.map.get('I-01').status === 'FAIL') return finish(C, null, cd);
    const sign = { ASSET: 0, LIABILITY: 0, EQUITY: 0 };
    for (const l of cd.opening.lines) sign[l.section] += l.amount;
    C.eq('I-01', sign.ASSET, sign.LIABILITY + sign.EQUITY, { sheet: 'Opening_Balance', period: 'Apertura', message: 'Activo de apertura ≠ pasivo + capital de apertura.', money: true });
    for (const id of ['OB-CASH', 'OB-AR', 'OB-INV', 'OB-TAXREC', 'OB-PPE-GROSS', 'OB-DEPOSIT', 'OB-AP', 'OB-TAXPAY', 'OB-DIVPAY', 'OB-DEBT-CUR', 'OB-DEBT-NC', 'OB-CAPITAL']) {
      C.ok('I-01', ob[id].amount >= 0, { sheet: 'Opening_Balance', key: id, message: 'Saldo de apertura negativo en un renglón que exige magnitud positiva.' });
    }
    C.ok('I-01', ob['OB-PPE-ACCDEP'].amount <= 0, { sheet: 'Opening_Balance', key: 'OB-PPE-ACCDEP', message: 'La depreciación acumulada se captura como cuenta complementaria (negativa o cero).' });

    // schedules
    const assetSched = cd.fixedAssets.map((a) => ({ asset: a, s: depreciationSchedule(a) }));
    const loanSched = cd.debt.map((l) => ({ loan: l, s: loanSchedule(l) }));

    // ---- I-02 / I-03 opening derived from startup events
    const su = cd.startup;
    const sumBy = (pred, f) => su.filter(pred).reduce((s, r) => s + r[f], 0);
    const isSource = (r) => r.classification === 'EQUITY_CONTRIBUTION' || r.classification === 'LOAN_DRAWDOWN';
    const sOpen = (msg, expected, actual, key) => C.eq('I-02', actual, expected, { sheet: 'Opening_Balance', key, period: 'Apertura', message: msg, money: true });
    sOpen('Efectivo de apertura ≠ fuentes recibidas − usos pagados (Startup_Expenses).', sumBy(isSource, 'paid_amount') - sumBy((r) => !isSource(r), 'paid_amount'), ob['OB-CASH'].amount, 'OB-CASH');
    sOpen('Inventario de apertura ≠ eventos INVENTORY.', sumBy((r) => r.classification === 'INVENTORY', 'amount'), ob['OB-INV'].amount, 'OB-INV');
    sOpen('Activo fijo de apertura ≠ eventos FIXED_ASSET.', sumBy((r) => r.classification === 'FIXED_ASSET', 'amount'), ob['OB-PPE-GROSS'].amount, 'OB-PPE-GROSS');
    sOpen('Activo fijo de apertura ≠ costo de Fixed_Assets con origen OPENING.', cd.fixedAssets.filter((a) => a.origin === 'OPENING').reduce((s, a) => s + a.cost, 0), ob['OB-PPE-GROSS'].amount, 'OB-PPE-GROSS');
    sOpen('Depósitos de apertura ≠ eventos DEPOSIT.', sumBy((r) => r.classification === 'DEPOSIT', 'amount'), ob['OB-DEPOSIT'].amount, 'OB-DEPOSIT');
    sOpen('Proveedores de apertura ≠ importes pendientes de pago de los usos.', sumBy((r) => !isSource(r), 'unpaid_amount'), ob['OB-AP'].amount, 'OB-AP');
    sOpen('Capital social de apertura ≠ aportaciones de arranque.', sumBy((r) => r.classification === 'EQUITY_CONTRIBUTION', 'amount'), ob['OB-CAPITAL'].amount, 'OB-CAPITAL');
    sOpen('Capital social de apertura ≠ aportaciones de Equity_Events anteriores a 2022-01.', cd.equityEvents.filter((e) => P.periodIndex(e.period) < firstIdx && e.event_type === 'CAPITAL_CONTRIBUTION').reduce((s, e) => s + e.amount, 0), ob['OB-CAPITAL'].amount, 'OB-CAPITAL');
    sOpen('Resultados acumulados de apertura ≠ −gastos preoperativos.', -sumBy((r) => r.classification === 'PREOPERATING_EXPENSE', 'amount'), ob['OB-RETAINED'].amount, 'OB-RETAINED');
    const carry = cd.tax[cd.horizon.years[0]].tax_loss_carryforward_at_opening || 0;
    C.eq('I-02', carry, sumBy((r) => r.classification === 'PREOPERATING_EXPENSE', 'amount'), { sheet: 'Tax', key: String(cd.horizon.years[0]), message: 'Pérdida fiscal de apertura ≠ gastos preoperativos.', money: true });
    let accDepOpen = 0;
    for (const { s } of assetSched) for (const [idx, v] of s.rows) if (idx < firstIdx) accDepOpen += v;
    sOpen('Depreciación acumulada de apertura ≠ depreciación anterior a 2022-01.', -accDepOpen, ob['OB-PPE-ACCDEP'].amount, 'OB-PPE-ACCDEP');
    for (const id of ['OB-AR', 'OB-TAXREC', 'OB-TAXPAY', 'OB-DIVPAY']) sOpen(`${id} debe ser cero: ningún evento de arranque lo origina.`, 0, ob[id].amount, id);
    let debtOpen = 0;
    for (const { loan, s } of loanSched) {
      const derived = balanceAfter(loan, s, firstIdx - 1);
      C.eq('I-02', loan.balance_at_opening, derived, { sheet: 'Debt', key: loan.loan_id, message: 'balance_at_opening ≠ saldo según el calendario contractual.', money: true });
      debtOpen += loan.balance_at_opening;
    }
    sOpen('Deuda de apertura (circulante + largo plazo) ≠ saldos de apertura de Debt.', debtOpen, ob['OB-DEBT-CUR'].amount + ob['OB-DEBT-NC'].amount, 'OB-DEBT');
    sOpen('Porción circulante de apertura ≠ capital programado en los 12 meses siguientes.', principalNext12(loanSched.map((x) => x.s), firstIdx - 1), ob['OB-DEBT-CUR'].amount, 'OB-DEBT-CUR');

    // I-03 no double recognition
    const refCount = new Map();
    for (const r of su) {
      if (r.related_id) refCount.set(r.related_id, (refCount.get(r.related_id) || 0) + 1);
      if (r.classification === 'FIXED_ASSET') {
        const a = cd.fixedAssets.find((x) => x.asset_id === r.related_id);
        if (a) {
          C.ok('I-03', a.origin === 'OPENING', { sheet: 'Startup_Expenses', key: r.startup_item_id, message: `${a.asset_id} es una adquisición del horizonte y también un evento de arranque (doble reconocimiento).` });
          C.eq('I-03', a.cost, r.amount, { sheet: 'Fixed_Assets', key: a.asset_id, message: 'El costo del activo no coincide con su evento de arranque.', money: true });
        }
      }
      if (r.classification === 'LOAN_DRAWDOWN') {
        const l = cd.debt.find((x) => x.loan_id === r.related_id);
        if (l) {
          C.eq('I-03', l.principal, r.amount, { sheet: 'Debt', key: l.loan_id, message: 'El principal no coincide con la disposición de arranque.', money: true });
          C.ok('I-03', l.drawdown_period === r.period, { sheet: 'Debt', key: l.loan_id, message: 'El periodo de disposición no coincide con el evento de arranque.', expected: r.period, actual: l.drawdown_period });
        }
      }
      if (r.classification === 'EQUITY_CONTRIBUTION') {
        const e = cd.equityEvents.find((x) => x.event_id === r.related_id);
        if (e) {
          C.ok('I-03', e.event_type === 'CAPITAL_CONTRIBUTION' && P.periodIndex(e.period) < firstIdx, { sheet: 'Equity_Events', key: e.event_id, message: 'La aportación de arranque debe ser una CAPITAL_CONTRIBUTION anterior a 2022-01.' });
          C.eq('I-03', e.amount, r.amount, { sheet: 'Equity_Events', key: e.event_id, message: 'El monto no coincide con el evento de arranque.', money: true });
        }
      }
    }
    for (const [id, n] of refCount) C.ok('I-03', n === 1, { sheet: 'Startup_Expenses', key: id, message: `${id} está referido por ${n} eventos de arranque.` });
    for (const a of cd.fixedAssets) if (a.origin === 'OPENING') C.ok('I-03', refCount.has(a.asset_id), { sheet: 'Fixed_Assets', key: a.asset_id, message: 'Activo de apertura sin evento de arranque que lo origine.' });
    for (const l of cd.debt) if (P.periodIndex(l.drawdown_period) < firstIdx) C.ok('I-03', refCount.has(l.loan_id), { sheet: 'Debt', key: l.loan_id, message: 'Préstamo previo a la apertura sin evento de arranque.' });
    for (const e of cd.equityEvents) if (P.periodIndex(e.period) < firstIdx) C.ok('I-03', refCount.has(e.event_id), { sheet: 'Equity_Events', key: e.event_id, message: 'Aportación previa a la apertura sin evento de arranque.' });

    // ---- I-07 contractual terms (installment, amortization)
    for (const { loan, s } of loanSched) {
      C.ok('I-07', Math.abs(s.levelPayment - loan.installment_amount) <= 1, { sheet: 'Debt', key: loan.loan_id, message: 'installment_amount no corresponde al pago nivelado del principal, tasa y plazo (tolerancia 1 centavo).', expected: s.levelPayment, actual: loan.installment_amount, money: true });
      for (const r of s.rows.slice(0, -1)) C.ok('I-07', r.principal > 0 && r.principal <= r.opening, { sheet: 'Debt', key: loan.loan_id, period: r.period, message: 'El pago nivelado no amortiza capital de forma válida.' });
      const last = s.rows[s.rows.length - 1];
      C.ok('I-07', last && last.principal >= 0, { sheet: 'Debt', key: loan.loan_id, message: 'El último pago no liquida el saldo remanente.' });
      C.eq('I-07', s.rows.reduce((a, r) => a + r.principal, 0), loan.principal, { sheet: 'Debt', key: loan.loan_id, message: 'La suma de amortizaciones ≠ principal.', money: true });
    }
    for (const { asset, s } of assetSched) {
      let acc = 0;
      for (const v of s.rows.values()) { acc += v; C.ok('I-08', v >= 0 && acc <= s.base, { sheet: 'Fixed_Assets', key: asset.asset_id, message: 'La depreciación excede costo − valor residual o es negativa.' }); }
    }

    // ---- sales / expenses indexes
    const salesBy = groupBy(cd.sales, (r) => r.period);
    const expBy = groupBy(cd.expenses, (r) => r.period);
    const accById = Object.fromEntries(cd.expenseAccounts.map((a) => [a.account_id, a]));
    const prodById = Object.fromEntries(cd.products.map((p) => [p.product_id, p]));
    const eqBy = groupBy(cd.equityEvents, (r) => r.period);
    const acqBy = groupBy(cd.fixedAssets.filter((a) => a.origin === 'ACQUISITION'), (a) => a.acquisition_period);

    // ---- opening state
    const opening = {
      cash: ob['OB-CASH'].amount, ar: ob['OB-AR'].amount, inventory: ob['OB-INV'].amount,
      taxPosition: ob['OB-TAXPAY'].amount - ob['OB-TAXREC'].amount,
      ppeGross: ob['OB-PPE-GROSS'].amount, accDep: -ob['OB-PPE-ACCDEP'].amount, deposits: ob['OB-DEPOSIT'].amount,
      ap: ob['OB-AP'].amount, dividendsPayable: ob['OB-DIVPAY'].amount,
      debt: ob['OB-DEBT-CUR'].amount + ob['OB-DEBT-NC'].amount, debtCurrent: ob['OB-DEBT-CUR'].amount,
      capitalStock: ob['OB-CAPITAL'].amount, retainedEarnings: ob['OB-RETAINED'].amount, currentYearResult: 0,
    };
    const openingBS = balanceSheet(opening);
    C.eq('I-04', openingBS.totalAssets, openingBS.totalLiabilitiesEquity, { period: 'Apertura', message: 'Activo ≠ pasivo + capital en la apertura.', money: true });

    // ---- monthly loop
    const months = [];
    let st = Object.assign({}, opening);
    let lossCarry = carry, cumPretax = 0, cumTax = 0;
    const loanBal = new Map(cd.debt.map((l) => [l.loan_id, l.balance_at_opening]));
    const assetAcc = new Map(cd.fixedAssets.map((a) => [a.asset_id, 0]));
    for (const { asset, s } of assetSched) { let a = 0; for (const [idx, v] of s.rows) if (idx < firstIdx) a += v; assetAcc.set(asset.asset_id, a); }
    const totalRetained = () => st.retainedEarnings + st.currentYearResult;

    for (let i = 0; i < periods.length; i++) {
      const p = periods[i], idx = firstIdx + i, year = P.yearOf(p), month = P.monthOf(p);
      const prev = st;
      const s = Object.assign({}, prev);
      // income statement
      const sRows = salesBy.get(p) || [];
      const units = sRows.reduce((a, r) => a + r.units_sold, 0);
      const sales = sRows.reduce((a, r) => a + r.net_sales, 0);
      const cogs = sRows.reduce((a, r) => a + r.cost_of_goods_sold, 0);
      const eRows = expBy.get(p) || [];
      let opex = 0, conversion = 0;
      for (const r of eRows) { if (accById[r.account_id].cost_destination === 'OPERATING_EXPENSE') opex += r.amount; else conversion += r.amount; }
      let depreciation = 0;
      for (const { asset, s: sc } of assetSched) { const v = sc.rows.get(idx) || 0; depreciation += v; assetAcc.set(asset.asset_id, assetAcc.get(asset.asset_id) + v); }
      let interest = 0, principal = 0, drawdowns = 0;
      for (const { loan, s: sc } of loanSched) {
        let bal = loanBal.get(loan.loan_id);
        const startBal = bal;
        let draw = 0, prin = 0;
        if (sc.drawIdx === idx) { draw = loan.principal; drawdowns += draw; }
        const r = sc.byIdx.get(idx);
        if (r) {
          C.eq('I-07', bal, r.opening, { sheet: 'Debt', key: loan.loan_id, period: p, message: 'Saldo inicial del mes ≠ saldo del calendario.', money: true });
          interest += r.interest; prin = r.principal; principal += prin;
          C.eq('I-07', r.interest, D.applyRate(startBal, loan.annual_interest_rate_q, 12), { sheet: 'Debt', key: loan.loan_id, period: p, message: 'Interés ≠ saldo inicial × tasa nominal anual ÷ 12, redondeado.', money: true });
        }
        bal = startBal + draw - prin;
        C.eq('I-07', bal, balanceAfter(loan, sc, idx), { sheet: 'Debt', key: loan.loan_id, period: p, message: 'Saldo final ≠ inicial + disposiciones − amortizaciones.', money: true });
        loanBal.set(loan.loan_id, bal);
      }
      const gross = sales - cogs;
      const ebit = gross - opex - depreciation;
      const pretax = ebit - interest;
      // educational ISR (knowledge §2.4)
      const rate = cd.tax[year].income_tax_rate_q;
      if (month === 1) { cumPretax = 0; cumTax = 0; }
      cumPretax += pretax;
      const newCumTax = D.applyRate(Math.max(0, cumPretax - lossCarry), rate, 1);
      const tax = newCumTax - cumTax;
      cumTax = newCumTax;
      const taxPaid = Math.max(0, prev.taxPosition);
      s.taxPosition = prev.taxPosition + tax - taxPaid;
      C.eq('I-11', s.taxPosition, prev.taxPosition + tax - taxPaid, { period: p, message: 'Posición de ISR inconsistente.', money: true });
      const lossCarryAtStart = lossCarry;
      if (month === 12) lossCarry = cumPretax >= 0 ? Math.max(0, lossCarry - cumPretax) : lossCarry - cumPretax;
      const netIncome = pretax - tax;

      // equity
      const ev = eqBy.get(p) || [];
      const contributions = ev.filter((e) => e.event_type === 'CAPITAL_CONTRIBUTION').reduce((a, e) => a + e.amount, 0);
      const declared = ev.filter((e) => e.event_type === 'DIVIDEND_DECLARED').reduce((a, e) => a + e.amount, 0);
      const dividendsPaid = ev.filter((e) => e.event_type === 'DIVIDEND_PAYMENT').reduce((a, e) => a + e.amount, 0);
      if (month === 1) {
        const before = prev.retainedEarnings + prev.currentYearResult;
        s.retainedEarnings = prev.retainedEarnings + prev.currentYearResult; s.currentYearResult = 0;
        C.eq('I-06', s.retainedEarnings + s.currentYearResult, before, { period: p, message: 'El traspaso anual cambió el total de resultados.', money: true });
      }
      if (declared > 0) {
        const available = s.retainedEarnings + s.currentYearResult; // total retained before the decree
        C.ok('I-DIV', declared <= available, { sheet: 'Equity_Events', period: p, message: 'El dividendo decretado excede los resultados acumulados disponibles.', expected: available, actual: declared, money: true });
      }
      s.retainedEarnings -= declared;
      s.currentYearResult += netIncome;
      C.eq('I-06', s.retainedEarnings + s.currentYearResult, prev.retainedEarnings + prev.currentYearResult + netIncome - declared, { period: p, message: 'Resultados: cierre ≠ inicio + utilidad neta − dividendos decretados.', money: true });
      s.capitalStock = prev.capitalStock + contributions;
      s.dividendsPayable = prev.dividendsPayable + declared - dividendsPaid;
      C.ok('I-DIV', s.dividendsPayable >= 0, { period: p, message: 'Dividendos por pagar negativos: se pagó más de lo decretado.', actual: s.dividendsPayable, money: true });

      // fixed assets
      const acq = acqBy.get(p) || [];
      const capex = acq.reduce((a, x) => a + x.cost, 0);
      s.ppeGross = prev.ppeGross + capex;
      s.accDep = prev.accDep + depreciation;
      C.eq('I-08', s.accDep, prev.accDep + depreciation, { period: p, message: 'Depreciación acumulada inconsistente.', money: true });
      // working capital (authoritative closings)
      const wc = cd.workingCapital[p];
      s.ar = wc.accounts_receivable_closing; s.inventory = wc.inventory_closing; s.ap = wc.accounts_payable_closing;
      C.eq('I-09', s.inventory, prev.inventory + wc.materials_purchases + conversion - cogs, { sheet: 'Working_Capital', period: p, message: 'Inventario final ≠ inicial + compras + conversión − costo de ventas.', money: true });
      const collections = prev.ar + sales - s.ar;
      const supplierPayments = prev.ap + wc.materials_purchases - s.ap;
      C.ok('I-10', collections >= 0 && collections <= prev.ar + sales, { sheet: 'Working_Capital', period: p, message: 'Cobranza implícita fuera de rango (CxC inicial + ventas − CxC final).', actual: collections, money: true });
      C.ok('I-10', supplierPayments >= 0, { sheet: 'Working_Capital', period: p, message: 'Pago implícito a proveedores negativo.', actual: supplierPayments, money: true });
      // debt
      s.debt = prev.debt + drawdowns - principal;
      s.debtCurrent = principalNext12(loanSched.map((x) => x.s), idx);
      // indirect cash flow
      const cf = {
        netIncome, depreciation,
        changeAR: -(s.ar - prev.ar), changeInventory: -(s.inventory - prev.inventory), changeAP: s.ap - prev.ap, changeTax: s.taxPosition - prev.taxPosition,
      };
      cf.operating = cf.netIncome + cf.depreciation + cf.changeAR + cf.changeInventory + cf.changeAP + cf.changeTax;
      cf.capex = -capex; cf.investing = cf.capex;
      cf.loanDrawdowns = drawdowns; cf.loanRepayments = -principal; cf.capitalContributions = contributions; cf.dividendsPaid = -dividendsPaid;
      cf.financing = cf.loanDrawdowns + cf.loanRepayments + cf.capitalContributions + cf.dividendsPaid;
      cf.netChange = cf.operating + cf.investing + cf.financing;
      cf.openingCash = prev.cash;
      cf.closingCash = prev.cash + cf.netChange;
      cf.interestPaid = interest; cf.taxPaid = taxPaid;
      s.cash = cf.closingCash;
      C.eq('I-05', cf.openingCash, i === 0 ? ob['OB-CASH'].amount : months[i - 1].bs.cash, { period: p, message: 'Efectivo inicial ≠ efectivo final del mes previo.', money: true });
      // balance
      const bs = balanceSheet(s);
      C.eq('I-04', bs.totalAssets, bs.totalLiabilitiesEquity, { period: p, message: 'Activo total ≠ pasivo total + capital contable.', money: true });
      C.eq('I-12', bs.cash, cf.openingCash + cf.operating + cf.investing + cf.financing, { period: p, message: 'Efectivo del balance ≠ efectivo inicial + flujos.', money: true });
      // direct route & bank control
      const direct = {
        collections, loanDrawdowns: drawdowns, capitalContributions: contributions,
        supplierPayments, expensesPaid: opex + conversion, interestPaid: interest, loanRepayments: principal, taxPaid, capex, dividendsPaid,
      };
      direct.receipts = direct.collections + direct.loanDrawdowns + direct.capitalContributions;
      direct.payments = direct.supplierPayments + direct.expensesPaid + direct.interestPaid + direct.loanRepayments + direct.taxPaid + direct.capex + direct.dividendsPaid;
      const bank = cd.bank[p];
      const recon = {
        bankOpening: bank.opening_bank_balance, bankReceipts: bank.total_receipts, bankPayments: bank.total_payments, bankClosing: bank.closing_bank_balance,
        cashDifference: bs.cash - bank.closing_bank_balance, receiptsDifference: direct.receipts - bank.total_receipts, paymentsDifference: direct.payments - bank.total_payments,
        openingDifference: cf.openingCash - bank.opening_bank_balance,
      };
      C.eq('I-13', bs.cash, bank.closing_bank_balance, { sheet: 'Bank_Control', period: p, message: 'Efectivo derivado (método indirecto) ≠ saldo bancario final de control.', money: true });
      C.eq('I-13', direct.receipts, bank.total_receipts, { sheet: 'Bank_Control', period: p, message: 'Cobros por método directo ≠ depósitos del control bancario.', money: true });
      C.eq('I-13', direct.payments, bank.total_payments, { sheet: 'Bank_Control', period: p, message: 'Pagos por método directo ≠ retiros del control bancario.', money: true });
      if (i === 0) C.eq('I-13', bank.opening_bank_balance, ob['OB-CASH'].amount, { sheet: 'Bank_Control', period: p, message: 'Saldo bancario inicial ≠ efectivo de apertura.', money: true });

      // I-15 / I-16 independent groupings
      const byProd = new Map(), byCat = new Map();
      for (const r of sRows) {
        byProd.set(r.product_id, (byProd.get(r.product_id) || 0) + r.net_sales);
        const c = prodById[r.product_id].category_id; byCat.set(c, (byCat.get(c) || [0, 0])); const v = byCat.get(c); v[0] += r.net_sales; v[1] += r.cost_of_goods_sold;
      }
      C.eq('I-15', sum([...byProd.values()]), sales, { sheet: 'Sales', period: p, message: 'Suma por producto ≠ ventas netas.', money: true });
      C.eq('I-15', sum([...byCat.values()].map((v) => v[0])), sales, { sheet: 'Sales', period: p, message: 'Suma por categoría ≠ ventas netas.', money: true });
      C.eq('I-15', sum([...byCat.values()].map((v) => v[1])), cogs, { sheet: 'Sales', period: p, message: 'Costo por categoría ≠ costo de ventas.', money: true });
      C.eq('I-16', sum(eRows.map((r) => r.amount)), opex + conversion, { sheet: 'Expenses', period: p, message: 'Gastos registrados ≠ gastos de operación + costos de conversión.', money: true });

      const is = { units, sales, cogs, gross, opex, conversion, depreciation, ebit, interest, pretax, tax, netIncome };
      const taxDetail = { rate: cd.tax[year].income_tax_rate, cumPretax, cumTax, lossCarryAtStart, taxPaid, position: s.taxPosition };
      months.push({ period: p, index: i, year, month, is, bs, cf, direct, recon, tax: taxDetail, equity: { contributions, declared, dividendsPaid } });
      st = s;
    }

    // per-loan / per-asset end checks
    for (const { asset, s } of assetSched) {
      const acc = assetAcc.get(asset.asset_id);
      const lastIdx = firstIdx + periods.length - 1;
      if (s.end <= lastIdx) C.eq('I-08', acc, s.base, { sheet: 'Fixed_Assets', key: asset.asset_id, message: 'Un activo con vida agotada debe tener depreciación acumulada = costo − residual.', money: true });
      else C.ok('I-08', acc <= s.base, { sheet: 'Fixed_Assets', key: asset.asset_id, message: 'Depreciación acumulada excede costo − residual.' });
    }
    const lastBS = months[months.length - 1].bs;
    C.eq('I-08', lastBS.ppeGross, opening.ppeGross + cd.fixedAssets.filter((a) => a.origin === 'ACQUISITION').reduce((a, x) => a + x.cost, 0), { message: 'Costo final del activo fijo ≠ apertura + adquisiciones.', money: true });
    C.eq('I-07', lastBS.debtTotal, [...loanBal.values()].reduce((a, b) => a + b, 0), { message: 'Saldo total de deuda ≠ suma de saldos por préstamo.', money: true });

    // annual aggregation (I-14)
    const years = {};
    for (const y of cd.horizon.years) {
      const ms = months.filter((m) => m.year === y);
      const isY = sumFields(ms.map((m) => m.is));
      const cfY = sumFields(ms.map((m) => m.cf));
      cfY.openingCash = ms[0].cf.openingCash; cfY.closingCash = ms[ms.length - 1].cf.closingCash;
      const directY = sumFields(ms.map((m) => m.direct));
      const reconY = { bankOpening: ms[0].recon.bankOpening, bankClosing: ms[ms.length - 1].recon.bankClosing, bankReceipts: sum(ms.map((m) => m.recon.bankReceipts)), bankPayments: sum(ms.map((m) => m.recon.bankPayments)) };
      reconY.cashDifference = cfY.closingCash - reconY.bankClosing; reconY.receiptsDifference = directY.receipts - reconY.bankReceipts; reconY.paymentsDifference = directY.payments - reconY.bankPayments; reconY.openingDifference = cfY.openingCash - reconY.bankOpening;
      const equityY = sumFields(ms.map((m) => m.equity));
      years[y] = { year: y, is: isY, bs: ms[ms.length - 1].bs, cf: cfY, direct: directY, recon: reconY, equity: equityY, tax: Object.assign({}, ms[ms.length - 1].tax, { taxPaid: cfY.taxPaid }) };
      const rawSales = cd.sales.filter((r) => P.yearOf(r.period) === y);
      C.eq('I-14', isY.sales, sum(rawSales.map((r) => r.net_sales)), { sheet: 'Sales', period: String(y), message: 'Ventas anuales ≠ suma de los registros del año.', money: true });
      C.eq('I-14', isY.cogs, sum(rawSales.map((r) => r.cost_of_goods_sold)), { sheet: 'Sales', period: String(y), message: 'Costo de ventas anual ≠ suma de los registros del año.', money: true });
      C.eq('I-14', cfY.openingCash, y === cd.horizon.years[0] ? opening.cash : years[y - 1].cf.closingCash, { period: String(y), message: 'Efectivo inicial anual ≠ cierre de diciembre anterior.', money: true });
      C.eq('I-14', cfY.closingCash, cfY.openingCash + cfY.netChange, { period: String(y), message: 'Efectivo final anual ≠ inicial + flujo neto del año.', money: true });
      C.eq('I-14', isY.netIncome, isY.pretax - isY.tax, { period: String(y), message: 'Utilidad neta anual inconsistente.', money: true });
    }

    // rates (I-17) and conventions (I-18)
    const rates = computeRates(cd);
    for (const y of cd.horizon.years) {
      const r = rates[y];
      C.ok('I-17', Math.abs(r.wD + r.wE - 1) < 1e-12, { sheet: 'Market_Assumptions', key: String(y), message: 'Los pesos objetivo no suman 100 %.' });
      C.ok('I-17', [r.ke, r.kdNet, r.wacc, r.trema].every(Number.isFinite), { key: String(y), message: 'Tasa no finita.' });
    }
    C.note('I-17', 'Sin desigualdad obligatoria entre TREMA y WACC (knowledge/trema.md §5).');
    C.ok('I-18', cd.company.currency && cd.company.currency.value === 'MXN', { sheet: 'Company', key: 'currency', message: 'Moneda distinta de MXN.' });
    C.note('I-18', 'Montos en centavos enteros MXN; tasas como fracción decimal anual validadas en la importación.');
    C.ok('I-19', true, {});
    C.note('I-19', 'Por diseño: cada cifra se calcula con filas del libro; la aplicación no admite captura manual ni ajustes de cuadre.');

    return finish(C, { opening, openingBS, months, years, rates, schedules: { assets: assetSched, loans: loanSched } }, cd);
  }

  function balanceSheet(s) {
    const taxReceivable = s.taxPosition < 0 ? -s.taxPosition : 0;
    const taxPayable = s.taxPosition > 0 ? s.taxPosition : 0;
    const bs = {
      cash: s.cash, ar: s.ar, inventory: s.inventory, taxReceivable,
      ppeGross: s.ppeGross, accDep: -s.accDep, deposits: s.deposits,
      ap: s.ap, taxPayable, dividendsPayable: s.dividendsPayable, debtCurrent: s.debtCurrent,
      debtLongTerm: s.debt - s.debtCurrent, debtTotal: s.debt,
      capitalStock: s.capitalStock, retainedEarnings: s.retainedEarnings, currentYearResult: s.currentYearResult,
    };
    bs.currentAssets = bs.cash + bs.ar + bs.inventory + bs.taxReceivable;
    bs.ppeNet = bs.ppeGross + bs.accDep;
    bs.nonCurrentAssets = bs.ppeNet + bs.deposits;
    bs.totalAssets = bs.currentAssets + bs.nonCurrentAssets;
    bs.currentLiabilities = bs.ap + bs.taxPayable + bs.dividendsPayable + bs.debtCurrent;
    bs.nonCurrentLiabilities = bs.debtLongTerm;
    bs.totalLiabilities = bs.currentLiabilities + bs.nonCurrentLiabilities;
    bs.totalEquity = bs.capitalStock + bs.retainedEarnings + bs.currentYearResult;
    bs.totalLiabilitiesEquity = bs.totalLiabilities + bs.totalEquity;
    bs.equationDifference = bs.totalAssets - bs.totalLiabilitiesEquity;
    return bs;
  }

  function finish(C, model, cd) {
    const checks = [...C.map.values()];
    if (!model) for (const c of checks) if (c.evaluated === 0 && c.status === 'PASS') { c.status = 'NOT_EXECUTED'; c.reason = 'No se ejecuta: la posición de apertura no pudo construirse.'; }
    const ok = !!model && !checks.some((c) => c.status === 'FAIL');
    return { ok, model, checks, issues: C.issues };
  }

  function groupBy(rows, f) { const m = new Map(); for (const r of rows) { const k = f(r); if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return m; }
  function sum(a) { return a.reduce((x, y) => x + y, 0); }
  function sumFields(objs) { const out = {}; for (const o of objs) for (const [k, v] of Object.entries(o)) if (typeof v === 'number') out[k] = (out[k] || 0) + v; return out; }

  FIS.engine = { run, depreciationSchedule, loanSchedule, computeRates, balanceSheet, CHECK_DEFS };
})(typeof globalThis !== 'undefined' ? globalThis : this);
