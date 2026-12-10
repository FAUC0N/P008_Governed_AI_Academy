#!/usr/bin/env node
/*
 * Financial Intelligence Studio — launch-path check in a real browser (Node 22+, no dependencies).
 *
 *   node app/tests/browser_check.js --browser "<path to msedge or chrome executable>" [--xlsx <workbook>] [--port 9333]
 *
 * Starts the given Chromium-based browser headless with a temporary profile, opens app/index.html through file://,
 * selects files through the real <input type="file"> (DevTools Protocol DOM.setFileInputFiles) and checks:
 * boot state, valid load, every view × representative periods, rejection with and without a previous case, replacement,
 * keyboard navigation, the lineage dialog, layout overflow at desktop and narrow widths, console errors and any
 * non-file network request. Negative variants are written to a temporary directory and removed afterwards.
 * Exit code 0 = all PASS, 1 = at least one FAIL.
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { pathToFileURL } = require('url');
const { Book } = require('./xlsx_variants.js');

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, arr) => (a.startsWith('--') ? acc.concat([[a.slice(2), arr[i + 1]]]) : acc), []));
const APP_URL = pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href;
const XLSX = path.resolve(args.xlsx || path.join(__dirname, '..', '..', 'data', 'Financial_Business_Case.xlsx'));
const PORT = +(args.port || 9333);
if (!args.browser) { console.error('Indique --browser con la ruta del ejecutable de Edge o Chrome.'); process.exit(2); }
if (typeof WebSocket === 'undefined') { console.error('Se requiere Node 22 o posterior (WebSocket global).'); process.exit(2); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
function record(id, title, ok, detail) { results.push({ id, title, status: ok ? 'PASS' : 'FAIL', detail: detail || '' }); }

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fis-check-'));
  const profile = path.join(tmp, 'profile');
  const browser = spawn(args.browser, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', 'about:blank'], { stdio: 'ignore' });
  let ws;
  try {
    // ---- connect
    let list;
    for (let i = 0; i < 50 && !list; i++) { try { list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); } catch { await sleep(200); } }
    if (!list) throw new Error('No se pudo conectar con el navegador.');
    const page = list.find((t) => t.type === 'page');
    ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
    let id = 0; const pending = new Map(); const events = [];
    ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } else events.push(d); };
    const send = (method, params) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params: params || {} })); });
    const js = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.text); return r.result.result.value; };
    const key = async (k, code, vk) => {
      await send('Input.dispatchKeyEvent', Object.assign({ type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk }, k === 'Enter' ? { text: '\r' } : {}));
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk });
      await sleep(150);
    };
    const viewport = (w, h) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 });
    const load = async (file) => {
      const doc = await send('DOM.getDocument', {});
      const q = await send('DOM.querySelector', { nodeId: doc.result.root.nodeId, selector: '#file' });
      await send('DOM.setFileInputFiles', { nodeId: q.result.nodeId, files: [file] });
      for (let i = 0; i < 60; i++) { await sleep(200); if (await js('FIS_APP.store.get().status') !== 'loading') break; }
      await sleep(150);
      return js(`(() => { const s = FIS_APP.store.get(); return { status: s.status, view: s.view, year: s.year, month: s.month, current: s.current && s.current.fileName, rejected: s.rejection && s.rejection.fileName, kept: s.rejection && s.rejection.keptPrevious, failed: s.rejection ? [...new Set(s.rejection.issues.filter(i => i.severity === 'error').map(i => i.check))] : [], panel: !!document.querySelector('.rejection'), navDisabled: document.querySelectorAll('#nav button:disabled').length, h1: (document.querySelector('#view h1') || {}).textContent }; })()`);
    };

    await send('Runtime.enable'); await send('Log.enable'); await send('Network.enable'); await send('Page.enable');
    await viewport(1280, 800);
    await send('Page.navigate', { url: APP_URL });
    await sleep(1500);

    // ---- boot
    const boot = await js(`({ fis: typeof FIS, nav: document.querySelectorAll('#nav button').length, disabled: document.querySelectorAll('#nav button:disabled').length, welcome: !!document.querySelector('.welcome') })`);
    record('B01', 'Arranque por file:// sin libro: navegación deshabilitada y bienvenida', boot.fis === 'object' && boot.nav === 9 && boot.disabled === 9 && boot.welcome, JSON.stringify(boot));

    // ---- negative variants (temporary files)
    const src = fs.readFileSync(XLSX);
    const v = (name, mutate) => { const b = new Book(src); mutate(b); const p = path.join(tmp, name); fs.writeFileSync(p, b.bytes()); return p; };
    const notXlsx = path.join(tmp, 'no_es_libro.xlsx'); fs.writeFileSync(notXlsx, 'texto plano');
    const noSales = v('sin_hoja_sales.xlsx', (b) => b.dropSheet('Sales'));
    const badFk = v('llave_foranea.xlsx', (b) => b.set('Products', 'category_id', 2, 'CAT-NOEXISTE'));
    const bank = v('control_bancario.xlsx', (b) => { const r = b.rowWhere('Bank_Control', 'period', '2024-07'); b.set('Bank_Control', 'total_receipts', r, Number(b.get('Bank_Control', 'total_receipts', r)) + 100); b.set('Bank_Control', 'total_payments', r, Number(b.get('Bank_Control', 'total_payments', r)) + 100); });

    let s = await load(notXlsx);
    record('B02', 'Archivo no XLSX sin caso previo: rechazo visible, sin cifras', s.status === 'empty' && s.panel && s.failed.includes('DC-FILE') && s.navDisabled === 9, JSON.stringify(s));
    s = await load(noSales);
    record('B03', 'Hoja ausente sin caso previo: rechazo DC-SHEETS', s.status === 'empty' && s.failed.includes('DC-SHEETS'), JSON.stringify(s.failed));

    // ---- valid load
    s = await load(XLSX);
    const header = await js(`document.getElementById('company').innerText`);
    record('B04', 'Libro válido: carga, dashboard del último ejercicio y controles PASS', s.status === 'ready' && s.view === 'dashboard' && s.year === 2026 && s.month === null && /PASS/.test(header) && !s.panel, `${s.h1} · ${header.split('\n').pop()}`);

    // ---- views × periods via the real controls
    const views = ['dashboard', 'sales', 'expenses', 'income', 'balance', 'cash', 'ratios', 'capital', 'case'];
    const bad = [];
    let n = 0;
    for (const sel of [{ y: 2026, m: '' }, { y: 2022, m: '1' }, { y: 2022, m: '' }, { y: 2024, m: '7' }, { y: 2025, m: '12' }]) {
      for (const view of views) {
        const r = await js(`(() => { document.querySelector('[data-go="${view}"]').click(); const y = document.getElementById('year'); if (!y.disabled) { y.value='${sel.y}'; y.dispatchEvent(new Event('change',{bubbles:true})); const m = document.getElementById('month'); m.value='${sel.m}'; m.dispatchEvent(new Event('change',{bubbles:true})); } const t = document.getElementById('view').innerText; return { h1: (document.querySelector('#view h1')||{}).textContent, bad: /NaN|undefined|Infinity|Por calcular/.test(t), fail: document.querySelectorAll('#view .badge.fail').length, overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth }; })()`);
        n++;
        if (!r.h1 || r.bad || r.fail || r.overflow) bad.push(`${view} ${sel.y}-${sel.m || 'A'} ${JSON.stringify(r)}`);
      }
    }
    record('B05', 'Nueve vistas × cinco periodos con los selectores reales: título, sin tokens inválidos, sin FAIL, sin desbordes (1280 px)', bad.length === 0, bad.length ? bad.slice(0, 3).join(' | ') : `${n} combinaciones`);

    // ---- period persistence across views and local filter
    await js(`(() => { document.querySelector('[data-go="income"]').click(); const y = document.getElementById('year'); y.value='2024'; y.dispatchEvent(new Event('change',{bubbles:true})); const m = document.getElementById('month'); m.value='7'; m.dispatchEvent(new Event('change',{bubbles:true})); document.querySelector('[data-go="balance"]').click(); })()`);
    const persist = await js(`({ y: FIS_APP.store.get().year, m: FIS_APP.store.get().month, eyebrow: document.querySelector('#view .eyebrow').textContent })`);
    record('B06', 'El periodo seleccionado persiste al cambiar de vista', persist.y === 2024 && persist.m === 7, JSON.stringify(persist));
    await js(`document.querySelector('[data-go="sales"]').click()`);
    const filt = await js(`(() => { const c = document.querySelector('[data-action="category"]'); const opt = [...c.options].find(o => o.value !== 'all'); c.value = opt.value; c.dispatchEvent(new Event('change',{bubbles:true})); return { cat: FIS_APP.store.get().category, kpi: document.querySelector('.kpi .value, .kpi strong') && document.querySelector('.kpi').innerText.split('\\n')[1], rows: document.querySelectorAll('table[aria-label], .tablewrap table')[1] ? 1 : 0, y: FIS_APP.store.get().year, m: FIS_APP.store.get().month }; })()`);
    record('B07', 'Filtro local de categoría en Ventas: cambia la selección sin alterar el periodo', filt.cat !== 'all' && filt.y === 2024 && filt.m === 7, JSON.stringify(filt));

    // ---- rejection after a valid case keeps the case and the selection
    await js(`FIS_APP.store.set({ view: 'balance', year: 2024, month: 3 })`);
    s = await load(badFk);
    record('B08', 'Libro inválido con caso cargado: se conserva el caso y el periodo; se informa el fallo', s.status === 'ready' && s.current && s.kept && s.failed.includes('DC-REFS') && s.view === 'balance' && s.year === 2024 && s.month === 3 && s.panel, JSON.stringify(s));
    s = await load(bank);
    record('B09', 'Control bancario alterado: rechazo en la etapa financiera (I-13), caso anterior conservado', s.status === 'ready' && s.kept && s.failed.includes('I-13'), JSON.stringify(s.failed));
    s = await load(XLSX);
    record('B10', 'Reemplazo por un libro válido: se limpia el aviso y se recalcula', s.status === 'ready' && !s.panel && s.view === 'dashboard', JSON.stringify({ view: s.view, panel: s.panel }));

    // ---- keyboard and lineage dialog
    await js(`[...document.querySelectorAll('#nav button')].find(b => b.dataset.go === 'balance').focus()`);
    await key('Enter', 'Enter', 13); await sleep(200);
    const kb = await js(`({ view: FIS_APP.store.get().view, focus: document.activeElement.id })`);
    record('B11', 'Teclado: Enter en la navegación cambia de vista y lleva el foco al título', kb.view === 'balance' && kb.focus === 'view-title', JSON.stringify(kb));
    await js(`document.querySelector('[data-lineage]').focus()`);
    const label = await js(`document.activeElement.getAttribute('aria-label')`);
    await key('Enter', 'Enter', 13); await sleep(250);
    const dlg = await js(`({ open: document.querySelector('dialog').open, text: document.querySelector('dialog').innerText.length })`);
    await key('Escape', 'Escape', 27); await sleep(200);
    const after = await js(`({ open: document.querySelector('dialog').open, focus: document.activeElement.getAttribute('aria-label') })`);
    record('B12', 'Diálogo de origen (ⓘ): abre con teclado, Escape cierra y devuelve el foco', dlg.open && dlg.text > 50 && !after.open && after.focus === label, `${label}`);
    await js(`FIS_APP.store.set({ view: 'case' })`); await sleep(150);
    await js(`document.querySelector('[role=tab][aria-selected=true]').focus()`);
    const tab0 = await js(`FIS_APP.store.get().caseTab`);
    await key('ArrowRight', 'ArrowRight', 39);
    const tab1 = await js(`({ tab: FIS_APP.store.get().caseTab, focus: document.activeElement.getAttribute('role') })`);
    record('B13', 'Pestañas del caso (F09): flechas cambian de pestaña y conservan el foco', tab1.tab !== tab0 && tab1.focus === 'tab', `${tab0} → ${tab1.tab}`);

    // ---- narrow layout
    await viewport(390, 844); await sleep(200);
    const narrow = [];
    for (const [y, m] of [[2026, null], [2024, 7], [2022, null], [2022, 1]]) for (const view of views) {
      const r = await js(`(() => { FIS_APP.store.set({ view: '${view}', year: ${y}, month: ${m} }); return document.documentElement.scrollWidth > document.documentElement.clientWidth; })()`);
      if (r) narrow.push(`${view} ${y}-${m || 'A'}`);
    }
    record('B14', 'Pantalla angosta (390 px): ninguna vista desborda la página (las tablas anchas se desplazan dentro de su contenedor)', narrow.length === 0, narrow.join(', ') || '9 vistas × 4 periodos');
    await viewport(1280, 800);

    // ---- console and network
    const exc = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.text);
    const cons = events.filter((e) => e.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(e.params.type)).map((e) => e.params.args.map((a) => a.value || a.description).join(' '));
    const logs = events.filter((e) => e.method === 'Log.entryAdded' && ['error', 'warning'].includes(e.params.entry.level)).map((e) => e.params.entry.text);
    const reqs = events.filter((e) => e.method === 'Network.requestWillBeSent').map((e) => e.params.request.url).filter((u) => !u.startsWith('file:') && !u.startsWith('data:'));
    record('B15', 'Sin excepciones ni errores/advertencias de consola', exc.length + cons.length + logs.length === 0, [...exc, ...cons, ...logs].slice(0, 3).join(' | '));
    record('B16', 'Sin solicitudes de red fuera de file:// (operación sin conexión)', reqs.length === 0, reqs.slice(0, 3).join(' | '));
    const ver = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json();
    console.log(`Navegador: ${ver.Browser} · entrada: app/index.html (file://)`);
  } catch (e) {
    record('B00', 'Ejecución del verificador', false, e && e.message ? e.message : String(e));
  } finally {
    try { if (ws) ws.close(); } catch { /* ignore */ }
    // Close the whole browser instance (all its processes) through the DevTools endpoint, then the launcher.
    try {
      const v = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json();
      const bws = new WebSocket(v.webSocketDebuggerUrl);
      await new Promise((r, j) => { bws.onopen = r; bws.onerror = j; });
      bws.send(JSON.stringify({ id: 1, method: 'Browser.close' }));
      await sleep(1500);
    } catch { /* already closed */ }
    browser.kill();
    await sleep(800);
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* profile may still be locked briefly */ }
  }
  const w = Math.max(...results.map((r) => r.title.length));
  for (const r of results) console.log(`${r.status.padEnd(4)}  ${r.id}  ${r.title.padEnd(w)}  ${r.detail}`);
  const failed = results.filter((r) => r.status !== 'PASS').length;
  console.log(`\n${results.length - failed}/${results.length} PASS${failed ? ` · ${failed} FAIL` : ''}`);
  process.exitCode = failed ? 1 : 0;
})();
