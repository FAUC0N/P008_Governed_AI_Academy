/*
 * Financial Intelligence Studio — business views: F01 Dashboard, F02 Ventas y rentabilidad, F03 Costos y gastos.
 * Views read analysis results only; they never compute financial figures beyond display ratios of already
 * computed totals (shares, margins) supplied by the analysis model.
 */
(function (root) {
  'use strict';
  const FIS = (root.FIS = root.FIS || {});
  const F = FIS.fmt, U = FIS.ui, esc = F.esc;
  FIS.views = FIS.views || {};

  const CAT_COLORS = [U.COLORS.blue, U.COLORS.teal, U.COLORS.gold, U.COLORS.slate];

  function periodEyebrow(i) { return `${i.label} · MXN`; }
  function monthLabels(A) { return A.MONTHS.map((m) => m.slice(0, 3)); }

  // ------------------------------------------------------------- dashboard --
  FIS.views.dashboard = function (ctx) {
    const { A, sel } = ctx;
    const i = A.info(sel), cmp = A.comparison(sel);
    const is = A.income(sel), bs = A.balance(sel), cf = A.cash(sel);
    const pis = cmp.flows ? A.income(cmp.flows) : null;
    const pbs = cmp.stocks === 'opening' ? A.openingBS : cmp.stocks ? A.balance(cmp.stocks) : null;
    const r = A.rates(sel.year);
    const months = A.monthlySeries(sel.year);
    const cats = A.categoryTable(sel);
    const exp = A.expenseTable(sel);
    const pt = A.productTable(sel, 'all');
    const opexTop = exp.opex.rows.slice().sort((a, b) => b.amount - a.amount);
    const L = (m, label) => U.src(m, { label });

    return U.title(periodEyebrow(i), 'Dashboard ejecutivo', 'Desempeño comercial, costos, rentabilidad, efectivo y costo de capital del periodo seleccionado.', 'Datos sintéticos')
      + `<div class="kpis">`
      + U.kpi('Ventas netas', F.compact(is.sales), U.delta(is.sales, pis && pis.sales, cmp.label), L('sales', 'Ventas netas'))
      + U.kpi('Costo de ventas', F.compact(is.cogs), `${F.pct(is.sales > 0 ? is.cogs / is.sales : null)} de las ventas netas`, L('cogs', 'Costo de ventas'))
      + U.kpi('Utilidad bruta', F.compact(is.gross), U.delta(is.gross, pis && pis.gross, cmp.label), L('gross', 'Utilidad bruta'))
      + U.kpi('Margen bruto', F.pct(is.sales > 0 ? is.gross / is.sales : null), `${F.int(is.units)} unidades vendidas`)
      + `</div><div class="kpis">`
      + U.kpi('Gastos de operación', F.compact(is.opex), `${F.pct(is.sales > 0 ? is.opex / is.sales : null)} de las ventas · ${U.delta(is.opex, pis && pis.opex, cmp.label)}`, L('opex', 'Gastos de operación'))
      + U.kpi('Utilidad neta', F.compact(is.netIncome), U.delta(is.netIncome, pis && pis.netIncome, cmp.label), L('netIncome', 'Utilidad neta'))
      + U.kpi('Efectivo al cierre', F.compact(bs.cash), `Derivado; ${i.closingLabel}. Diferencia con control bancario: ${F.money(cf.recon.cashDifference)}`, L('cash', 'Efectivo al cierre'))
      + U.kpi('Utilidad de operación', F.compact(is.ebit), U.delta(is.ebit, pis && pis.ebit, cmp.label), L('ebit', 'Utilidad de operación'))
      + `</div>`
      + `<div class="grid2">`
      + U.card(U.head('Evolución de ventas y rentabilidad', `Ejercicio ${sel.year}, 12 meses · MXN${sel.month ? ' · mes seleccionado resaltado' : ''}`)
        + U.barChart({ labels: monthLabels(A), highlight: sel.month ? sel.month - 1 : null, fmt: F.moneyPlain, aria: `Ventas netas, utilidad bruta y utilidad neta mensuales de ${sel.year}`, tableHead: 'Mes',
          series: [{ name: 'Ventas netas', color: U.COLORS.blue, values: months.map((m) => m.is.sales) }, { name: 'Utilidad bruta', color: U.COLORS.teal, values: months.map((m) => m.is.gross) }, { name: 'Utilidad neta', color: U.COLORS.gold, values: months.map((m) => m.is.netIncome) }] })
        + `<button type="button" class="button" data-go="income">Ver estado de resultados →</button>`)
      + U.card(U.head('Participación por categoría', `% de las ventas netas · ${esc(i.label)}`)
        + cats.map((c, k) => U.bar(esc(c.name), c.sales, is.sales, CAT_COLORS[k % 4], `${F.pct(c.share)} · ${F.compact(c.sales)}`)).join('')
        + `<div class="divider"></div>`
        + `<div class="summaryline"><span>Gastos de operación</span><strong>${F.money(is.opex)}</strong></div>`
        + `<div class="summaryline"><span>Efectivo al cierre (derivado)</span><strong>${F.money(bs.cash)}</strong></div>`
        + `<div class="summaryline"><span>Efectivo al cierre comparable${cmp.stocksLabel ? ` (${esc(cmp.stocksLabel)})` : ''}</span><strong>${pbs ? F.money(pbs.cash) : F.NA}</strong></div>`
        + `<button type="button" class="button" data-go="sales">Ver ventas y rentabilidad →</button>`)
      + `</div>`
      + U.card(U.head('Ventas y utilidad por producto', `Detalle comercial · ${esc(i.label)} · todas las categorías`, `<button type="button" class="button" data-go="sales">Ver análisis →</button>`)
        + productTable(pt, null, false)
        + U.source('Sales · Products · Categories'), 'full')
      + `<div class="grid2 equal">`
      + U.card(U.head('Composición de gastos de operación', 'Importe del periodo y % de las ventas netas; excluye costos de conversión')
        + exp.groups.filter((g) => g.destination === 'OPERATING_EXPENSE').map((g) => U.bar(esc(g.label), g.amount, exp.opex.total, U.COLORS.gold, `${F.money(g.amount)} · ${F.pct(g.shareOfSales)} ventas`)).join('')
        + `<div class="divider"></div><p class="small">Principales cuentas</p>`
        + opexTop.slice(0, 5).map((x) => U.bar(esc(x.name), x.amount, opexTop[0].amount, '#c9a06e', `${F.money(x.amount)} · ${F.pct(x.shareOfSales)}`)).join('')
        + `<button type="button" class="button" data-go="expenses">Ver costos y gastos →</button>`)
      + U.card(U.head('Costo de capital y rendimiento requerido', `Tasas anuales del ejercicio ${sel.year}${sel.month ? ' (se muestran anuales también en la vista mensual)' : ''}`)
        + `<div class="mini"><span>TREMA · tasa nominal anual efectiva</span><strong class="big">${F.pct(r.trema)}</strong></div>`
        + `<div class="mini"><span>WACC · tasa anual efectiva</span><strong class="big">${F.pct(r.wacc)}</strong></div>`
        + `<div class="mini"><span>ROE del periodo${sel.month ? ' (anualizado)' : ''} — rendimiento contable, no exigido</span><strong>${F.pct(A.ratios(sel).byId.roe.value)}</strong></div>`
        + `<p class="source">TREMA y WACC se calculan con supuestos sintéticos de TREMA_Assumptions y Market_Assumptions; no se derivan de las utilidades de la empresa.</p>`
        + `<button type="button" class="button" data-go="capital">Ver metodología →</button> <button type="button" class="button" data-go="ratios">Ver razones →</button>`)
      + `</div>`;
  };

  // --------------------------------------------------------- product table --
  function productTable(pt, prev, filtered, ctx) {
    const head = ['Producto', 'Unidades', 'Ventas netas', 'Costo de ventas', 'Utilidad bruta', 'Margen bruto', '% ventas del negocio'];
    if (prev) head.push(`Ventas ${esc(prev.label)}`, 'Var. %');
    const rows = pt.rows.map((x) => {
      if (!x.launched) return U.row([`${esc(x.name)} <span class="badge muted">No lanzado · desde ${esc(x.launch)}</span>`, '—', '—', '—', '—', '—', '—'].concat(prev ? ['—', '—'] : []), 'inactive');
      const cells = [`${esc(x.name)}<span class="sub">${esc(x.id)} · ${esc(x.categoryName)}</span>`, F.int(x.units), F.money(x.sales) + (ctx ? U.src('sales', { label: `Ventas de ${x.name}`, product: x.id }) : ''), F.money(x.cogs), F.money(x.gross), F.pct(x.margin), F.pct(x.share)];
      if (prev) { const p = prev.byId[x.id]; const v = FIS.analysis.variation(x.sales, p ? p.sales : null); cells.push(p && p.launched ? F.money(p.sales) : F.NA, p && p.launched ? F.signedPct(v.rel) : F.NA); }
      return U.row(cells);
    });
    const t = pt.total;
    const tcells = [filtered ? 'Total de la selección' : 'Total', F.int(t.units), F.money(t.sales), F.money(t.cogs), F.money(t.gross), F.pct(t.margin), F.pct(t.share)];
    if (prev) { const v = FIS.analysis.variation(t.sales, prev.total.sales); tcells.push(F.money(prev.total.sales), F.signedPct(v.rel)); }
    rows.push(U.row(tcells, 'total'));
    return U.table(head, rows, { label: 'Tabla de productos', caption: 'Ventas, costo y margen por producto' });
  }

  // ----------------------------------------------------------------- sales --
  FIS.views.sales = function (ctx) {
    const { A, sel, state, cd } = ctx;
    const i = A.info(sel), cmp = A.comparison(sel);
    const is = A.income(sel), pis = cmp.flows ? A.income(cmp.flows) : null;
    const cat = cd.categories.some((c) => c.category_id === state.category) ? state.category : 'all';
    const cats = A.categoryTable(sel);
    const pt = A.productTable(sel, cat);
    const prevPt = cmp.flows ? A.productTable(cmp.flows, cat) : null;
    const prev = prevPt ? { label: cmp.label, total: prevPt.total, byId: Object.fromEntries(prevPt.rows.map((x) => [x.id, x])) } : null;
    const monthly = A.monthlyByCategory(sel.year, cat);
    const active = pt.rows.filter((x) => x.launched);
    const maxGross = Math.max(0, ...active.map((x) => x.gross));
    const catName = cat === 'all' ? 'Todas las categorías' : esc((cd.categories.find((c) => c.category_id === cat) || {}).category_name || cat);
    const filter = `<label class="filterlabel" for="category">Categoría <span class="muted">(filtro local)</span></label><select id="category" class="filter" data-action="category"><option value="all">Todas las categorías</option>${cd.categories.map((c) => `<option value="${esc(c.category_id)}" ${cat === c.category_id ? 'selected' : ''}>${esc(c.category_name)}</option>`).join('')}</select>`;

    return U.title(periodEyebrow(i), 'Ventas y rentabilidad', 'Unidades, ventas netas, costo de ventas, utilidad y margen bruto por producto y por categoría.', 'Datos sintéticos')
      + `<p class="scope">Indicadores del negocio completo (no los altera el filtro de categoría).</p>`
      + `<div class="kpis">`
      + U.kpi('Ventas netas', F.compact(is.sales), U.delta(is.sales, pis && pis.sales, cmp.label), U.src('sales', { label: 'Ventas netas' }))
      + U.kpi('Unidades vendidas', F.int(is.units), U.delta(is.units, pis && pis.units, cmp.label), U.src('units', { label: 'Unidades vendidas' }))
      + U.kpi('Utilidad bruta', F.compact(is.gross), U.delta(is.gross, pis && pis.gross, cmp.label), U.src('gross', { label: 'Utilidad bruta' }))
      + U.kpi('Margen bruto', F.pct(is.sales > 0 ? is.gross / is.sales : null), pis && pis.sales > 0 ? `${F.pct(pis.gross / pis.sales)} en ${esc(cmp.label)}` : 'Sin periodo comparable (N/A)')
      + `</div>`
      + `<div class="grid2">`
      + U.card(U.head('Participación por categoría', `Negocio completo · ${esc(i.label)}`)
        + U.table(['Categoría', 'Unidades', 'Ventas netas', 'Utilidad bruta', 'Margen'], cats.map((c) => U.row([esc(c.name), F.int(c.units), F.money(c.sales) + U.src('sales', { label: `Ventas ${c.name}`, category: c.id }), F.money(c.gross), F.pct(c.margin)])).concat([U.row(['Total', F.int(is.units), F.money(is.sales), F.money(is.gross), F.pct(is.sales > 0 ? is.gross / is.sales : null)], 'total')]), { label: 'Tabla por categoría' })
        + `<p class="small">% de las ventas netas del negocio</p>` + cats.map((c, k) => U.bar(esc(c.name), c.sales, is.sales, CAT_COLORS[k % 4], F.pct(c.share))).join(''))
      + U.card(U.head('Utilidad bruta por producto', `${catName} · ${esc(i.label)} · MXN`)
        + (active.length ? active.slice().sort((a, b) => b.gross - a.gross).map((x) => U.bar(esc(x.name), x.gross, maxGross, U.COLORS.teal, `${F.money(x.gross)} · margen ${F.pct(x.margin)}`)).join('') : '<p class="empty">No hay productos activos para esta selección en el periodo.</p>'))
      + `</div>`
      + U.card(U.head('Comportamiento de las ventas en el tiempo', `Ventas netas mensuales por categoría · ejercicio ${sel.year} (12 meses) · ${catName}${sel.month ? ' · mes seleccionado resaltado' : ''}`)
        + U.barChart({ labels: monthLabels(A), stacked: true, highlight: sel.month ? sel.month - 1 : null, fmt: F.moneyPlain, aria: `Ventas netas mensuales por categoría en ${sel.year}`, tableHead: 'Mes', series: monthly.series.map((s, k) => ({ name: s.name, color: CAT_COLORS[cd.categories.findIndex((c) => c.category_id === s.id) % 4], values: s.values })) }), 'full')
      + U.card(U.head('Detalle por producto', `${catName} · ${esc(i.label)}. El filtro afecta esta tabla, su total y las gráficas por producto y por mes.`, `<div class="filterbox">${filter}</div>`)
        + (pt.rows.length ? productTable(pt, prev, cat !== 'all', true) : '<p class="empty">La categoría seleccionada no tiene productos.</p>')
        + (cat !== 'all' ? `<p class="small">Total del negocio en el periodo (todas las categorías): ${F.money(is.sales)}; la selección representa ${F.pct(pt.total.share)}.</p>` : '')
        + U.source('Sales (ventas netas y costo estándar por periodo y producto) · Products · Categories'), 'full');
  };

  // -------------------------------------------------------------- expenses --
  FIS.views.expenses = function (ctx) {
    const { A, sel } = ctx;
    const i = A.info(sel), cmp = A.comparison(sel);
    const is = A.income(sel), pis = cmp.flows ? A.income(cmp.flows) : null;
    const ex = A.expenseTable(sel);
    const monthly = A.monthlyOpexByGroup(sel.year);
    const groupsOpex = ex.groups.filter((g) => g.destination === 'OPERATING_EXPENSE');
    const conv = ex.groups.find((g) => g.destination === 'INVENTORY');
    const hasPrev = !!cmp.flows;
    const head = ['Cuenta', 'Comportamiento', 'Importe', '% ventas netas', '% del grupo'].concat(hasPrev ? [`Importe ${esc(cmp.label)}`, 'Var. $', 'Var. %'] : []);
    const BEH = { FIXED: 'Fijo', VARIABLE: 'Variable', SEMI_VARIABLE: 'Semivariable' };
    const accRows = (rows, total) => rows.map((x) => U.row([`${esc(x.name)}<span class="sub">${esc(x.id)}</span>`, BEH[x.behaviour] || esc(x.behaviour), F.money(x.amount), F.pct(x.shareOfSales), F.pct(total > 0 ? x.amount / total : null)].concat(hasPrev ? [F.money(x.prev), F.signedMoney(x.abs), F.signedPct(x.rel)] : [])));
    const opexRows = [];
    for (const g of groupsOpex) {
      opexRows.push(U.group(g.label, head.length));
      opexRows.push(...accRows(ex.opex.rows.filter((r) => r.group === g.id), g.amount));
      opexRows.push(U.row([`Subtotal ${esc(g.label.toLowerCase())}`, '', F.money(g.amount), F.pct(g.shareOfSales), F.pct(ex.opex.total > 0 ? g.amount / ex.opex.total : null)].concat(hasPrev ? [F.money(g.prev), F.signedMoney(g.abs), F.signedPct(g.rel)] : []), 'subtotal'));
    }
    const vOpex = FIS.analysis.variation(ex.opex.total, ex.opex.prev);
    opexRows.push(U.row(['Total gastos de operación', '', F.money(ex.opex.total) + U.src('opex', { label: 'Gastos de operación' }), F.pct(ex.sales > 0 ? ex.opex.total / ex.sales : null), F.pct(1)].concat(hasPrev ? [F.money(ex.opex.prev), F.signedMoney(vOpex.abs), F.signedPct(vOpex.rel)] : []), 'total'));
    const convRows = accRows(ex.conversion.rows, ex.conversion.total);
    const vConv = FIS.analysis.variation(ex.conversion.total, ex.conversion.prev);
    convRows.push(U.row(['Total costos de conversión (a inventario)', '', F.money(ex.conversion.total) + U.src('conversion', { label: 'Costos de conversión' }), F.pct(ex.sales > 0 ? ex.conversion.total / ex.sales : null), F.pct(1)].concat(hasPrev ? [F.money(ex.conversion.prev), F.signedMoney(vConv.abs), F.signedPct(vConv.rel)] : []), 'total'));

    return U.title(periodEyebrow(i), 'Costos y gastos', 'Gastos de operación por cuenta y grupo, y costos de fabricación capitalizados en el inventario.', 'Datos sintéticos')
      + U.notice('<strong>Sin doble reconocimiento.</strong> Los costos de conversión de planta (cuentas con destino <em>INVENTORY</em>) se capitalizan en el inventario y llegan a resultados a través del costo de ventas. No se suman a los gastos de operación ni se restan otra vez de la utilidad bruta. La depreciación, los intereses y el ISR no forman parte de ninguna cuenta de gasto.')
      + `<div class="kpis">`
      + U.kpi('Gastos de operación', F.compact(is.opex), U.delta(is.opex, pis && pis.opex, cmp.label), U.src('opex', { label: 'Gastos de operación' }))
      + U.kpi('Gastos de operación / ventas', F.pct(is.sales > 0 ? is.opex / is.sales : null), pis && pis.sales > 0 ? `${F.pct(pis.opex / pis.sales)} en ${esc(cmp.label)}` : 'Sin periodo comparable (N/A)')
      + U.kpi('Costos de conversión de planta', F.compact(is.conversion), 'Destino: inventario (no es gasto del periodo)', U.src('conversion', { label: 'Costos de conversión' }))
      + U.kpi('Costo de ventas', F.compact(is.cogs), 'Reconocido en resultados (incluye la conversión absorbida)', U.src('cogs', { label: 'Costo de ventas' }))
      + `</div>`
      + `<div class="grid2">`
      + U.card(U.head('Gastos de operación mensuales por grupo', `Ejercicio ${sel.year} (12 meses) · MXN${sel.month ? ' · mes seleccionado resaltado' : ''}`)
        + U.barChart({ labels: monthLabels(A), stacked: true, highlight: sel.month ? sel.month - 1 : null, fmt: F.moneyPlain, aria: `Gastos de operación mensuales por grupo en ${sel.year}`, tableHead: 'Mes', series: monthly.series.map((s, k) => ({ name: s.name, color: [U.COLORS.gold, U.COLORS.blue, U.COLORS.slate][k], values: s.values })) }))
      + U.card(U.head('Composición del periodo', `${esc(i.label)} · grupos de reporte`)
        + groupsOpex.map((g) => U.bar(esc(g.label), g.amount, ex.opex.total, U.COLORS.gold, `${F.money(g.amount)} · ${F.pct(ex.opex.total > 0 ? g.amount / ex.opex.total : null)} del gasto`)).join('')
        + `<div class="divider"></div>`
        + U.bar(`${esc(conv.label)} <span class="muted">(a inventario)</span>`, conv.amount, Math.max(conv.amount, ex.opex.total), U.COLORS.teal, F.money(conv.amount))
        + `<p class="small">Gastos de operación = ${F.money(ex.opex.total)}; coincide con el renglón del estado de resultados (${F.money(is.opex)}).</p>`)
      + `</div>`
      + U.card(U.head('Gastos de operación por cuenta', `${esc(i.label)}${hasPrev ? ` · comparación con ${esc(cmp.label)}` : ' · sin periodo comparable'}`) + U.table(head, opexRows, { label: 'Gastos de operación por cuenta' }) + U.source('Expenses · Expense_Accounts (cost_destination = OPERATING_EXPENSE)'), 'full')
      + U.card(U.head('Costos de fabricación: conversión de planta', 'Se presentan por separado: forman parte del costo del inventario, no del gasto de operación') + U.table(head, convRows, { label: 'Costos de conversión de planta' }) + U.source('Expenses · Expense_Accounts (cost_destination = INVENTORY)'), 'full');
  };

  FIS.views._productTable = productTable;
})(typeof globalThis !== 'undefined' ? globalThis : this);
