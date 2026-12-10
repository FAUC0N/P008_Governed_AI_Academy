/*
 * Financial Intelligence Studio — application shell and import lifecycle (spec FC-02, FC-03, UI-02, UI-05).
 * One event path: delegated listeners on the document route every UI action to the store.
 */
(function () {
  'use strict';
  const F = FIS.fmt, U = FIS.ui, esc = F.esc;

  const NAV = [
    ['dashboard', '▦', 'Dashboard ejecutivo', 'Inteligencia ejecutiva'],
    ['sales', '▤', 'Ventas y rentabilidad', ''],
    ['expenses', '▥', 'Costos y gastos', ''],
    ['income', '≡', 'Estado de resultados', 'Estados financieros'],
    ['balance', '◫', 'Balance general', ''],
    ['cash', '⇄', 'Flujo de efectivo', ''],
    ['ratios', '%', 'Razones financieras', 'Diagnóstico financiero'],
    ['capital', '◈', 'TREMA y WACC', ''],
    ['case', '▣', 'Caso de negocio', 'Información del caso'],
  ];
  const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

  const store = FIS.state.createStore(FIS.state.INITIAL);
  const $ = (id) => document.getElementById(id);
  let lastView = null, lastCaseId = null;

  // ------------------------------------------------------------- import --
  async function importFile(file) {
    const s = store.get();
    if (s.status === 'loading') return;
    store.set({ status: 'loading', loadingFile: file.name, rejection: null });
    announce(`Validando ${file.name}…`);
    let result;
    try {
      const bytes = /\.xlsx$/i.test(file.name) ? new Uint8Array(await file.arrayBuffer()) : new Uint8Array(0);
      result = await FIS.pipeline.processWorkbook(bytes, { fileName: file.name, fileSize: file.size, loadedAt: new Date().toISOString() });
      if (result.ok) Object.assign(result.current, { loadedAt: new Date(), id: Date.now() });
    } catch (e) {
      result = FIS.pipeline.reject('DC-FILE', 'Archivo', 'UNEXPECTED', `No se pudo leer el archivo: ${e && e.message ? e.message : e}`);
    }
    const prev = store.get().current;
    if (result.ok) {
      const years = result.current.cd.horizon.years;
      store.set({ status: 'ready', loadingFile: null, current: result.current, rejection: null, view: 'dashboard', year: years[years.length - 1], month: null, category: 'all', caseTab: 'startup' });
      announce(`Libro ${file.name} cargado y validado. Mostrando el dashboard del ejercicio ${years[years.length - 1]}.`);
    } else {
      store.set({ status: prev ? 'ready' : 'empty', loadingFile: null, rejection: { fileName: file.name, checks: result.checks, issues: result.issues, keptPrevious: prev ? prev.fileName : null } });
      announce(`El libro ${file.name} fue rechazado. ${prev ? 'Se conserva el caso anterior.' : ''}`);
    }
  }

  // ------------------------------------------------------------- render --
  function render() {
    const s = store.get();
    const ready = !!s.current;
    const busy = s.status === 'loading';
    // nav
    $('nav').innerHTML = NAV.map(([id, ico, name, grp]) => (grp ? `<div class="section-label" aria-hidden="true">${grp}</div>` : '')
      + `<button type="button" class="navbtn ${ready && id === s.view ? 'active' : ''}" data-go="${id}" ${ready && id === s.view ? 'aria-current="page"' : ''} ${ready ? '' : 'disabled'}><span class="navicon" aria-hidden="true">${ico}</span>${name}</button>`).join('');
    // header
    const cd = ready ? s.current.cd : null;
    $('company').innerHTML = ready
      ? `${esc(cd.meta.companyName)} <span class="badge synth">Caso sintético</span><small>${esc((cd.company.industry || { value: '' }).value)} · ${esc(s.current.fileName)} · ${validatedSummary(s.current.report)}</small>`
      : `Financial Intelligence Studio <small>Sin caso cargado · seleccione el libro Excel del caso</small>`;
    const ys = $('year'), ms = $('month');
    if (ready) {
      ys.innerHTML = cd.horizon.years.map((y) => `<option value="${y}" ${y === s.year ? 'selected' : ''}>${y}</option>`).join('');
      ms.innerHTML = `<option value="" ${s.month == null ? 'selected' : ''}>Anual (12 meses)</option>` + MONTHS.map((m, i) => `<option value="${i + 1}" ${s.month === i + 1 ? 'selected' : ''}>${m}</option>`).join('');
    } else { ys.innerHTML = '<option>—</option>'; ms.innerHTML = '<option>—</option>'; }
    const periodDisabled = !ready || busy || s.view === 'case';
    ys.disabled = periodDisabled; ms.disabled = periodDisabled;
    $('period-note').textContent = ready && s.view === 'case' ? 'No aplica a esta vista' : '';
    $('loadlabel').classList.toggle('disabled', busy);
    $('file').disabled = busy;
    $('loadtext').textContent = busy ? 'Validando…' : ready ? 'Cargar otro libro' : 'Cargar libro Excel';
    $('sidestatus').innerHTML = ready
      ? `Datos sintéticos · ${esc(cd.horizon.start)} a ${esc(cd.horizon.end)} · MXN<br>Archivo: ${esc(s.current.fileName)}<br>${validatedSummary(s.current.report)}<br>Procesamiento local, sin conexión`
      : 'Sin datos cargados<br>Procesamiento local, sin conexión';

    // content
    let html = '';
    if (s.rejection) html += rejectionPanel(s.rejection);
    if (busy) html += `<div class="loading" role="status"><span class="spinner" aria-hidden="true"></span>Leyendo y validando <strong>${esc(s.loadingFile)}</strong>: estructura, registros, referencias y conciliaciones financieras…</div>`;
    if (ready) {
      const ctx = { A: s.current.A, cd, model: s.current.model, report: s.current.report, sel: { year: s.year, month: s.month }, state: s };
      try { html += FIS.views[s.view](ctx); } catch (e) { html += U.notice(`No se pudo presentar la vista: ${esc(e.message)}`, 'fail'); console.error(e); }
      html += `<div class="foot">Financial Intelligence Studio · caso sintético educativo · todas las cifras se derivan del libro cargado (${esc(s.current.fileName)}); ninguna se captura ni se ajusta a mano. ${s.view !== 'case' ? 'Use ⓘ para ver el origen y la fórmula de una cifra.' : ''}</div>`;
    } else if (!busy) html += welcome(!!s.rejection);
    $('view').innerHTML = html;
    document.title = ready ? `${NAV.find((n) => n[0] === s.view)[2]} · Financial Intelligence Studio` : 'Financial Intelligence Studio';
    // focus management on view or case change
    const viewKey = ready ? s.view : null;
    const caseId = ready ? s.current.id : null;
    if (ready && (viewKey !== lastView || caseId !== lastCaseId)) { const h = $('view-title'); if (h) h.focus({ preventScroll: false }); window.scrollTo(0, 0); }
    else if (s.rejection && !ready) { const r = $('rejection-title'); if (r) r.focus(); }
    lastView = viewKey; lastCaseId = caseId;
  }

  function validatedSummary(report) {
    const all = report.inputChecks.concat(report.financialChecks);
    const pass = all.filter((c) => c.status === 'PASS').length;
    return `Validado: ${pass}/${all.length} controles PASS`;
  }

  function welcome(afterRejection) {
    return `<div class="welcome card">
      <div class="eyebrow">Bienvenida</div>
      <h1 tabindex="-1" id="view-title">Financial Intelligence Studio</h1>
      <p class="desc">Entorno de consulta y análisis financiero de un caso empresarial <strong>sintético</strong>: un fabricante ficticio de mobiliario metálico, cinco ejercicios (enero 2022 a diciembre 2026), cifras en pesos mexicanos.</p>
      <ol class="steps">
        <li>Seleccione el libro <code>Financial_Business_Case.xlsx</code> con el botón <strong>Cargar libro Excel</strong>.</li>
        <li>La aplicación lee el archivo <strong>en este navegador</strong> (no se envía a ningún servidor ni se modifica), valida su estructura y sus registros, deriva los estados financieros y concilia el efectivo con el control bancario.</li>
        <li>Si el libro es válido verá el dashboard del último ejercicio; si no, la lista de problemas encontrados.</li>
      </ol>
      <label class="button primary big" for="file">${afterRejection ? 'Seleccionar otro archivo' : 'Seleccionar archivo Excel (.xlsx)'}</label>
      <p class="small">No se requiere conexión a Internet ni la instalación de componentes adicionales.</p>
    </div>`;
  }

  function rejectionPanel(rej) {
    const failed = rej.checks.filter((c) => c.status === 'FAIL');
    const skipped = rej.checks.filter((c) => c.status === 'NOT_EXECUTED');
    const errs = rej.issues.filter((x) => x.severity === 'error');
    const cell = (v, money) => v == null ? '' : money && typeof v === 'number' ? F.money(v) : esc(String(v));
    const rows = errs.slice(0, 120).map((x) => U.row([`<code>${esc(x.check)}</code>`, esc(x.stage || ''), esc([x.sheet, x.row ? `fila ${x.row}` : '', x.field].filter(Boolean).join(' · ')), esc([x.key, x.period].filter(Boolean).join(' · ')), esc(x.message), cell(x.expected, x.money), cell(x.actual, x.money)]));
    return `<section class="card rejection" aria-labelledby="rejection-title">
      <h2 id="rejection-title" tabindex="-1">El libro «${esc(rej.fileName)}» fue rechazado</h2>
      <p>${rej.keptPrevious ? `Se conserva el caso válido anterior (<strong>${esc(rej.keptPrevious)}</strong>); las cifras visibles corresponden a ese archivo.` : 'No hay un caso válido cargado; no se presentan resultados.'} Ningún valor se corrigió ni se rellenó para forzar la validación.</p>
      <p><strong>Controles fallidos:</strong> ${failed.map((c) => `<code>${esc(c.id)}</code> ${esc(c.title)}`).join('; ') || '—'}.${skipped.length ? ` <span class="muted">No ejecutados por depender de los anteriores: ${skipped.map((c) => esc(c.id)).join(', ')}.</span>` : ''}</p>
      ${U.table(['Control', 'Etapa', 'Hoja / fila / campo', 'Clave / periodo', 'Detalle', 'Esperado', 'Obtenido'], rows, { label: 'Problemas encontrados', cls: 'textcells' })}
      ${errs.length > 120 ? `<p class="small">Se muestran 120 de ${errs.length} problemas.</p>` : ''}
      <div class="actions"><label class="button primary" for="file">Seleccionar otro archivo</label> <button type="button" class="button" data-action="dismiss">Cerrar aviso</button></div>
    </section>`;
  }

  // ------------------------------------------------------------ lineage --
  function openLineage(payload) {
    const s = store.get();
    if (!s.current) return;
    const sel = { year: s.year, month: s.month };
    const L = s.current.A.lineage(payload.m, sel, { product: payload.product, category: payload.category, statement: payload.st });
    const recs = L.records || [];
    const body = `<p class="small">${esc(L.period)}${L.nature ? ' · ' + esc(L.nature) : ''}${L.filter ? ' · ' + esc(L.filter) : ''}</p>
      ${L.value != null ? `<p class="lin-value">${L.isCount ? `${F.int(L.value)} unidades` : F.money(L.value)}</p>` : ''}
      <h3>Regla de cálculo</h3><div class="formula">${esc(L.rule || '—')}</div>
      ${L.knowledge ? `<p class="small">Autoridad: <code>${esc(L.knowledge)}</code></p>` : ''}
      ${L.components ? `<h3>Componentes</h3><ul class="plain">${L.components.map((c) => `<li>${esc(c.label)}: <strong>${F.money(c.value)}</strong></li>`).join('')}</ul>` : ''}
      ${L.control ? `<p class="notice">${esc(L.control)}</p>` : ''}
      <h3>Hojas de origen</h3><p>${L.sheets.length ? L.sheets.map((x) => `<code>${esc(x)}</code>`).join(' · ') : 'Derivado de otros renglones (ver componentes).'}</p>
      ${recs.length ? `<h3>Registros que contribuyen (${L.recordsTruncated || recs.length})</h3>${U.table(['Hoja · fila', 'Clave', 'Detalle'], recs.map((r) => U.row([`${esc(r.sheet)} · ${r.row}`, esc(r.key), esc(r.detail)])), { cls: 'textcells' })}${L.recordsTruncated ? `<p class="small">Se muestran 400 de ${L.recordsTruncated} registros.</p>` : ''}` : ''}`;
    $('lineage-title').textContent = `Origen: ${L.label || payload.label || payload.m}`;
    $('lineage-body').innerHTML = body;
    const dlg = $('lineage');
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    $('lineage-close').focus();
  }

  function announce(t) { $('live').textContent = t; }

  // ------------------------------------------------------------- events --
  function wire() {
    document.addEventListener('click', (e) => {
      const go = e.target.closest('[data-go]');
      if (go && !go.disabled) { store.set({ view: go.dataset.go }); return; }
      const c = e.target.closest('[data-case]');
      if (c) { store.set({ caseTab: c.dataset.case }); const b = document.querySelector(`[data-case="${c.dataset.case}"]`); if (b) b.focus(); return; }
      const lin = e.target.closest('[data-lineage]');
      if (lin) { try { openLineage(JSON.parse(lin.dataset.lineage)); } catch (err) { console.error(err); } return; }
      const act = e.target.closest('[data-action="dismiss"]');
      if (act) { store.set({ rejection: null }); return; }
    });
    document.addEventListener('change', (e) => {
      const t = e.target;
      if (t.id === 'file') { const f = t.files && t.files[0]; t.value = ''; if (f) importFile(f); return; }
      if (t.id === 'year') { store.set({ year: +t.value }); return; } // month is retained
      if (t.id === 'month') { store.set({ month: t.value ? +t.value : null }); return; }
      if (t.dataset.action === 'category') { store.set({ category: t.value }); const sel = $('category'); if (sel) sel.focus(); return; }
    });
    document.addEventListener('keydown', (e) => {
      const tab = e.target.closest && e.target.closest('[role="tab"]');
      if (tab && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const tabs = [...document.querySelectorAll('[role="tab"]')];
        const i = tabs.indexOf(tab);
        const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        store.set({ caseTab: next.dataset.case });
        const nb = document.querySelector(`[data-case="${next.dataset.case}"]`); if (nb) nb.focus();
        e.preventDefault();
      }
    });
    $('lineage-close').addEventListener('click', () => { const d = $('lineage'); if (d.close) d.close(); else d.removeAttribute('open'); });
  }

  store.subscribe(render);
  wire();
  if (typeof DecompressionStream === 'undefined') {
    $('view').innerHTML = U.notice('Este navegador no ofrece <code>DecompressionStream</code>, necesario para leer archivos .xlsx sin componentes externos. Use una versión reciente de Microsoft Edge, Google Chrome, Mozilla Firefox (113 o posterior) o Safari (16.4 o posterior).', 'fail');
  } else render();
  // test hook (no data exposure beyond the page)
  window.FIS_APP = { store, importFile };
})();
