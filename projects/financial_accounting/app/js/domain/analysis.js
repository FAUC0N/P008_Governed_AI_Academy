/*
 * Financial Intelligence Studio — financial analysis model (spec FC-03, FC-04, CC-02, CC-03).
 *
 * Period queries over the engine's monthly/annual model, comparisons, product /
 * category / expense aggregates, the sixteen ratios, statement layouts and
 * source lineage. It never re-derives statements: every figure comes from the
 * engine model or from validated rows. Formula texts mirror the knowledge
 * records (knowledge/*.md), which remain the authority. No DOM.
 */
(function (root) {
  'use strict';
  const FIS = (root.FIS = root.FIS || {});
  const P = FIS.periods;

  const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const GROUP_LABELS = { ADMINISTRATIVE: 'Administración', SELLING: 'Comercialización', OTHER_OPERATING: 'Otros gastos de operación', MANUFACTURING_OVERHEAD: 'Costos indirectos de fabricación' };
  const OPEX_GROUPS = ['ADMINISTRATIVE', 'SELLING', 'OTHER_OPERATING'];

  // ------------------------------------------------------- statement layouts --
  const K_IS = 'knowledge/financial_statements_and_periods.md §1.1';
  const K_BS = 'knowledge/financial_statements_and_periods.md §1.2';
  const K_CF = 'knowledge/financial_statements_and_periods.md §1.4';
  const INCOME_LINES = [
    { id: 'sales', label: 'Ventas netas', kind: 'line', rule: 'Σ Sales.net_sales del periodo', src: 'Sales' },
    { id: 'cogs', label: '(−) Costo de ventas', kind: 'line', rule: 'Σ Sales.cost_of_goods_sold del periodo (costo estándar de las unidades vendidas)', src: 'Sales' },
    { id: 'gross', label: 'Utilidad bruta', kind: 'subtotal', rule: 'Ventas netas − costo de ventas', components: ['sales', 'cogs'] },
    { id: 'opex', label: '(−) Gastos de operación', kind: 'line', rule: 'Σ Expenses.amount con cost_destination = OPERATING_EXPENSE', src: 'Expenses' },
    { id: 'depreciation', label: '(−) Depreciación', kind: 'line', rule: 'Línea recta mensual: redondeo((cost − residual_value) ÷ useful_life_months); el último mes absorbe el redondeo (§2.2)', src: 'Fixed_Assets' },
    { id: 'ebit', label: 'Utilidad de operación (UAII)', kind: 'subtotal', rule: 'Utilidad bruta − gastos de operación − depreciación', components: ['gross', 'opex', 'depreciation'] },
    { id: 'interest', label: '(−) Gastos financieros (intereses)', kind: 'line', rule: 'Σ redondeo(saldo inicial del mes × annual_interest_rate ÷ 12) por préstamo (§2.3)', src: 'Debt' },
    { id: 'pretax', label: 'Utilidad antes de impuestos', kind: 'subtotal', rule: 'UAII − gastos financieros', components: ['ebit', 'interest'] },
    { id: 'tax', label: '(−) ISR del periodo', kind: 'line', rule: 'ISR acumulado(m) − ISR acumulado(m−1); ISR acumulado = redondeo(tasa × máx(0, UAI acumulada − pérdida pendiente)) (§2.4). Un valor negativo es reversión.', src: 'Tax' },
    { id: 'netIncome', label: 'Utilidad neta', kind: 'total', rule: 'Utilidad antes de impuestos − ISR', components: ['pretax', 'tax'] },
  ];
  const BALANCE_LINES = [
    { group: 'Activo circulante' },
    { id: 'cash', label: 'Efectivo en bancos (derivado)', kind: 'line', rule: 'Efectivo inicial + flujo neto del estado de flujos (método indirecto)', src: 'derived' },
    { id: 'ar', label: 'Cuentas por cobrar', kind: 'line', rule: 'Working_Capital.accounts_receivable_closing del mes de cierre', src: 'Working_Capital' },
    { id: 'inventory', label: 'Inventario', kind: 'line', rule: 'Working_Capital.inventory_closing del mes de cierre', src: 'Working_Capital' },
    { id: 'taxReceivable', label: 'ISR a favor', kind: 'line', rule: 'Posición neta de ISR cuando es negativa', src: 'Tax' },
    { id: 'currentAssets', label: 'Total activo circulante', kind: 'subtotal', rule: 'Efectivo + cuentas por cobrar + inventario + ISR a favor', components: ['cash', 'ar', 'inventory', 'taxReceivable'] },
    { group: 'Activo no circulante' },
    { id: 'ppeGross', label: 'Propiedades, planta y equipo (costo)', kind: 'line', rule: 'Activos OPENING + adquisiciones con acquisition_period ≤ cierre', src: 'Fixed_Assets' },
    { id: 'accDep', label: 'Depreciación acumulada', kind: 'line', rule: 'Suma de la depreciación desde el inicio (cuenta complementaria, negativa)', src: 'Fixed_Assets' },
    { id: 'deposits', label: 'Depósitos en garantía', kind: 'line', rule: 'Opening_Balance OB-DEPOSIT (constante)', src: 'Opening_Balance' },
    { id: 'nonCurrentAssets', label: 'Total activo no circulante', kind: 'subtotal', rule: 'Costo − depreciación acumulada + depósitos', components: ['ppeGross', 'accDep', 'deposits'] },
    { id: 'totalAssets', label: 'Total de activos', kind: 'total', rule: 'Activo circulante + activo no circulante', components: ['currentAssets', 'nonCurrentAssets'] },
    { group: 'Pasivo circulante' },
    { id: 'ap', label: 'Proveedores', kind: 'line', rule: 'Working_Capital.accounts_payable_closing del mes de cierre', src: 'Working_Capital' },
    { id: 'taxPayable', label: 'ISR por pagar', kind: 'line', rule: 'Posición neta de ISR cuando es positiva', src: 'Tax' },
    { id: 'dividendsPayable', label: 'Dividendos por pagar', kind: 'line', rule: 'Dividendos decretados − pagados, acumulados', src: 'Equity_Events' },
    { id: 'debtCurrent', label: 'Porción circulante de la deuda', kind: 'line', rule: 'Capital programado en los 12 meses siguientes al cierre (incluye pagos posteriores a 2026-12)', src: 'Debt' },
    { id: 'currentLiabilities', label: 'Total pasivo circulante', kind: 'subtotal', rule: 'Proveedores + ISR por pagar + dividendos por pagar + porción circulante', components: ['ap', 'taxPayable', 'dividendsPayable', 'debtCurrent'] },
    { group: 'Pasivo no circulante' },
    { id: 'debtLongTerm', label: 'Deuda a largo plazo', kind: 'line', rule: 'Saldo de deuda − porción circulante', src: 'Debt' },
    { id: 'nonCurrentLiabilities', label: 'Total pasivo no circulante', kind: 'subtotal', rule: 'Deuda a largo plazo', components: ['debtLongTerm'] },
    { id: 'totalLiabilities', label: 'Total de pasivos', kind: 'total', rule: 'Pasivo circulante + pasivo no circulante', components: ['currentLiabilities', 'nonCurrentLiabilities'] },
    { group: 'Capital contable' },
    { id: 'capitalStock', label: 'Capital social', kind: 'line', rule: 'Capital de apertura + aportaciones del horizonte', src: 'Equity_Events' },
    { id: 'retainedEarnings', label: 'Resultados acumulados', kind: 'line', rule: 'Saldo al 1 de enero − dividendos decretados en el ejercicio (§1.3)', src: 'Equity_Events' },
    { id: 'currentYearResult', label: 'Resultado del ejercicio', kind: 'line', rule: 'Utilidad neta de enero al mes de cierre', src: 'derived' },
    { id: 'totalEquity', label: 'Total capital contable', kind: 'subtotal', rule: 'Capital social + resultados acumulados + resultado del ejercicio', components: ['capitalStock', 'retainedEarnings', 'currentYearResult'] },
    { id: 'totalLiabilitiesEquity', label: 'Total pasivo y capital contable', kind: 'total', rule: 'Total de pasivos + total capital contable', components: ['totalLiabilities', 'totalEquity'] },
  ];
  const CASH_LINES = [
    { group: 'Actividades de operación' },
    { id: 'netIncome', label: 'Utilidad neta', kind: 'line', rule: 'Utilidad neta del estado de resultados', src: 'derived' },
    { id: 'depreciation', label: '(+) Depreciación', kind: 'line', rule: 'Partida virtual: gasto sin salida de efectivo', src: 'Fixed_Assets' },
    { id: 'changeAR', label: '(−) Aumento / (+) disminución de cuentas por cobrar', kind: 'line', rule: '−(CxC final − CxC inicial)', src: 'Working_Capital' },
    { id: 'changeInventory', label: '(−) Aumento / (+) disminución de inventario', kind: 'line', rule: '−(inventario final − inventario inicial)', src: 'Working_Capital' },
    { id: 'changeAP', label: '(+) Aumento / (−) disminución de proveedores', kind: 'line', rule: 'Proveedores final − proveedores inicial', src: 'Working_Capital' },
    { id: 'changeTax', label: '(+) Aumento / (−) disminución de ISR por pagar neto', kind: 'line', rule: 'Posición neta de ISR final − inicial (ISR del periodo − ISR pagado)', src: 'Tax' },
    { id: 'operating', label: 'Flujo de actividades de operación', kind: 'subtotal', rule: 'Suma de los renglones de operación (incluye intereses pagados, ya restados en la utilidad)', components: ['netIncome', 'depreciation', 'changeAR', 'changeInventory', 'changeAP', 'changeTax'] },
    { group: 'Actividades de inversión' },
    { id: 'capex', label: '(−) Adquisiciones de activo fijo', kind: 'line', rule: 'Fixed_Assets con origin = ACQUISITION en su acquisition_period', src: 'Fixed_Assets' },
    { id: 'investing', label: 'Flujo de actividades de inversión', kind: 'subtotal', rule: 'Adquisiciones de activo fijo', components: ['capex'] },
    { group: 'Actividades de financiamiento' },
    { id: 'loanDrawdowns', label: '(+) Disposiciones de préstamos', kind: 'line', rule: 'Principal de Debt con drawdown_period en el periodo', src: 'Debt' },
    { id: 'loanRepayments', label: '(−) Amortizaciones de capital', kind: 'line', rule: 'Pago nivelado − interés del mes, por préstamo', src: 'Debt' },
    { id: 'capitalContributions', label: '(+) Aportaciones de capital', kind: 'line', rule: 'Equity_Events CAPITAL_CONTRIBUTION del periodo', src: 'Equity_Events' },
    { id: 'dividendsPaid', label: '(−) Dividendos pagados', kind: 'line', rule: 'Equity_Events DIVIDEND_PAYMENT del periodo (el decreto no mueve efectivo)', src: 'Equity_Events' },
    { id: 'financing', label: 'Flujo de actividades de financiamiento', kind: 'subtotal', rule: 'Disposiciones − amortizaciones + aportaciones − dividendos pagados', components: ['loanDrawdowns', 'loanRepayments', 'capitalContributions', 'dividendsPaid'] },
    { id: 'netChange', label: 'Variación neta de efectivo', kind: 'total', rule: 'Operación + inversión + financiamiento', components: ['operating', 'investing', 'financing'] },
    { id: 'openingCash', label: 'Efectivo al inicio del periodo', kind: 'line', rule: 'Efectivo final del periodo anterior (2022-01: apertura). En vista anual: cierre de diciembre anterior, no una suma', src: 'derived', stock: true },
    { id: 'closingCash', label: 'Efectivo al final del periodo', kind: 'total', rule: 'Efectivo inicial + variación neta', components: ['openingCash', 'netChange'], stock: true },
  ];

  // ---------------------------------------------------------------- ratios --
  const RATIO_GROUPS = [
    { id: 'liquidity', title: 'Liquidez', items: ['currentRatio', 'quickRatio'] },
    { id: 'leverage', title: 'Endeudamiento y cobertura', items: ['debtRatio', 'liabilitiesToEquity', 'interestCoverage'] },
    { id: 'profitability', title: 'Rentabilidad', items: ['grossMargin', 'operatingMargin', 'netMargin', 'roa', 'roe'] },
    { id: 'activity', title: 'Actividad y capital de trabajo', items: ['assetTurnover', 'inventoryTurnover', 'inventoryDays', 'receivableDays', 'payableDays', 'cashConversionCycle'] },
  ];

  // ----------------------------------------------------------------- utils --
  function variation(cur, prev) {
    if (cur == null || prev == null) return { abs: null, rel: null };
    return { abs: cur - prev, rel: prev === 0 ? null : (cur - prev) / Math.abs(prev) };
  }

  function createAnalysis(cd, model) {
    const years = cd.horizon.years;
    const firstYear = years[0];
    const prodById = Object.fromEntries(cd.products.map((p) => [p.product_id, p]));
    const catById = Object.fromEntries(cd.categories.map((c) => [c.category_id, c]));
    const accById = Object.fromEntries(cd.expenseAccounts.map((a) => [a.account_id, a]));

    /** sel = {year:number, month:number|null} */
    function info(sel) {
      const monthly = !!sel.month;
      const months = monthly ? [`${sel.year}-${String(sel.month).padStart(2, '0')}`] : cd.horizon.periods.filter((p) => P.yearOf(p) === sel.year);
      return {
        sel, monthly, months,
        key: monthly ? months[0] : String(sel.year),
        label: monthly ? `${MONTHS[sel.month - 1]} ${sel.year}` : `Ejercicio ${sel.year}`,
        shortLabel: monthly ? `${MONTHS[sel.month - 1].slice(0, 3)} ${sel.year}` : String(sel.year),
        closingLabel: monthly ? `al cierre de ${MONTHS[sel.month - 1].toLowerCase()} ${sel.year}` : `al 31 de diciembre de ${sel.year}`,
        days: monthly ? 30 : 360,
        annualize: monthly ? 12 : 1,
      };
    }
    function bucket(sel) { return sel.month ? model.months.find((m) => m.year === sel.year && m.month === sel.month) : model.years[sel.year]; }
    function has(sel) { return years.includes(sel.year); }
    function prior(sel) { const q = { year: sel.year - 1, month: sel.month }; return has(q) ? q : null; }

    /** Comparison baseline: flows need the prior period; stocks fall back to opening for the first annual view. */
    function comparison(sel) {
      const q = prior(sel);
      if (q) return { flows: q, stocks: q, label: info(q).shortLabel, stocksLabel: info(q).shortLabel };
      if (!sel.month && sel.year === firstYear) return { flows: null, stocks: 'opening', label: null, stocksLabel: 'Apertura' };
      return { flows: null, stocks: null, label: null, stocksLabel: null };
    }

    function income(sel) { return bucket(sel).is; }
    function balance(sel) { return bucket(sel).bs; }
    function cash(sel) { const b = bucket(sel); return Object.assign({}, b.cf, { recon: b.recon, direct: b.direct }); }
    function stockBaseline(sel) { const c = comparison(sel).stocks; return c === 'opening' ? model.openingBS : c ? balance(c) : null; }

    /** Balance at the start of the selected period (for averages and roll-forwards). */
    function openingBalance(sel) {
      const i = info(sel);
      const idx = model.months.findIndex((m) => m.period === i.months[0]);
      return idx === 0 ? model.openingBS : model.months[idx - 1].bs;
    }

    function statement(lines, cur, prev, sales, prevSales, opts) {
      return lines.map((l) => {
        if (l.group) return l;
        const v = cur[l.id], pv = prev ? prev[l.id] : null;
        const out = Object.assign({}, l, { value: v, prev: pv }, variation(v, pv));
        if (opts && opts.commonSize) { out.pct = sales > 0 ? v / sales : null; out.prevPct = prev && prevSales > 0 ? pv / prevSales : null; }
        return out;
      });
    }

    function incomeStatement(sel) {
      const cmp = comparison(sel);
      const cur = income(sel), prev = cmp.flows ? income(cmp.flows) : null;
      return { lines: statement(INCOME_LINES, cur, prev, cur.sales, prev ? prev.sales : null, { commonSize: true }), comparisonLabel: cmp.label, supplementary: { conversion: cur.conversion, units: cur.units } };
    }
    function balanceStatement(sel) {
      const cmp = comparison(sel);
      const cur = balance(sel), prev = stockBaseline(sel);
      return { lines: statement(BALANCE_LINES, cur, prev), comparisonLabel: cmp.stocksLabel, equation: { assets: cur.totalAssets, liabilitiesEquity: cur.totalLiabilitiesEquity, difference: cur.equationDifference } };
    }
    function cashStatement(sel) {
      const cmp = comparison(sel);
      const cur = cash(sel), prev = cmp.flows ? cash(cmp.flows) : null;
      return { lines: statement(CASH_LINES, cur, prev), comparisonLabel: cmp.label, recon: cur.recon, direct: cur.direct, supplementary: { interestPaid: cur.interestPaid, taxPaid: cur.taxPaid }, balanceCash: balance(sel).cash };
    }

    // ------------------------------------------------- products & categories --
    function salesRows(sel) { const ms = new Set(info(sel).months); return cd.sales.filter((r) => ms.has(r.period)); }
    function productTable(sel, category) {
      const i = info(sel);
      const rows = salesRows(sel);
      const totalSales = income(sel).sales;
      const lastMonth = i.months[i.months.length - 1];
      const out = cd.products.filter((p) => !category || category === 'all' || p.category_id === category).map((p) => {
        const r = rows.filter((x) => x.product_id === p.product_id);
        const launched = P.periodIndex(p.launch_period) <= P.periodIndex(lastMonth);
        const units = sum(r, 'units_sold'), sales = sum(r, 'net_sales'), cogs = sum(r, 'cost_of_goods_sold');
        return { id: p.product_id, name: p.product_name, category: p.category_id, categoryName: catById[p.category_id].category_name, unit: p.unit_of_measure, launch: p.launch_period, launched, records: r.length, units, sales, cogs, gross: sales - cogs, margin: sales > 0 ? (sales - cogs) / sales : null, share: totalSales > 0 ? sales / totalSales : null };
      });
      const active = out.filter((x) => x.launched);
      const t = { units: sum(active, 'units'), sales: sum(active, 'sales'), cogs: sum(active, 'cogs') };
      t.gross = t.sales - t.cogs; t.margin = t.sales > 0 ? t.gross / t.sales : null; t.share = totalSales > 0 ? t.sales / totalSales : null;
      return { rows: out, total: t, businessSales: totalSales };
    }
    function categoryTable(sel) {
      const rows = salesRows(sel);
      const totalSales = income(sel).sales;
      return cd.categories.map((c) => {
        const r = rows.filter((x) => prodById[x.product_id].category_id === c.category_id);
        const units = sum(r, 'units_sold'), sales = sum(r, 'net_sales'), cogs = sum(r, 'cost_of_goods_sold');
        return { id: c.category_id, name: c.category_name, units, sales, cogs, gross: sales - cogs, margin: sales > 0 ? (sales - cogs) / sales : null, share: totalSales > 0 ? sales / totalSales : null };
      });
    }
    /** Monthly net sales of the selected year by category (horizon: 12 months of sel.year). */
    function monthlyByCategory(year, category) {
      const ms = cd.horizon.periods.filter((p) => P.yearOf(p) === year);
      const cats = cd.categories.filter((c) => !category || category === 'all' || c.category_id === category);
      return { months: ms, series: cats.map((c) => ({ id: c.category_id, name: c.category_name, values: ms.map((p) => cd.sales.filter((r) => r.period === p && prodById[r.product_id].category_id === c.category_id).reduce((a, r) => a + r.net_sales, 0)) })) };
    }

    // ------------------------------------------------------------- expenses --
    function expenseTable(sel) {
      const ms = new Set(info(sel).months);
      const cmp = comparison(sel);
      const pms = cmp.flows ? new Set(info(cmp.flows).months) : null;
      const sales = income(sel).sales;
      const rows = cd.expenseAccounts.map((a) => {
        const amount = cd.expenses.filter((r) => r.account_id === a.account_id && ms.has(r.period)).reduce((s, r) => s + r.amount, 0);
        const prev = pms ? cd.expenses.filter((r) => r.account_id === a.account_id && pms.has(r.period)).reduce((s, r) => s + r.amount, 0) : null;
        return Object.assign({ id: a.account_id, name: a.account_name, group: a.expense_group, groupLabel: GROUP_LABELS[a.expense_group], destination: a.cost_destination, behaviour: a.behaviour, amount, prev, shareOfSales: sales > 0 ? amount / sales : null }, variation(amount, prev));
      });
      const groups = Object.keys(GROUP_LABELS).map((g) => {
        const r = rows.filter((x) => x.group === g);
        const amount = sum(r, 'amount');
        const prev = pms ? sum(r, 'prev') : null;
        return Object.assign({ id: g, label: GROUP_LABELS[g], destination: g === 'MANUFACTURING_OVERHEAD' ? 'INVENTORY' : 'OPERATING_EXPENSE', amount, prev, shareOfSales: sales > 0 ? amount / sales : null }, variation(amount, prev));
      });
      // destination is defined per account; groups are a reporting aggregation only
      const opex = rows.filter((r) => r.destination === 'OPERATING_EXPENSE');
      const conv = rows.filter((r) => r.destination === 'INVENTORY');
      return { rows, groups, opex: { rows: opex, total: sum(opex, 'amount'), prev: pms ? sum(opex, 'prev') : null }, conversion: { rows: conv, total: sum(conv, 'amount'), prev: pms ? sum(conv, 'prev') : null }, sales, comparisonLabel: cmp.label };
    }
    function monthlyOpexByGroup(year) {
      const ms = cd.horizon.periods.filter((p) => P.yearOf(p) === year);
      return { months: ms, series: OPEX_GROUPS.map((g) => ({ id: g, name: GROUP_LABELS[g], values: ms.map((p) => cd.expenses.filter((r) => r.period === p && accById[r.account_id].expense_group === g && accById[r.account_id].cost_destination === 'OPERATING_EXPENSE').reduce((a, r) => a + r.amount, 0)) })) };
    }

    // --------------------------------------------------------------- series --
    function monthlySeries(year) { return model.months.filter((m) => m.year === year); }
    function annualSeries() { return years.map((y) => model.years[y]); }

    // --------------------------------------------------------------- ratios --
    function ratios(sel) {
      const i = info(sel);
      const is = income(sel), bs = balance(sel), ob = openingBalance(sel);
      const avg = (k) => (ob[k] + bs[k]) / 2;
      const daysLbl = i.monthly ? '30 días (mes)' : '360 días (año comercial)';
      const annLbl = i.monthly ? 'Anualizada ×12 (flujo del mes)' : 'Anual';
      const avgLbl = i.monthly ? 'Saldo promedio: cierre del mes anterior y cierre del mes' : 'Saldo promedio: cierre de diciembre anterior y cierre de diciembre';
      const openLbl = ob === model.openingBS ? 'posición de apertura' : (i.monthly ? 'cierre del mes anterior' : 'cierre de diciembre anterior');
      const M = (label, value, kind) => ({ label, value, kind: kind || 'money' });
      const defs = {
        currentRatio: { name: 'Razón circulante', unit: '×', type: 'Saldo/saldo, cierre', formula: 'Activo circulante ÷ pasivo circulante', num: bs.currentAssets, den: bs.currentLiabilities, inputs: [M('Activo circulante', bs.currentAssets), M('Pasivo circulante', bs.currentLiabilities)], naIf: (d) => d <= 0, naReason: 'Pasivo circulante ≤ 0', interp: (v) => `Por cada peso de pasivo circulante hay ${fx(v)} pesos de activo circulante al cierre.` },
        quickRatio: { name: 'Prueba ácida', unit: '×', type: 'Saldo/saldo, cierre', formula: '(Activo circulante − inventario) ÷ pasivo circulante', num: bs.currentAssets - bs.inventory, den: bs.currentLiabilities, inputs: [M('Activo circulante', bs.currentAssets), M('Inventario', bs.inventory), M('Pasivo circulante', bs.currentLiabilities)], naIf: (d) => d <= 0, naReason: 'Pasivo circulante ≤ 0', interp: (v) => `Sin depender del inventario, cada peso de pasivo circulante está respaldado por ${fx(v)} pesos de activos líquidos.` },
        debtRatio: { name: 'Razón de endeudamiento', unit: '%', type: 'Saldo/saldo, cierre', formula: 'Pasivo total ÷ activo total', num: bs.totalLiabilities, den: bs.totalAssets, inputs: [M('Pasivo total', bs.totalLiabilities), M('Activo total', bs.totalAssets)], naIf: (d) => d <= 0, naReason: 'Activo total ≤ 0', interp: (v) => `El ${fp(v)} de los activos está financiado con pasivos (proveedores, ISR, dividendos por pagar y deuda).` },
        liabilitiesToEquity: { name: 'Pasivo total a capital contable', unit: '×', type: 'Saldo/saldo, cierre', formula: 'Pasivo total ÷ capital contable', num: bs.totalLiabilities, den: bs.totalEquity, inputs: [M('Pasivo total', bs.totalLiabilities), M('Capital contable', bs.totalEquity)], naIf: (d) => d <= 0, naReason: 'Capital contable ≤ 0', interp: (v) => `Por cada peso de capital contable hay ${fx(v)} pesos de pasivo total (no solo deuda financiera).` },
        interestCoverage: { name: 'Cobertura de intereses', unit: '×', type: 'Flujo/flujo', formula: 'Utilidad de operación ÷ gastos financieros', num: is.ebit, den: is.interest, inputs: [M('Utilidad de operación (UAII)', is.ebit), M('Gastos financieros', is.interest)], naIf: (d) => d === 0, naReason: 'Gastos financieros = 0 en el periodo', interp: (v) => v < 0 ? 'La utilidad de operación es negativa: la operación no cubre los intereses del periodo.' : `La utilidad de operación cubre ${fx(v)} veces los intereses del periodo.` },
        grossMargin: { name: 'Margen bruto', unit: '%', type: 'Flujo/flujo', formula: 'Utilidad bruta ÷ ventas netas', num: is.gross, den: is.sales, inputs: [M('Utilidad bruta', is.gross), M('Ventas netas', is.sales)], naIf: (d) => d <= 0, naReason: 'Ventas netas ≤ 0', interp: (v) => `De cada peso vendido quedan ${fc(v)} centavos después del costo de ventas.` },
        operatingMargin: { name: 'Margen de operación', unit: '%', type: 'Flujo/flujo', formula: 'Utilidad de operación ÷ ventas netas', num: is.ebit, den: is.sales, inputs: [M('Utilidad de operación (UAII)', is.ebit), M('Ventas netas', is.sales)], naIf: (d) => d <= 0, naReason: 'Ventas netas ≤ 0', interp: (v) => `Después de costos, gastos de operación y depreciación, la operación conserva ${fp(v)} de las ventas.` },
        netMargin: { name: 'Margen neto', unit: '%', type: 'Flujo/flujo', formula: 'Utilidad neta ÷ ventas netas', num: is.netIncome, den: is.sales, inputs: [M('Utilidad neta', is.netIncome), M('Ventas netas', is.sales)], naIf: (d) => d <= 0, naReason: 'Ventas netas ≤ 0', interp: (v) => `Después de intereses e ISR, la utilidad neta representa ${fp(v)} de las ventas.` },
        roa: { name: 'ROA', unit: '%', type: `Flujo/saldo promedio · ${annLbl}`, formula: i.monthly ? '(Utilidad neta × 12) ÷ activo total promedio' : 'Utilidad neta ÷ activo total promedio', num: is.netIncome * i.annualize, den: avg('totalAssets'), inputs: [M('Utilidad neta' + (i.monthly ? ' × 12' : ''), is.netIncome * i.annualize), M(`Activo total (${openLbl})`, ob.totalAssets), M('Activo total (cierre)', bs.totalAssets), M('Activo total promedio', avg('totalAssets'))], naIf: (d) => d <= 0, naReason: 'Activo promedio ≤ 0', interp: (v) => `Rendimiento contable ${i.monthly ? 'anualizado ' : ''}de ${fp(v)} sobre los activos promedio del periodo.` },
        roe: { name: 'ROE', unit: '%', type: `Flujo/saldo promedio · ${annLbl}`, formula: i.monthly ? '(Utilidad neta × 12) ÷ capital contable promedio' : 'Utilidad neta ÷ capital contable promedio', num: is.netIncome * i.annualize, den: avg('totalEquity'), inputs: [M('Utilidad neta' + (i.monthly ? ' × 12' : ''), is.netIncome * i.annualize), M(`Capital contable (${openLbl})`, ob.totalEquity), M('Capital contable (cierre)', bs.totalEquity), M('Capital contable promedio', avg('totalEquity'))], naIf: (d) => d <= 0, naReason: 'Capital contable promedio ≤ 0', interp: (v) => `Rendimiento contable ${i.monthly ? 'anualizado ' : ''}de ${fp(v)} sobre el capital contable promedio. No es la TREMA ni un rendimiento exigido.` },
        assetTurnover: { name: 'Rotación del activo', unit: '×', type: `Flujo/saldo promedio · ${annLbl}`, formula: i.monthly ? '(Ventas netas × 12) ÷ activo total promedio' : 'Ventas netas ÷ activo total promedio', num: is.sales * i.annualize, den: avg('totalAssets'), inputs: [M('Ventas netas' + (i.monthly ? ' × 12' : ''), is.sales * i.annualize), M('Activo total promedio', avg('totalAssets'))], naIf: (d) => d <= 0, naReason: 'Activo promedio ≤ 0', interp: (v) => `Cada peso de activo promedio generó ${fx(v)} pesos de ventas ${i.monthly ? 'anualizadas' : 'en el año'}.` },
        inventoryTurnover: { name: 'Rotación de inventario', unit: '×', type: `Flujo/saldo promedio · ${annLbl}`, formula: i.monthly ? '(Costo de ventas × 12) ÷ inventario promedio' : 'Costo de ventas ÷ inventario promedio', num: is.cogs * i.annualize, den: avg('inventory'), inputs: [M('Costo de ventas' + (i.monthly ? ' × 12' : ''), is.cogs * i.annualize), M(`Inventario (${openLbl})`, ob.inventory), M('Inventario (cierre)', bs.inventory), M('Inventario promedio', avg('inventory'))], naIf: (d) => d <= 0, naReason: 'Inventario promedio ≤ 0', interp: (v) => `El inventario promedio se renovó ${fx(v)} veces ${i.monthly ? 'en términos anualizados' : 'en el año'}.` },
        inventoryDays: { name: 'Días de inventario', unit: 'días', type: `Saldo promedio/flujo · ${daysLbl}`, formula: `Inventario promedio × ${i.days} ÷ costo de ventas`, num: avg('inventory') * i.days, den: is.cogs, inputs: [M('Inventario promedio', avg('inventory')), M('Días del periodo', i.days, 'days'), M('Costo de ventas', is.cogs)], naIf: (d) => d <= 0, naReason: 'Costo de ventas ≤ 0', interp: (v) => `El inventario promedio equivale a ${fd(v)} días de costo de ventas.` },
        receivableDays: { name: 'Días de cobro (aproximación)', unit: 'días', type: `Saldo promedio/flujo · ${daysLbl} · base: ventas netas totales`, formula: `Cuentas por cobrar promedio × ${i.days} ÷ ventas netas totales`, num: avg('ar') * i.days, den: is.sales, inputs: [M('Cuentas por cobrar promedio', avg('ar')), M('Días del periodo', i.days, 'days'), M('Ventas netas totales', is.sales)], naIf: (d) => d <= 0, naReason: 'Ventas netas ≤ 0', interp: (v) => `Las cuentas por cobrar equivalen a ${fd(v)} días de ventas. Aproximación: el caso no separa ventas a crédito.` },
        payableDays: { name: 'Días de pago (aproximación)', unit: 'días', type: `Saldo promedio/flujo · ${daysLbl} · base: costo de ventas`, formula: `Proveedores promedio × ${i.days} ÷ costo de ventas`, num: avg('ap') * i.days, den: is.cogs, inputs: [M('Proveedores promedio', avg('ap')), M('Días del periodo', i.days, 'days'), M('Costo de ventas', is.cogs)], naIf: (d) => d <= 0, naReason: 'Costo de ventas ≤ 0', interp: (v) => `Los proveedores equivalen a ${fd(v)} días de costo de ventas. Aproximación: la base estricta serían las compras a crédito.` },
      };
      const out = {};
      for (const [id, d] of Object.entries(defs)) {
        const na = d.naIf(d.den);
        const value = na ? null : d.num / d.den;
        out[id] = { id, name: d.name, unit: d.unit, type: d.type, formula: d.formula, inputs: d.inputs, value, na, naReason: na ? d.naReason : null, interpretation: na ? `No se calcula: ${d.naReason}.` : d.interp(value) };
      }
      const ccc = ['inventoryDays', 'receivableDays', 'payableDays'];
      const cccNa = ccc.some((k) => out[k].na);
      const cccVal = cccNa ? null : out.inventoryDays.value + out.receivableDays.value - out.payableDays.value;
      out.cashConversionCycle = { id: 'cashConversionCycle', name: 'Ciclo de conversión del efectivo', unit: 'días', type: `Días · ${daysLbl}`, formula: 'Días de inventario + días de cobro − días de pago', inputs: ccc.map((k) => ({ label: out[k].name, value: out[k].value, kind: 'days' })), value: cccVal, na: cccNa, naReason: cccNa ? 'Algún componente es N/A' : null, interpretation: cccNa ? 'No se calcula: algún componente es N/A.' : (cccVal < 0 ? `Ciclo negativo (${fd(cccVal)} días): los proveedores financian más días que los que tardan inventario y cobranza.` : `Transcurren ${fd(cccVal)} días entre el pago a proveedores y la cobranza (aproximación con las bases indicadas).`) };
      return { groups: RATIO_GROUPS.map((g) => ({ id: g.id, title: g.title, items: g.items.map((k) => out[k]) })), byId: out, info: i };
    }

    function rates(year) { return model.rates[year]; }

    // -------------------------------------------------------------- lineage --
    /** Source lineage for a measure in a period (FC-04). */
    function lineage(measure, sel, opts) {
      opts = opts || {};
      const i = info(sel);
      const ms = new Set(i.months);
      const L = { measure, period: i.label, sheets: [], rule: '', knowledge: '', records: null, components: null };
      const isLine = INCOME_LINES.find((l) => l.id === measure);
      const bsLine = BALANCE_LINES.find((l) => l.id === measure);
      const cfLine = CASH_LINES.find((l) => l.id === measure);
      const line = opts.statement === 'cash' ? cfLine : opts.statement === 'balance' ? bsLine : (isLine || bsLine || cfLine);
      if (line) {
        L.label = line.label; L.rule = line.rule;
        L.knowledge = line === isLine ? K_IS : line === bsLine ? K_BS : K_CF;
        const src = opts.statement === 'cash' ? cash(sel) : opts.statement === 'balance' ? balance(sel) : (isLine ? income(sel) : bsLine ? balance(sel) : cash(sel));
        L.value = src[measure];
        L.nature = line === bsLine || line.stock ? (i.monthly ? `Saldo ${i.closingLabel}` : `Saldo ${i.closingLabel} (cierre de diciembre, no suma de meses)`) : (i.monthly ? 'Flujo del mes' : 'Flujo: suma de los 12 meses');
        if (line.components) L.components = line.components.map((c) => { const def = (opts.statement === 'cash' ? CASH_LINES : line === bsLine ? BALANCE_LINES : line === isLine ? INCOME_LINES : CASH_LINES).find((x) => x.id === c); return { label: def ? def.label : c, value: src[c] }; });
      }
      const recSales = (filter) => cd.sales.filter((r) => ms.has(r.period) && (!filter || filter(r))).map((r) => ({ sheet: 'Sales', row: r._row, key: `${r.period} · ${r.product_id}`, detail: `${r.units_sold} u × ${money(r.unit_price)} = ${money(r.net_sales)}; costo ${money(r.cost_of_goods_sold)}` }));
      const recExp = (dest) => cd.expenses.filter((r) => ms.has(r.period) && (!dest || accById[r.account_id].cost_destination === dest)).map((r) => ({ sheet: 'Expenses', row: r._row, key: `${r.period} · ${r.account_id}`, detail: `${accById[r.account_id].account_name}: ${money(r.amount)}` }));
      const last = i.months[i.months.length - 1];
      switch (measure) {
        case 'sales': case 'cogs': case 'gross': case 'units':
          L.sheets = ['Sales', 'Products', 'Categories'];
          {
            let pred = null;
            if (opts.product) { pred = (r) => r.product_id === opts.product; L.filter = `Producto ${opts.product} · ${prodById[opts.product].product_name}`; }
            else if (opts.category && opts.category !== 'all') { pred = (r) => prodById[r.product_id].category_id === opts.category; L.filter = `Categoría ${catById[opts.category].category_name}`; }
            L.records = recSales(pred);
            const rows = cd.sales.filter((r) => ms.has(r.period) && (!pred || pred(r)));
            const field = { sales: 'net_sales', cogs: 'cost_of_goods_sold', units: 'units_sold' }[measure];
            if (pred || measure === 'units') L.value = field ? rows.reduce((a, r) => a + r[field], 0) : rows.reduce((a, r) => a + r.net_sales - r.cost_of_goods_sold, 0);
            if (measure === 'units') { L.label = 'Unidades vendidas'; L.rule = 'Σ Sales.units_sold del periodo'; L.knowledge = 'knowledge/reconciliation_and_integrity.md I-15'; L.isCount = true; L.nature = i.monthly ? 'Flujo del mes' : 'Flujo: suma de los 12 meses'; }
          }
          break;
        case 'opex': L.sheets = ['Expenses', 'Expense_Accounts']; L.records = recExp('OPERATING_EXPENSE'); break;
        case 'conversion': L.sheets = ['Expenses', 'Expense_Accounts']; L.label = 'Costos de conversión de planta'; L.rule = 'Σ Expenses.amount con cost_destination = INVENTORY; entran al inventario y llegan a resultados por el costo de ventas'; L.knowledge = K_IS; L.value = income(sel).conversion; L.records = recExp('INVENTORY'); L.nature = i.monthly ? 'Flujo del mes' : 'Flujo: suma de los 12 meses'; break;
        case 'depreciation': case 'accDep': case 'ppeGross': case 'capex':
          L.sheets = ['Fixed_Assets'];
          L.records = model.schedules.assets.map(({ asset, s }) => {
            const idxs = i.months.map((p) => P.periodIndex(p));
            const dep = idxs.reduce((a, k) => a + (s.rows.get(k) || 0), 0);
            return { sheet: 'Fixed_Assets', row: asset._row, key: asset.asset_id, detail: `${asset.asset_name} (${asset.origin}, adquirido ${asset.acquisition_period}): costo ${money(asset.cost)}, residual ${money(asset.residual_value)}, vida ${asset.useful_life_months} meses desde ${asset.depreciation_start_period}; cuota ${money(s.fee)}; depreciación del periodo ${money(dep)}` };
          });
          break;
        case 'interest': case 'debtCurrent': case 'debtLongTerm': case 'loanDrawdowns': case 'loanRepayments':
          L.sheets = ['Debt'];
          L.records = model.schedules.loans.flatMap(({ loan, s }) => s.rows.filter((r) => ms.has(r.period)).map((r) => ({ sheet: 'Debt', row: loan._row, key: `${loan.loan_id} · pago ${r.k} · ${r.period}`, detail: `saldo inicial ${money(r.opening)} × ${(loan.annual_interest_rate * 100).toFixed(2)} % ÷ 12 → interés ${money(r.interest)}; amortización ${money(r.principal)}; saldo final ${money(r.closing)}` })));
          if (measure === 'debtCurrent') L.records = model.schedules.loans.flatMap(({ loan, s }) => s.rows.filter((r) => r.idx > P.periodIndex(last) && r.idx <= P.periodIndex(last) + 12).map((r) => ({ sheet: 'Debt', row: loan._row, key: `${loan.loan_id} · pago ${r.k} · ${r.period}`, detail: `capital programado ${money(r.principal)}` })));
          break;
        case 'tax': case 'taxPayable': case 'taxReceivable': case 'changeTax':
          L.sheets = ['Tax'];
          L.records = model.months.filter((m) => ms.has(m.period)).map((m) => ({ sheet: 'Tax', row: cd.tax[m.year]._row, key: m.period, detail: `tasa ${(m.tax.rate * 100).toFixed(2)} %; UAI acumulada ${money(m.tax.cumPretax)}; pérdida pendiente al inicio del ejercicio ${money(m.tax.lossCarryAtStart)}; ISR acumulado ${money(m.tax.cumTax)}; ISR del mes ${money(m.is.tax)}; pagado ${money(m.tax.taxPaid)}; posición ${money(m.tax.position)}` }));
          break;
        case 'ar': case 'inventory': case 'ap': case 'changeAR': case 'changeInventory': case 'changeAP':
          L.sheets = ['Working_Capital'];
          L.records = i.months.map((p) => { const w = cd.workingCapital[p]; return { sheet: 'Working_Capital', row: w._row, key: p, detail: `CxC ${money(w.accounts_receivable_closing)}; inventario ${money(w.inventory_closing)}; proveedores ${money(w.accounts_payable_closing)}; compras ${money(w.materials_purchases)}` }; });
          break;
        case 'capitalStock': case 'retainedEarnings': case 'dividendsPayable': case 'capitalContributions': case 'dividendsPaid':
          L.sheets = ['Equity_Events', 'Opening_Balance'];
          L.records = cd.equityEvents.filter((e) => P.periodIndex(e.period) <= P.periodIndex(last)).map((e) => ({ sheet: 'Equity_Events', row: e._row, key: `${e.event_id} · ${e.period}`, detail: `${e.event_type}: ${money(e.amount)} — ${e.description}` }));
          break;
        case 'cash': case 'closingCash': case 'openingCash': case 'netChange':
          L.sheets = ['Bank_Control (solo control)'];
          L.records = i.months.map((p) => { const b = cd.bank[p]; const m = model.months.find((x) => x.period === p); return { sheet: 'Bank_Control', row: b._row, key: p, detail: `derivado ${money(m.bs.cash)} · control bancario ${money(b.closing_bank_balance)} · diferencia ${money(m.recon.cashDifference)}` }; });
          L.control = 'El efectivo se deriva por el método indirecto; Bank_Control solo se usa como control independiente.';
          break;
        case 'deposits': L.sheets = ['Opening_Balance']; L.records = [{ sheet: 'Opening_Balance', row: cd.opening.byId['OB-DEPOSIT']._row, key: 'OB-DEPOSIT', detail: money(cd.opening.byId['OB-DEPOSIT'].amount) }]; break;
        default: break;
      }
      if (L.records && L.records.length > 400) { L.recordsTruncated = L.records.length; L.records = L.records.slice(0, 400); }
      return L;
    }

    return {
      MONTHS, GROUP_LABELS, INCOME_LINES, BALANCE_LINES, CASH_LINES, RATIO_GROUPS,
      years, info, has, prior, comparison, income, balance, cash, openingBalance, variation,
      incomeStatement, balanceStatement, cashStatement, productTable, categoryTable, monthlyByCategory,
      expenseTable, monthlyOpexByGroup, monthlySeries, annualSeries, ratios, rates, lineage,
      openingBS: model.openingBS,
    };
  }

  // light number formatting used only inside interpretation sentences
  function fx(v) { return v.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function fp(v) { return (v * 100).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' %'; }
  function fc(v) { return (v * 100).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function fd(v) { return v.toLocaleString('es-MX', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function money(c) { return (c < 0 ? '−$' : '$') + (Math.abs(c) / 100).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function sum(rows, k) { return rows.reduce((a, r) => a + (r[k] || 0), 0); }

  FIS.analysis = { createAnalysis, variation };
})(typeof globalThis !== 'undefined' ? globalThis : this);
