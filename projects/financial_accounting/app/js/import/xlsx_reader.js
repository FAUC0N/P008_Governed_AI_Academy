/*
 * Financial Intelligence Studio — minimal, read-only XLSX reader.
 *
 * Reads an Office Open XML workbook (ZIP package) with no third-party code:
 * ZIP central directory parsing + the platform's DecompressionStream('deflate-raw')
 * + a small XML tokenizer. It returns raw cell values (text as written in the
 * package, never evaluated) and package findings (formulas, macros, external
 * links) so that the validator can reject unsafe workbooks (spec DC-01, AC-04).
 * No DOM dependency: works in the browser and in Node 18+.
 */
(function (root) {
  'use strict';
  const FIS = (root.FIS = root.FIS || {});

  const LIMITS = { maxFileBytes: 25 * 1024 * 1024, maxEntries: 2000, maxUncompressedBytes: 120 * 1024 * 1024 };

  class ReaderError extends Error {
    constructor(code, message) { super(message); this.code = code; }
  }

  // ---------------------------------------------------------------- ZIP --
  function u16(b, o) { return b[o] | (b[o + 1] << 8); }
  function u32(b, o) { return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0; }

  function readCentralDirectory(bytes) {
    if (bytes.length < 22) throw new ReaderError('FILE-NOT-XLSX', 'El archivo es demasiado pequeño para ser un libro XLSX.');
    if (!(bytes[0] === 0x50 && bytes[1] === 0x4b)) {
      const ole = bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0;
      throw new ReaderError('FILE-NOT-XLSX', ole
        ? 'El archivo es un documento de Office binario o protegido con contraseña (.xls o cifrado); se requiere un libro .xlsx sin cifrar.'
        : 'El archivo no es un paquete XLSX (ZIP) válido.');
    }
    let eocd = -1;
    const stop = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= stop; i--) {
      if (u32(bytes, i) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new ReaderError('FILE-CORRUPT', 'El paquete ZIP está dañado o incompleto (no se encontró el directorio central).');
    const count = u16(bytes, eocd + 10);
    const cdSize = u32(bytes, eocd + 12);
    const cdOffset = u32(bytes, eocd + 16);
    if (count === 0xffff || cdOffset === 0xffffffff) throw new ReaderError('FILE-UNSUPPORTED', 'Paquete ZIP64 no admitido.');
    if (count > LIMITS.maxEntries) throw new ReaderError('FILE-UNSUPPORTED', 'El paquete contiene demasiadas partes.');
    if (cdOffset + cdSize > bytes.length) throw new ReaderError('FILE-CORRUPT', 'El paquete ZIP está truncado.');
    const entries = new Map();
    let p = cdOffset;
    let total = 0;
    for (let i = 0; i < count; i++) {
      if (p + 46 > bytes.length || u32(bytes, p) !== 0x02014b50) throw new ReaderError('FILE-CORRUPT', 'Directorio central ZIP inválido.');
      const flags = u16(bytes, p + 8);
      const method = u16(bytes, p + 10);
      const csize = u32(bytes, p + 20);
      const usize = u32(bytes, p + 24);
      const nlen = u16(bytes, p + 28), xlen = u16(bytes, p + 30), clen = u16(bytes, p + 32);
      const local = u32(bytes, p + 42);
      const name = new TextDecoder('utf-8').decode(bytes.subarray(p + 46, p + 46 + nlen));
      if (flags & 0x1) throw new ReaderError('FILE-UNSUPPORTED', 'El libro está cifrado; no se admite.');
      if (csize === 0xffffffff || usize === 0xffffffff) throw new ReaderError('FILE-UNSUPPORTED', 'Paquete ZIP64 no admitido.');
      total += usize;
      if (total > LIMITS.maxUncompressedBytes) throw new ReaderError('FILE-UNSUPPORTED', 'El contenido descomprimido excede el límite de seguridad.');
      entries.set(name.replace(/^\//, ''), { name, method, csize, usize, local });
      p += 46 + nlen + xlen + clen;
    }
    return entries;
  }

  async function inflateRaw(data) {
    if (typeof DecompressionStream === 'undefined') {
      throw new ReaderError('ENV-UNSUPPORTED', 'Este navegador no ofrece DecompressionStream; use una versión reciente de Edge, Chrome, Firefox o Safari.');
    }
    const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    const buf = await new Response(stream).arrayBuffer();
    return new Uint8Array(buf);
  }

  async function extract(bytes, entry) {
    const p = entry.local;
    if (p + 30 > bytes.length || u32(bytes, p) !== 0x04034b50) throw new ReaderError('FILE-CORRUPT', `Encabezado local inválido en ${entry.name}.`);
    const start = p + 30 + u16(bytes, p + 26) + u16(bytes, p + 28);
    const data = bytes.subarray(start, start + entry.csize);
    if (data.length !== entry.csize) throw new ReaderError('FILE-CORRUPT', `La parte ${entry.name} está truncada.`);
    let out;
    if (entry.method === 0) out = data;
    else if (entry.method === 8) {
      try { out = await inflateRaw(data); } catch (e) {
        if (e instanceof ReaderError) throw e;
        throw new ReaderError('FILE-CORRUPT', `No se pudo descomprimir ${entry.name}: el archivo está dañado.`);
      }
    } else throw new ReaderError('FILE-UNSUPPORTED', `Método de compresión ${entry.method} no admitido (${entry.name}).`);
    if (out.length !== entry.usize) throw new ReaderError('FILE-CORRUPT', `Tamaño inesperado al descomprimir ${entry.name}.`);
    return out;
  }

  // ---------------------------------------------------------------- XML --
  const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
  function decodeEntities(s) {
    if (s.indexOf('&') < 0) return s;
    return s.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (all, e) => {
      if (e[0] === '#') {
        const cp = e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return Number.isFinite(cp) && cp <= 0x10ffff ? String.fromCodePoint(cp) : '';
      }
      return Object.prototype.hasOwnProperty.call(ENT, e) ? ENT[e] : all;
    });
  }

  /** Parse XML text into a light tree {name, attrs, children, text}. Namespace prefixes are stripped. */
  function parseXml(text) {
    const rootNode = { name: '#document', attrs: {}, children: [], text: '' };
    const stack = [rootNode];
    let i = 0;
    const len = text.length;
    const local = (n) => { const k = n.indexOf(':'); return k >= 0 ? n.slice(k + 1) : n; };
    while (i < len) {
      const lt = text.indexOf('<', i);
      if (lt < 0) { appendText(text.slice(i)); break; }
      if (lt > i) appendText(text.slice(i, lt));
      if (text.startsWith('<!--', lt)) { const e = text.indexOf('-->', lt + 4); if (e < 0) throw xmlErr(); i = e + 3; continue; }
      if (text.startsWith('<![CDATA[', lt)) { const e = text.indexOf(']]>', lt + 9); if (e < 0) throw xmlErr(); top().text += text.slice(lt + 9, e); i = e + 3; continue; }
      if (text.startsWith('<?', lt)) { const e = text.indexOf('?>', lt + 2); if (e < 0) throw xmlErr(); i = e + 2; continue; }
      if (text.startsWith('<!', lt)) { // DOCTYPE or declarations are not expected in XLSX parts
        throw new ReaderError('FILE-UNSUPPORTED', 'El paquete contiene declaraciones XML no admitidas (DOCTYPE).');
      }
      // find tag end respecting quotes
      let j = lt + 1, quote = null;
      for (; j < len; j++) {
        const ch = text[j];
        if (quote) { if (ch === quote) quote = null; }
        else if (ch === '"' || ch === "'") quote = ch;
        else if (ch === '>') break;
      }
      if (j >= len) throw xmlErr();
      const raw = text.slice(lt + 1, j);
      i = j + 1;
      if (raw[0] === '/') {
        const nm = local(raw.slice(1).trim());
        const node = stack.pop();
        if (!node || node.name !== nm) throw xmlErr();
        continue;
      }
      const selfClose = raw.endsWith('/');
      const body = selfClose ? raw.slice(0, -1) : raw;
      const nm = /^[^\s/]+/.exec(body);
      if (!nm) throw xmlErr();
      const node = { name: local(nm[0]), attrs: {}, children: [], text: '' };
      const attrRe = /([^\s=]+)\s*=\s*("([^"]*)"|'([^']*)')/g;
      let a;
      const rest = body.slice(nm[0].length);
      while ((a = attrRe.exec(rest))) node.attrs[local(a[1])] = decodeEntities(a[3] !== undefined ? a[3] : a[4]);
      top().children.push(node);
      if (!selfClose) stack.push(node);
    }
    if (stack.length !== 1) throw xmlErr();
    return rootNode;
    function top() { return stack[stack.length - 1]; }
    function appendText(t) { if (stack.length > 1) top().text += decodeEntities(t); }
    function xmlErr() { return new ReaderError('FILE-CORRUPT', 'Una parte XML del libro está mal formada.'); }
  }

  function child(node, name) { return node.children.find((c) => c.name === name) || null; }
  function children(node, name) { return node.children.filter((c) => c.name === name); }
  function allText(node, name) { // concatenate <t> descendants, skipping phonetic runs
    let s = '';
    (function walk(n) {
      for (const c of n.children) {
        if (c.name === 'rPh' || c.name === 'phoneticPr') continue;
        if (c.name === name) s += c.text; else walk(c);
      }
    })(node);
    return s;
  }

  // --------------------------------------------------------------- XLSX --
  function colIndex(ref) {
    const m = /^([A-Z]+)(\d+)$/.exec(ref || '');
    if (!m) return null;
    let n = 0;
    for (const ch of m[1]) n = n * 26 + (ch.charCodeAt(0) - 64);
    return { col: n - 1, row: parseInt(m[2], 10) };
  }

  function resolveTarget(base, target) {
    if (target.startsWith('/')) return target.slice(1);
    const parts = base.split('/'); parts.pop();
    for (const seg of target.split('/')) {
      if (seg === '..') parts.pop(); else if (seg !== '.') parts.push(seg);
    }
    return parts.join('/');
  }

  /**
   * Read a workbook from an ArrayBuffer/Uint8Array.
   * Returns { sheets: [{name, rows: [{rowNumber, cells: [cell|null]}]}], findings: {...} }
   * where cell = { type: 'string'|'number'|'boolean'|'error'|'date', raw: string, formula: bool, ref }.
   */
  async function readWorkbook(input) {
    const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
    if (bytes.length > LIMITS.maxFileBytes) throw new ReaderError('FILE-UNSUPPORTED', 'El archivo excede el tamaño máximo admitido (25 MB).');
    const entries = readCentralDirectory(bytes);
    const text = async (name) => {
      const e = entries.get(name);
      if (!e) return null;
      return new TextDecoder('utf-8').decode(await extract(bytes, e));
    };
    const findings = { formulaCells: [], macros: false, externalLinks: false, partNames: [...entries.keys()] };
    for (const name of entries.keys()) {
      if (/vbaProject\.bin$/i.test(name)) findings.macros = true;
      if (/^xl\/externalLinks\//i.test(name)) findings.externalLinks = true;
    }
    const ct = await text('[Content_Types].xml');
    if (ct === null) throw new ReaderError('FILE-NOT-XLSX', 'El paquete no contiene [Content_Types].xml: no es un libro de Excel.');
    if (/macroEnabled/i.test(ct)) findings.macros = true;
    const wbXml = await text('xl/workbook.xml');
    if (wbXml === null) throw new ReaderError('FILE-NOT-XLSX', 'El paquete no contiene xl/workbook.xml: no es un libro de Excel.');
    const relsXml = await text('xl/_rels/workbook.xml.rels');
    if (relsXml === null) throw new ReaderError('FILE-CORRUPT', 'Faltan las relaciones del libro (xl/_rels/workbook.xml.rels).');
    const wb = parseXml(wbXml);
    const rels = parseXml(relsXml);
    const relMap = new Map();
    const relRoot = child(rels, 'Relationships');
    if (!relRoot) throw new ReaderError('FILE-CORRUPT', 'Relaciones del libro inválidas.');
    for (const r of children(relRoot, 'Relationship')) {
      if (r.attrs.TargetMode === 'External') findings.externalLinks = true;
      relMap.set(r.attrs.Id, r.attrs);
    }
    const wbRoot = child(wb, 'workbook');
    if (!wbRoot) throw new ReaderError('FILE-CORRUPT', 'xl/workbook.xml no contiene un libro.');
    if (child(wbRoot, 'externalReferences')) findings.externalLinks = true;
    const sheetsNode = child(wbRoot, 'sheets');
    const date1904 = (child(wbRoot, 'workbookPr') || { attrs: {} }).attrs.date1904;
    findings.date1904 = date1904 === '1' || date1904 === 'true';

    let shared = [];
    const ssXml = await text('xl/sharedStrings.xml');
    if (ssXml !== null) {
      const sst = child(parseXml(ssXml), 'sst');
      if (sst) shared = children(sst, 'si').map((si) => allText(si, 't'));
    }

    const sheets = [];
    for (const s of sheetsNode ? children(sheetsNode, 'sheet') : []) {
      const rel = relMap.get(s.attrs.id);
      if (!rel) throw new ReaderError('FILE-CORRUPT', `La hoja ${s.attrs.name} no tiene relación válida.`);
      const path = resolveTarget('xl/workbook.xml', rel.Target);
      const xml = await text(path);
      if (xml === null) throw new ReaderError('FILE-CORRUPT', `Falta la parte de la hoja ${s.attrs.name} (${path}).`);
      sheets.push({ name: s.attrs.name, state: s.attrs.state || 'visible', rows: parseSheet(xml, shared, s.attrs.name, findings) });
    }
    return { sheets, findings };
  }

  function parseSheet(xml, shared, sheetName, findings) {
    const ws = child(parseXml(xml), 'worksheet');
    if (!ws) throw new ReaderError('FILE-CORRUPT', `La hoja ${sheetName} está mal formada.`);
    const data = child(ws, 'sheetData');
    const rows = [];
    if (!data) return rows;
    let lastRow = 0;
    for (const r of children(data, 'row')) {
      const rowNumber = r.attrs.r ? parseInt(r.attrs.r, 10) : lastRow + 1;
      lastRow = rowNumber;
      const cells = [];
      let pos = 0;
      for (const c of children(r, 'c')) {
        const ref = c.attrs.r;
        const ci = ref ? colIndex(ref) : null;
        const col = ci ? ci.col : pos;
        pos = col + 1;
        const fNode = child(c, 'f');
        const vNode = child(c, 'v');
        const t = c.attrs.t || 'n';
        let cell;
        if (t === 'inlineStr') {
          const is = child(c, 'is');
          cell = { type: 'string', raw: is ? allText(is, 't') : '' };
        } else if (t === 's') {
          const idx = vNode ? parseInt(vNode.text, 10) : NaN;
          if (!Number.isInteger(idx) || idx < 0 || idx >= shared.length) throw new ReaderError('FILE-CORRUPT', `Referencia de texto compartido inválida en ${sheetName}!${ref || ''}.`);
          cell = { type: 'string', raw: shared[idx] };
        } else if (t === 'str') {
          cell = { type: 'string', raw: vNode ? vNode.text : '' };
        } else if (t === 'b') {
          cell = { type: 'boolean', raw: vNode ? vNode.text : '' };
        } else if (t === 'e') {
          cell = { type: 'error', raw: vNode ? vNode.text : '#ERROR' };
        } else if (t === 'd') {
          cell = { type: 'date', raw: vNode ? vNode.text : '' };
        } else {
          if (!vNode && !fNode) continue; // styled empty cell
          cell = { type: 'number', raw: vNode ? vNode.text.trim() : '' };
        }
        cell.formula = !!fNode;
        cell.ref = ref || null;
        if (fNode) findings.formulaCells.push(`${sheetName}!${ref || '?'}`);
        cells[col] = cell;
      }
      rows.push({ rowNumber, cells });
    }
    return rows;
  }

  FIS.xlsx = { readWorkbook, ReaderError, LIMITS };
})(typeof globalThis !== 'undefined' ? globalThis : this);
