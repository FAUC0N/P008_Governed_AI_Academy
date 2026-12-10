/*
 * Financial Intelligence Studio — import pipeline (no DOM).
 * Bytes → package reading and data contract (validator) → monthly model and integrity checks (engine) →
 * analysis API. Used by the browser shell (main.js) and by the Node test suite, so both exercise the same path.
 * Result: { ok:true, current } or { ok:false, checks, issues }. Never throws.
 */
(function (root) {
  'use strict';
  const FIS = root.FIS = root.FIS || {};

  function reject(id, stage, key, message) {
    return { ok: false, checks: [{ id, title: 'Lectura del archivo XLSX', stage, status: 'FAIL', errors: 1, warnings: 0 }], issues: [{ check: id, stage, severity: 'error', key, message }] };
  }

  async function processWorkbook(bytes, meta) {
    try {
      if (!/\.xlsx$/i.test(meta.fileName || '')) {
        return reject('DC-FILE', 'Archivo', 'FILE-TYPE', `El archivo "${meta.fileName}" no tiene extensión .xlsx. Seleccione el libro Financial_Business_Case.xlsx.`);
      }
      const imp = await FIS.validator.importWorkbook(bytes, meta);
      if (!imp.ok) return { ok: false, checks: imp.checks, issues: imp.issues };
      const run = FIS.engine.run(imp.caseData);
      const warnings = imp.issues.filter((x) => x.severity === 'warning');
      if (!run.ok) return { ok: false, checks: imp.checks.concat(run.checks), issues: run.issues.concat(warnings) };
      const A = FIS.analysis.createAnalysis(imp.caseData, run.model);
      return {
        ok: true,
        current: { cd: imp.caseData, model: run.model, A, fileName: meta.fileName, report: { inputChecks: imp.checks, financialChecks: run.checks, warnings } },
      };
    } catch (e) {
      return reject('DC-FILE', 'Archivo', 'UNEXPECTED', `Error inesperado al procesar el archivo: ${e && e.message ? e.message : e}`);
    }
  }

  FIS.pipeline = { processWorkbook, reject };
})(typeof globalThis !== 'undefined' ? globalThis : this);
