/*
 * Financial Intelligence Studio — presentation state (spec AC-02 "Presentation State").
 * Holds the current valid case, the import lifecycle, the shared period selection,
 * the active view and local UI choices. It never holds or computes financial facts:
 * the case object carries the engine model and analysis created at import time.
 */
(function (root) {
  'use strict';
  const FIS = (root.FIS = root.FIS || {});

  function createStore(initial) {
    let state = Object.freeze(Object.assign({}, initial));
    const subs = new Set();
    return {
      get: () => state,
      /** Shallow, atomic update; subscribers are notified once per update. */
      set(patch) {
        state = Object.freeze(Object.assign({}, state, patch));
        for (const fn of subs) fn(state);
      },
      subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    };
  }

  const INITIAL = {
    status: 'empty',       // 'empty' | 'loading' | 'ready'
    current: null,         // { cd, model, A, report, fileName, loadedAt }
    loadingFile: null,
    rejection: null,       // { fileName, checks, issues, keptPrevious }
    view: 'dashboard',
    year: null,
    month: null,           // null = annual; 1..12
    category: 'all',       // local filter of the sales view
    caseTab: 'startup',
  };

  FIS.state = { createStore, INITIAL };
})(typeof globalThis !== 'undefined' ? globalThis : this);
