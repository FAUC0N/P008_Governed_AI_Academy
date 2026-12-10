/*
 * Financial Intelligence Studio — diagnostic views: F07 Razones financieras, F08 TREMA y WACC, F09 Caso de negocio.
 */
(function (root) {
  'use strict';
  const FIS = (root.FIS = root.FIS || {});
  const F = FIS.fmt, U = FIS.ui, esc = F.esc;
  FIS.views = FIS.views || {};

  // ---------------------------------------------------------------- ratios --
  FIS.views.ratios = function (ctx) {
    const { A, sel } = ctx;
    const i = A.info(sel), cmp = A.comparison(sel);
    const R = A.ratios(sel);
    const P = cmp.flows ? A.ratios(cmp.flows) : null;
    const fmtInput = (x) => x.kind === 'days' ? (typeof x.value === 'number' && x.value > 29 && Number.isInteger(x.value) ? `${x.value}` : F.days(x.value)) : F.money(x.value);
    const item = (r) => {
      const p = P ? P.byId[r.id] : null;
      return `<article class="ratio${r.na ? ' is-na' : ''}">
        <div class="ratio-head"><h3>${esc(r.name)}</h3><div class="ratio-value">${r.na ? F.NA : F.byUnit(r.value, r.unit)}</div></div>
        <div class="ratio-meta"><span class="badge muted">Unidad: ${esc(r.unit === '×' ? 'veces (×)' : r.unit === '%' ? 'porcentaje' : 'días')}</span> <span class="badge muted">${esc(r.type)}</span></div>
        <div class="formula">${esc(r.formula)}</div>
        <dl class="inputs">${r.inputs.map((x) => `<div><dt>${esc(x.label)}</dt><dd>${x.value == null ? F.NA : fmtInput(x)}</dd></div>`).join('')}</dl>
        <p class="interp">${r.na ? `<strong>N/A:</strong> ${esc(r.naReason)}.` : esc(r.interpretation)}</p>
        <p class="small">${P ? `${esc(cmp.label)}: ${p.na ? `N/A (${esc(p.naReason)})` : F.byUnit(p.value, p.unit)}` : 'Periodo comparable: N/A'}</p>
      </article>`;
    };
    return U.title(`${i.label} · razones en sus unidades`, 'Razones financieras', 'Liquidez, endeudamiento y cobertura, rentabilidad, y actividad y capital de trabajo.', 'Datos sintéticos')
      + U.notice(`Convenciones (knowledge/financial_ratios.md): ${i.monthly ? '<strong>vista mensual</strong>: flujos del mes; ROA, ROE y rotaciones <strong>anualizadas ×12</strong>; días con base 30;' : '<strong>vista anual</strong>: flujos de los 12 meses, saldos de cierre de diciembre, año comercial de 360 días;'} las razones flujo/saldo usan saldo promedio (inicial + final) ÷ 2. Un denominador cero o no positivo cuando la razón exige base positiva produce <strong>N/A</strong> con su motivo. No se aplican umbrales de "bueno" o "malo": la interpretación describe el resultado.`)
      + `<div class="ratio-groups">${R.groups.map((g) => U.card(U.head(g.title, `${g.items.length} indicadores · ${esc(i.label)}`) + `<div class="ratio-list">${g.items.map(item).join('')}</div>`, 'ratio-card')).join('')}</div>`
      + U.source('Estado de resultados y balance derivados. Fórmulas: knowledge/financial_ratios.md');
  };

  // --------------------------------------------------------------- capital --
  FIS.views.capital = function (ctx) {
    const { A, sel } = ctx;
    const r = A.rates(sel.year);
    const all = A.years.map((y) => A.rates(y));
    const hi = A.years.indexOf(sel.year);
    const mini = (l, v) => `<div class="mini"><span>${l}</span><strong>${v}</strong></div>`;
    const evo = all.map((x) => U.row([String(x.year), F.pct(x.realReturn), F.pct(x.inflation), `<strong>${F.pct(x.trema)}</strong>`, F.pct(x.riskFree), F.num(x.beta, 2), F.pct(x.mrp), F.pct(x.ke), F.pct(x.kd), F.pct(x.kdNet), `${F.pct(x.wE)} / ${F.pct(x.wD)}`, `<strong>${F.pct(x.wacc)}</strong>`], x.year === sel.year ? 'current' : ''));
    return U.title(`Ejercicio ${sel.year} · tasas anuales${sel.month ? ` (vista mensual de ${A.MONTHS[sel.month - 1].toLowerCase()}: se presenta la tasa anual del ejercicio)` : ''}`, 'TREMA y WACC', 'Rendimiento mínimo exigido por los inversionistas y costo promedio del financiamiento: dos conceptos distintos con entradas distintas.', 'Supuestos sintéticos')
      + U.notice('Las tasas se calculan con los supuestos anuales del libro (TREMA_Assumptions y Market_Assumptions), con precisión completa; se muestran con dos decimales. Son de solo lectura: no hay edición de supuestos. No existe una desigualdad obligatoria entre TREMA y WACC; cualquier relación observada es consecuencia de los supuestos sintéticos.')
      + `<div class="grid2 equal">`
      + U.card(U.head('TREMA', 'Tasa de Rendimiento Mínima Aceptable')
        + `<div class="kpi-value rate">${F.pct(r.trema)}</div><div class="small">Tasa <strong>nominal anual efectiva</strong> ${sel.year} · equivalente mensual efectivo ${F.pct(r.tremaMonthly)} = (1 + TREMA)^(1/12) − 1</div><div class="divider"></div>`
        + mini('Rendimiento real exigido (r) · tasa real anual', F.pct(r.realReturn)) + mini('Inflación esperada (f) · anual', F.pct(r.inflation)) + mini('Término cruzado r × f', F.pct(r.realReturn * r.inflation))
        + `<div class="formula">TREMA = (1 + r) × (1 + f) − 1 = (1 + ${F.pctPlain(r.realReturn)}) × (1 + ${F.pctPlain(r.inflation)}) − 1 = ${F.pctPlain(r.trema)}</div>`
        + `<p class="small"><strong>Finalidad:</strong> tasa de corte fijada antes de evaluar una inversión: lo mínimo que exigen los inversionistas por el valor del dinero, la inflación y el riesgo. No se deriva de utilidades ni del ROE.</p>`
        + U.source(`TREMA_Assumptions, fila del ejercicio ${sel.year}. Método: knowledge/trema.md §2 (efecto Fisher)`))
      + U.card(U.head('WACC', 'Costo de capital promedio ponderado')
        + `<div class="kpi-value rate">${F.pct(r.wacc)}</div><div class="small">Tasa <strong>anual efectiva</strong>, nominal en pesos · ${sel.year} · equivalente mensual efectivo ${F.pct(r.waccMonthly)}</div><div class="divider"></div>`
        + mini('Costo del capital propio Ke (CAPM)', F.pct(r.ke)) + mini('Costo de la deuda antes de impuestos Kd', F.pct(r.kd)) + mini('Efecto fiscal Kd × T', `${F.MINUS}${F.pctPlain(r.taxShield)}`) + mini('Costo de la deuda después de impuestos Kd × (1 − T)', F.pct(r.kdNet))
        + `<div class="formula">Ke = Rf + β × PRM = ${F.pctPlain(r.riskFree)} + ${F.num(r.beta, 2)} × ${F.pctPlain(r.mrp)} = ${F.pctPlain(r.ke)}<br>WACC = wE × Ke + wD × Kd × (1 − T) = ${F.pctPlain(r.wE)} × ${F.pctPlain(r.ke)} + ${F.pctPlain(r.wD)} × ${F.pctPlain(r.kd)} × (1 − ${F.pctPlain(r.taxShieldRate)}) = ${F.pctPlain(r.wacc)}</div>`
        + `<p class="small"><strong>Finalidad:</strong> costo de oportunidad promedio de financiar la empresa con su estructura de capital objetivo. Kd es un supuesto de mercado para deuda nueva, no la tasa contractual de los préstamos.</p>`
        + U.source(`Market_Assumptions, fila del ejercicio ${sel.year}. Método: knowledge/wacc.md §1`))
      + `</div><div class="grid2 equal">`
      + U.card(U.head('Supuestos económicos del ejercicio', `Valores sintéticos del caso · ${sel.year}`)
        + mini('Tasa libre de riesgo (Rf)', F.pct(r.riskFree)) + mini('Beta apalancada del capital (β)', F.num(r.beta, 2)) + mini('Prima de riesgo de mercado (PRM)', F.pct(r.mrp)) + mini('Costo de la deuda antes de impuestos (Kd)', F.pct(r.kd)) + mini('Tasa del escudo fiscal (T, ISR)', F.pct(r.taxShieldRate)) + mini('Rendimiento real exigido', F.pct(r.realReturn)) + mini('Inflación esperada', F.pct(r.inflation)))
      + U.card(U.head('Estructura de capital objetivo', 'Pesos explícitos a valor de mercado conceptual; no saldos contables del balance')
        + `<div class="pillbar" role="img" aria-label="Capital propio ${F.pctPlain(r.wE)}, deuda ${F.pctPlain(r.wD)}"><span style="width:${r.wE * 100}%;background:${U.COLORS.blue}">${F.pctPlain(r.wE)}</span><span style="width:${r.wD * 100}%;background:${U.COLORS.gold}">${F.pctPlain(r.wD)}</span></div>`
        + `<div class="legend"><span><i class="dot" style="background:${U.COLORS.blue}"></i>Capital propio (wE)</span><span><i class="dot" style="background:${U.COLORS.gold}"></i>Deuda (wD)</span></div>`
        + mini('Suma de pesos', F.pct(r.wE + r.wD)) + mini('Aporte del capital wE × Ke', F.pct(r.wE * r.ke)) + mini('Aporte de la deuda wD × Kd × (1 − T)', F.pct(r.wD * r.kdNet))
        + `<p class="small">El caso adopta pesos objetivo para que el WACC no dependa de cifras calculadas por la aplicación (knowledge/wacc.md §2).</p>`)
      + `</div>`
      + U.card(U.head('Evolución de TREMA y WACC', 'Horizonte completo: cinco ejercicios 2022–2026 · tasas anuales · ejercicio seleccionado resaltado')
        + U.lineChart({ labels: A.years.map(String), highlight: hi, aria: 'TREMA y WACC anuales 2022 a 2026', tableHead: 'Ejercicio', series: [{ name: 'TREMA', color: U.COLORS.blue, values: all.map((x) => x.trema) }, { name: 'WACC', color: U.COLORS.teal, values: all.map((x) => x.wacc) }] })
        + U.table(['Ejercicio', 'r real', 'Inflación', 'TREMA', 'Rf', 'β', 'PRM', 'Ke', 'Kd', 'Kd neto', 'wE / wD', 'WACC'], evo, { label: 'Componentes por ejercicio' }), 'full')
      + U.card(U.head('Diferencia entre TREMA y WACC', 'Se presentan juntas, se calculan por separado')
        + U.table(['', 'TREMA', 'WACC'], [U.row(['Pregunta', '¿Cuánto exigen como mínimo los inversionistas?', '¿Cuánto cuesta en promedio financiar la empresa?']), U.row(['Base', 'Rendimiento real exigido e inflación esperada', 'Ke (CAPM), Kd después de impuestos y pesos objetivo']), U.row(['Uso', 'Tasa de corte para aceptar inversiones', 'Costo de oportunidad del financiamiento']), U.row(['Convención', 'Nominal anual efectiva', 'Anual efectiva, nominal en pesos'])], { cls: 'textcells' }), 'full');
  };

  // ------------------------------------------------------------------ case --
  FIS.views.case = function (ctx) {
    const { cd, state, report, A } = ctx;
    const tab = state.caseTab || 'startup';
    const ob = A.openingBS;
    const products = cd.products, cats = cd.categories;
    const comp = cd.company;
    const fileName = cd.meta.fileName || 'Financial_Business_Case.xlsx';
    const CLS = { FIXED_ASSET: 'Activo fijo', INVENTORY: 'Inventario', PREOPERATING_EXPENSE: 'Gasto preoperativo', DEPOSIT: 'Depósito en garantía', EQUITY_CONTRIBUTION: 'Aportación de capital', LOAN_DRAWDOWN: 'Disposición de préstamo' };
    const isSource = (r) => r.classification === 'EQUITY_CONTRIBUTION' || r.classification === 'LOAN_DRAWDOWN';
    const uses = cd.startup.filter((r) => !isSource(r)), sources = cd.startup.filter(isSource);
    const sumF = (rows, f) => rows.reduce((a, r) => a + r[f], 0);
    const periodsSU = cd.startup.map((r) => r.period).sort();
    const tabs = [['startup', 'Gastos y fuentes de arranque'], ['opening', 'Balance de apertura'], ['data', 'Estructura del archivo y validación']];
    let body = '';
    if (tab === 'startup') {
      const r = (x) => U.row([`${esc(x.description)}<span class="sub">${esc(x.startup_item_id)}${x.related_id ? ' → ' + esc(x.related_id) : ''}</span>`, esc(x.period), esc(CLS[x.classification] || x.classification), F.money(x.amount), F.money(x.paid_amount), F.money(x.unpaid_amount)]);
      body = U.head('Usos: inversiones, inventario, gastos preoperativos y depósitos', 'Eventos anteriores a la apertura (Startup_Expenses)')
        + U.table(['Concepto', 'Periodo', 'Tratamiento', 'Monto', 'Pagado', 'Pendiente'], uses.map(r).concat([U.row(['Total de usos', '', '', F.money(sumF(uses, 'amount')), F.money(sumF(uses, 'paid_amount')), F.money(sumF(uses, 'unpaid_amount'))], 'total')]), { label: 'Usos de arranque' })
        + `<div class="divider"></div>` + U.head('Fuentes de financiamiento inicial', 'Aportaciones de los socios y crédito bancario')
        + U.table(['Concepto', 'Periodo', 'Tratamiento', 'Monto', 'Recibido', 'Pendiente'], sources.map(r).concat([U.row(['Total de fuentes', '', '', F.money(sumF(sources, 'amount')), F.money(sumF(sources, 'paid_amount')), F.money(sumF(sources, 'unpaid_amount'))], 'total')]), { label: 'Fuentes de arranque' })
        + `<p class="small">Efectivo de apertura = fuentes recibidas ${F.money(sumF(sources, 'paid_amount'))} − usos pagados ${F.money(sumF(uses, 'paid_amount'))} = <strong>${F.money(sumF(sources, 'paid_amount') - sumF(uses, 'paid_amount'))}</strong>. El inventario no pagado (${F.money(sumF(uses, 'unpaid_amount'))}) es el saldo de proveedores de apertura; los gastos preoperativos forman la pérdida acumulada inicial.</p>`
        + U.source('Startup_Expenses · related_id hacia Fixed_Assets, Debt y Equity_Events');
    } else if (tab === 'opening') {
      const SEC = { ASSET: 'Activo', LIABILITY: 'Pasivo', EQUITY: 'Capital contable' };
      const CL = { CURRENT: 'Circulante', NON_CURRENT: 'No circulante', EQUITY: 'Capital' };
      const rows = [];
      for (const sec of ['ASSET', 'LIABILITY', 'EQUITY']) {
        const ls = cd.opening.lines.filter((l) => l.section === sec);
        rows.push(U.group(SEC[sec], 4));
        rows.push(...ls.map((l) => U.row([`${esc(l.line_name)}<span class="sub">${esc(l.line_id)} · ${esc(l.derivation)}</span>`, CL[l.classification] || esc(l.classification), F.money(l.amount), ''])));
        rows.push(U.row([`Total ${SEC[sec].toLowerCase()}`, '', F.money(sumF(ls, 'amount')), ''], 'subtotal'));
      }
      const dif = ob.equationDifference;
      rows.push(U.row(['Activo − (pasivo + capital)', '', F.money(dif), U.statusBadge(dif === 0 ? 'PASS' : 'FAIL')], 'total'));
      body = U.head('Posición financiera inicial', 'Saldos al inicio de 2022-01 (cierre del "periodo cero")') + U.table(['Renglón', 'Clasificación', 'Saldo', 'I-01'], rows, { label: 'Balance de apertura' }) + U.source('Opening_Balance (derivada de Startup_Expenses; verificada por I-01, I-02 e I-03)');
    } else {
      const sheetRows = FIS.schema.sheets.map((s) => U.row([`<code>${esc(s.name)}</code>`, esc(s.purpose), esc(s.primary_key.join(', ')), F.int(cd.meta.sheetCounts[s.name])]));
      const prodRows = products.map((p) => U.row([`${esc(p.product_name)}<span class="sub">${esc(p.product_id)}</span>`, esc((cats.find((c) => c.category_id === p.category_id) || {}).category_name || p.category_id), esc(p.unit_of_measure), esc(p.launch_period)]));
      const allChecks = report.inputChecks.concat(report.financialChecks);
      body = U.head('Archivo de entrada', `${esc(fileName)} · esquema ${esc(cd.meta.schemaVersion)} · conjunto de datos ${esc(cd.meta.datasetVersion || 'N/A')}`)
        + `<p class="small">El libro se lee localmente en el navegador, solo valores (no se evalúan fórmulas) y no se modifica. Relaciones: Products → Categories; Sales → Products; Expenses → Expense_Accounts; Startup_Expenses → Fixed_Assets, Debt y Equity_Events; pagos de dividendos → su decreto.</p>`
        + U.table(['Hoja', 'Propósito', 'Llave primaria', 'Registros leídos'], sheetRows, { label: 'Estructura del archivo', cls: 'textcells' })
        + `<div class="divider"></div>` + U.head('Categorías y productos', `${cats.length} categorías · ${products.length} productos`)
        + U.table(['Producto', 'Categoría', 'Unidad', 'Lanzamiento'], prodRows, { label: 'Productos' })
        + `<div class="divider"></div>` + U.head('Resultado de la validación', `${allChecks.filter((c) => c.status === 'PASS').length} de ${allChecks.length} controles en PASS`)
        + U.table(['Control', 'Etapa', 'Descripción', 'Evaluaciones', 'Estado'], allChecks.map((c) => U.row([`<code>${esc(c.id)}</code>`, esc(c.stage), esc(c.title) + (c.note ? `<span class="sub">${esc(c.note)}</span>` : ''), c.evaluated != null ? F.int(c.evaluated) : '—', U.statusBadge(c.status)])), { label: 'Controles de validación', cls: 'textcells' })
        + (report.warnings.length ? `<details class="chartdata"><summary>${report.warnings.length} advertencia(s) de entrada</summary><ul class="plain">${report.warnings.map((w) => `<li>${esc(w.sheet || '')} ${esc(w.field || '')}: ${esc(w.message)}</li>`).join('')}</ul></details>` : '');
    }
    const companyRows = Object.entries(comp).map(([k, v]) => U.row([`<code>${esc(k)}</code>`, esc(v.value), esc(v.description)]));
    return U.title('Información fija del caso · no depende del periodo seleccionado', 'Caso de negocio', 'Origen, estructura y posición inicial del caso empresarial sintético usado por la aplicación.', 'Independiente del periodo')
      + U.notice(`<strong>Caso completamente sintético.</strong> ${esc(comp.company_name.value)} es una empresa ficticia (${esc((comp.industry || { value: '' }).value)}); sus productos, montos y tasas fueron creados para enseñar. Esta vista no se filtra por el selector de periodo.`)
      + `<div class="kpis">`
      + U.kpi('Horizonte de análisis', `${cd.horizon.periods.length} meses`, `${esc(cd.horizon.start)} a ${esc(cd.horizon.end)} · ${cd.horizon.years.length} ejercicios`)
      + U.kpi('Productos', F.int(products.length), `${cats.length} categorías`)
      + U.kpi('Activo de apertura', F.compact(ob.totalAssets), 'Saldo al inicio de 2022-01')
      + U.kpi('Eventos de arranque', F.int(cd.startup.length), `${esc(periodsSU[0])} a ${esc(periodsSU[periodsSU.length - 1])}`)
      + `</div>`
      + U.card(U.head('Información general de la empresa', 'Hoja Company') + U.table(['Parámetro', 'Valor', 'Descripción'], companyRows, { label: 'Parámetros de la empresa', cls: 'textcells' }), 'full')
      + `<div class="view-tabs" role="tablist" aria-label="Secciones del caso">${tabs.map(([id, t]) => `<button type="button" role="tab" id="tab-${id}" aria-selected="${tab === id}" aria-controls="casepanel" tabindex="${tab === id ? 0 : -1}" class="button ${tab === id ? 'active' : ''}" data-case="${id}">${t}</button>`).join('')}</div>`
      + `<section class="card" id="casepanel" role="tabpanel" aria-labelledby="tab-${tab}">${body}</section>`;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
