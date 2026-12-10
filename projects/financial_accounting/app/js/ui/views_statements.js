/*
 * Financial Intelligence Studio — statement views: F04 Estado de resultados, F05 Balance general,
 * F06 Estado de flujo de efectivo. Layouts and values come from the analysis model.
 */
(function (root) {
  'use strict';
  const FIS = (root.FIS = root.FIS || {});
  const F = FIS.fmt, U = FIS.ui, esc = F.esc;
  FIS.views = FIS.views || {};

  function lineLabel(l) { return l.kind === 'line' ? esc(l.label) : `<strong>${esc(l.label)}</strong>`; }
  function rowCls(l) { return l.kind === 'total' ? 'total' : l.kind === 'subtotal' ? 'subtotal' : 'subrow'; }

  // ---------------------------------------------------------------- income --
  FIS.views.income = function (ctx) {
    const { A, sel } = ctx;
    const i = A.info(sel);
    const st = A.incomeStatement(sel);
    const hasPrev = !!st.comparisonLabel;
    const head = ['Concepto', esc(i.shortLabel), '% ventas'].concat(hasPrev ? [esc(st.comparisonLabel), '% ventas', 'Variación $', 'Variación %'] : ['Periodo comparable']).concat(['Origen']);
    const rows = st.lines.map((l) => U.row([lineLabel(l), F.money(l.value), F.pct(l.pct)].concat(hasPrev ? [F.money(l.prev), F.pct(l.prevPct), F.signedMoney(l.abs), F.signedPct(l.rel)] : [F.NA]).concat([U.src(l.id, { label: l.label, st: 'income' })]), rowCls(l)));
    const ni = st.lines.find((l) => l.id === 'netIncome');
    const tax = st.lines.find((l) => l.id === 'tax');
    const notes = [];
    if (ni.value < 0) notes.push(`El periodo presenta <strong>pérdida neta</strong> de ${F.money(ni.value)} (signo negativo visible).`);
    if (tax.value < 0) notes.push(`El ISR del periodo es negativo (${F.money(tax.value)}): es una <strong>reversión</strong> del ISR acumulado del ejercicio por la convención de cálculo acumulado, no un ingreso operativo.`);
    return U.title(`${i.label} · MXN`, 'Estado de resultados', `${i.monthly ? 'Flujos del mes' : 'Flujos del ejercicio: suma de los 12 meses'}. Estructura derivada de ventas, costos, gastos, depreciación, intereses e ISR educativo.`, 'Datos sintéticos')
      + (hasPrev ? '' : U.notice(`Sin periodo comparable: ${i.monthly ? 'la comparación con el mismo mes del año anterior está disponible desde enero de 2023' : 'el ejercicio 2022 es el primero del horizonte'}. Los flujos no se comparan con la apertura.`))
      + notes.map((n) => U.notice(n, 'warn')).join('')
      + U.card(U.head('Estado de resultados', `MXN · ${esc(i.label)}${hasPrev ? ` comparado con ${esc(st.comparisonLabel)} (mismo periodo del año anterior)` : ''}. Las deducciones se muestran como importes positivos precedidos de (−); un importe negativo indica reversión o pérdida.`)
        + U.table(head, rows, { label: 'Estado de resultados', caption: 'Estado de resultados' })
        + U.source('Sales · Expenses (OPERATING_EXPENSE) · Fixed_Assets · Debt · Tax. Fórmulas: knowledge/financial_statements_and_periods.md §1.1 y §2'), 'full')
      + `<div class="grid2 equal">`
      + U.card(U.head('Datos complementarios', 'No son renglones adicionales del estado')
        + `<div class="mini"><span>Costos de conversión capitalizados en inventario</span><strong>${F.money(st.supplementary.conversion)}${U.src('conversion', { label: 'Costos de conversión' })}</strong></div>`
        + `<div class="mini"><span>Unidades vendidas</span><strong>${F.int(st.supplementary.units)}</strong></div>`
        + `<div class="mini"><span>Intereses pagados en el periodo (= devengados)</span><strong>${F.money(A.cash(sel).interestPaid)}</strong></div>`
        + `<div class="mini"><span>ISR pagado en el periodo</span><strong>${F.money(A.cash(sel).taxPaid)}${U.src('tax', { label: 'ISR' })}</strong></div>`)
      + U.card(U.head('Simplificaciones educativas declaradas', 'Límites del caso, no errores')
        + `<ul class="plain"><li>Sin IVA, PTU ni reserva legal; base fiscal igual a la contable.</li><li>ISR educativo acumulado con pérdida fiscal de apertura (gastos preoperativos); no es un modelo de la ley.</li><li>Depreciación de planta presentada como renglón de operación, no absorbida en el inventario.</li><li>Gastos de operación e intereses pagados en el mes en que se incurren.</li><li>Costo de ventas = costo estándar de las unidades vendidas, sin variaciones de costeo.</li></ul>`)
      + `</div>`;
  };

  // --------------------------------------------------------------- balance --
  FIS.views.balance = function (ctx) {
    const { A, sel } = ctx;
    const i = A.info(sel);
    const st = A.balanceStatement(sel);
    const hasPrev = !!st.comparisonLabel;
    const head = ['Concepto', `Cierre ${esc(i.shortLabel)}`].concat(hasPrev ? [`Cierre ${esc(st.comparisonLabel)}`, 'Variación $', 'Variación %'] : ['Cierre comparable']).concat(['Origen']);
    const n = head.length;
    const rows = st.lines.map((l) => l.group ? U.group(l.group, n) : U.row([lineLabel(l), F.money(l.value)].concat(hasPrev ? [F.money(l.prev), F.signedMoney(l.abs), F.signedPct(l.rel)] : [F.NA]).concat([U.src(l.id, { label: l.label, st: 'balance' })]), rowCls(l)));
    const eq = st.equation;
    const ok = eq.difference === 0;
    const bs = A.balance(sel);
    return U.title(`${i.label} · MXN`, 'Balance general', `Saldos ${esc(i.closingLabel)}${i.monthly ? '' : ' (cierre de diciembre; los saldos no se suman entre meses)'}.`, 'Datos sintéticos')
      + `<div class="kpis">`
      + U.kpi('Total de activos', F.compact(eq.assets), esc(i.closingLabel), U.src('totalAssets', { label: 'Total de activos', st: 'balance' }))
      + U.kpi('Total de pasivos', F.compact(bs.totalLiabilities), `${F.pct(eq.assets > 0 ? bs.totalLiabilities / eq.assets : null)} del activo`, U.src('totalLiabilities', { label: 'Total de pasivos', st: 'balance' }))
      + U.kpi('Capital contable', F.compact(bs.totalEquity), `${F.pct(eq.assets > 0 ? bs.totalEquity / eq.assets : null)} del activo`, U.src('totalEquity', { label: 'Capital contable', st: 'balance' }))
      + `<div class="card kpi check ${ok ? 'ok' : 'fail'}"><div class="kpi-label">Ecuación contable (I-04)</div><div class="kpi-value">${ok ? 'Cuadra' : 'No cuadra'}</div><div class="kpi-sub">Activo − (pasivo + capital) = <strong>${F.money(eq.difference)}</strong>, comparado en centavos enteros. ${U.statusBadge(ok ? 'PASS' : 'FAIL')}</div></div>`
      + `</div>`
      + (hasPrev ? '' : U.notice('Sin periodo comparable: la comparación con el mismo mes del año anterior está disponible desde enero de 2023.'))
      + (st.comparisonLabel === 'Apertura' ? U.notice('El ejercicio 2022 se compara con la <strong>posición de apertura</strong> (saldo al inicio de 2022-01), que es el cierre del "periodo cero".') : '')
      + U.card(U.head('Balance general', `MXN · saldos ${esc(i.closingLabel)}${hasPrev ? ` comparados con el cierre de ${esc(st.comparisonLabel)}` : ''}. Activos y pasivos como magnitudes positivas; la depreciación acumulada es cuenta complementaria (negativa).`)
        + U.table(head, rows, { label: 'Balance general', caption: 'Balance general' })
        + `<div class="eqline ${ok ? 'ok' : 'fail'}" role="status"><span>Verificación: Activo total ${F.money(eq.assets)} = Pasivo total + capital contable ${F.money(eq.liabilitiesEquity)}</span><strong>Diferencia ${F.money(eq.difference)} ${U.statusBadge(ok ? 'PASS' : 'FAIL')}</strong></div>`
        + U.source('Opening_Balance · Working_Capital · Fixed_Assets · Debt · Equity_Events · Tax · resultados derivados. Reglas: knowledge/financial_statements_and_periods.md §1.2–§1.3'), 'full')
      + U.card(U.head('Composición de los resultados acumulados', 'Total de resultados = resultados acumulados + resultado del ejercicio (I-06)')
        + `<div class="mini"><span>Resultados acumulados (saldo al 1 de enero − dividendos decretados en el ejercicio)</span><strong>${F.money(bs.retainedEarnings)}</strong></div>`
        + `<div class="mini"><span>Resultado del ejercicio (utilidad neta de enero ${i.monthly ? 'al mes de cierre' : 'a diciembre'})</span><strong>${F.money(bs.currentYearResult)}</strong></div>`
        + `<div class="mini"><span><strong>Total de resultados</strong></span><strong>${F.money(bs.retainedEarnings + bs.currentYearResult)}</strong></div>`, 'full');
  };

  // ------------------------------------------------------------------ cash --
  FIS.views.cash = function (ctx) {
    const { A, sel, model } = ctx;
    const i = A.info(sel);
    const st = A.cashStatement(sel);
    const hasPrev = !!st.comparisonLabel;
    const head = ['Concepto', esc(i.shortLabel)].concat(hasPrev ? [esc(st.comparisonLabel), 'Variación $'] : ['Periodo comparable']).concat(['Origen']);
    const n = head.length;
    const rows = st.lines.map((l) => l.group ? U.group(l.group, n) : U.row([lineLabel(l), F.money(l.value)].concat(hasPrev ? [F.money(l.prev), F.signedMoney(l.abs)] : [F.NA]).concat([U.src(l.id, { label: l.label, st: 'cash' })]), rowCls(l)));
    const rc = st.recon, d = st.direct;
    const okCash = rc.cashDifference === 0, okR = rc.receiptsDifference === 0, okP = rc.paymentsDifference === 0, okBS = st.balanceCash === st.lines.find((l) => l.id === 'closingCash').value;
    const allMonths = model.months;
    const matched = allMonths.filter((m) => m.recon.cashDifference === 0 && m.recon.receiptsDifference === 0 && m.recon.paymentsDifference === 0).length;
    const v = (x) => st.lines.find((l) => l.id === x).value;
    const recRows = [
      U.row(['Efectivo final derivado (método indirecto)', F.money(v('closingCash')), '']),
      U.row(['Saldo bancario final de control (Bank_Control)', F.money(rc.bankClosing), '']),
      U.row(['<strong>Diferencia de efectivo</strong>', `<strong>${F.money(rc.cashDifference)}</strong>`, U.statusBadge(okCash ? 'PASS' : 'FAIL')], 'total'),
      U.row(['Cobros por método directo (cobranza + créditos + aportaciones)', F.money(d.receipts), '']),
      U.row(['Depósitos según control bancario', F.money(rc.bankReceipts), '']),
      U.row(['Diferencia de cobros', F.money(rc.receiptsDifference), U.statusBadge(okR ? 'PASS' : 'FAIL')], 'subtotal'),
      U.row(['Pagos por método directo', F.money(d.payments), '']),
      U.row(['Retiros según control bancario', F.money(rc.bankPayments), '']),
      U.row(['Diferencia de pagos', F.money(rc.paymentsDifference), U.statusBadge(okP ? 'PASS' : 'FAIL')], 'subtotal'),
      U.row(['Efectivo del estado de flujos = efectivo del balance', F.money(st.balanceCash), U.statusBadge(okBS ? 'PASS' : 'FAIL')]),
    ];
    const directRows = [
      ['Cobranza a clientes (CxC inicial + ventas − CxC final)', d.collections], ['Disposiciones de préstamos', d.loanDrawdowns], ['Aportaciones de capital', d.capitalContributions],
      ['Pagos a proveedores (saldo inicial + compras − saldo final)', -d.supplierPayments], ['Gastos pagados (operación y conversión de planta)', -d.expensesPaid], ['Intereses pagados', -d.interestPaid],
      ['Amortizaciones de capital', -d.loanRepayments], ['ISR pagado', -d.taxPaid], ['Adquisiciones de activo fijo', -d.capex], ['Dividendos pagados', -d.dividendsPaid],
    ].map(([a, b]) => U.row([a, F.money(b)]));
    directRows.push(U.row(['Flujo neto por método directo', F.money(d.receipts - d.payments)], 'total'));
    return U.title(`${i.label} · MXN`, 'Estado de flujo de efectivo', `Método indirecto. ${i.monthly ? 'Movimientos del mes.' : 'Movimientos: suma de los 12 meses; efectivo inicial y final son extremos del periodo, no sumas.'}`, 'Datos sintéticos')
      + `<div class="kpis">`
      + U.kpi('Efectivo inicial', F.compact(v('openingCash')), i.monthly ? 'Cierre del mes anterior' : 'Cierre de diciembre anterior (2022: apertura)', U.src('openingCash', { label: 'Efectivo inicial', st: 'cash' }))
      + U.kpi('Flujo de operación', F.compact(v('operating')), 'Incluye intereses pagados', U.src('operating', { label: 'Flujo de operación', st: 'cash' }))
      + U.kpi('Inversión + financiamiento', F.compact(v('investing') + v('financing')), `Inversión ${F.money(v('investing'))} · financiamiento ${F.money(v('financing'))}`)
      + U.kpi('Efectivo final', F.compact(v('closingCash')), `Variación neta ${F.money(v('netChange'))}`, U.src('closingCash', { label: 'Efectivo final', st: 'cash' }))
      + `</div>`
      + U.card(U.head('Flujo por actividad', `MXN · ${esc(i.label)}${hasPrev ? ` comparado con ${esc(st.comparisonLabel)}` : ' · sin periodo comparable'}`)
        + U.table(head, rows, { label: 'Estado de flujo de efectivo', caption: 'Estado de flujo de efectivo, método indirecto' })
        + `<p class="small">Complementarios: intereses pagados ${F.money(st.supplementary.interestPaid)} (dentro de operación) · ISR pagado ${F.money(st.supplementary.taxPaid)}.</p>`
        + U.source('Resultados derivados · Working_Capital · Fixed_Assets · Debt · Equity_Events · Tax. Reglas: knowledge/financial_statements_and_periods.md §1.4'), 'full')
      + U.card(U.head('Conciliación con el control bancario', `Ruta independiente (I-13) · ${esc(i.label)}`)
        + U.notice(`El control bancario <strong>no sustituye</strong> al estado derivado: solo se compara contra él. Meses conciliados sin diferencia en el horizonte: <strong>${matched} de ${allMonths.length}</strong>.`, matched === allMonths.length ? 'ok' : 'fail')
        + U.table(['Concepto', 'Importe', 'Estado'], recRows, { label: 'Conciliación bancaria' })
        + `<details class="chartdata"><summary>Ver flujo por método directo (control)</summary>${U.table(['Concepto', 'Importe'], directRows)}</details>`
        + U.source('Bank_Control (opening_bank_balance, total_receipts, total_payments, closing_bank_balance)'), 'full');
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
