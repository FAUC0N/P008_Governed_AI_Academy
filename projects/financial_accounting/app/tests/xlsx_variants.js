/*
 * Test helper: builds variants of a workbook in memory (read ZIP, edit worksheet XML, write ZIP) for negative tests.
 * Node only, no dependencies. Never writes the source file; the caller decides where variants go, if anywhere.
 */
'use strict';
const zlib = require('zlib');
function assert(cond, msg) { if (!cond) throw new Error(msg); }

function unzip(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= 0; i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  const n = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const entries = new Map();
  for (let k = 0; k < n; k++) {
    const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20);
    const nl = buf.readUInt16LE(p + 28), el = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32);
    const off = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nl);
    const lnl = buf.readUInt16LE(off + 26), lel = buf.readUInt16LE(off + 28);
    const data = buf.subarray(off + 30 + lnl + lel, off + 30 + lnl + lel + csize);
    entries.set(name, method === 8 ? zlib.inflateRawSync(data) : Buffer.from(data));
    p += 46 + nl + el + cl;
  }
  return entries;
}
const CRC = (() => { const t = new Int32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[i] = c; } return t; })();
function crc32(b) { let c = -1; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; }
function zip(entries) {
  const locals = [], centrals = [];
  let offset = 0;
  for (const [name, raw] of entries) {
    const nameB = Buffer.from(name, 'utf8'), data = zlib.deflateRawSync(raw), crc = crc32(raw);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0, 6); lh.writeUInt16LE(8, 8);
    lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(data.length, 18); lh.writeUInt32LE(raw.length, 22); lh.writeUInt16LE(nameB.length, 26);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(8, 10);
    ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(data.length, 20); ch.writeUInt32LE(raw.length, 24); ch.writeUInt16LE(nameB.length, 28);
    ch.writeUInt32LE(offset, 42);
    locals.push(lh, nameB, data); centrals.push(ch, nameB);
    offset += 30 + nameB.length + data.length;
  }
  const cd = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.size, 8); end.writeUInt16LE(entries.size, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, end]);
}

// ------------------------------------------------- worksheet XML mutations --
const xmlEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const xmlUnesc = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
class Book {
  constructor(buf) { this.e = unzip(buf); }
  text(name) { return this.e.get(name).toString('utf8'); }
  put(name, s) { this.e.set(name, Buffer.from(s, 'utf8')); }
  sheetPath(sheet) {
    const wb = this.text('xl/workbook.xml'), rels = this.text('xl/_rels/workbook.xml.rels');
    const m = new RegExp(`<sheet [^>]*name="${sheet}"[^>]*r:id="([^"]+)"`).exec(wb);
    assert(m, `sheet ${sheet} not found`);
    const r = new RegExp(`<Relationship [^>]*Id="${m[1]}"[^>]*Target="([^"]+)"|<Relationship [^>]*Target="([^"]+)"[^>]*Id="${m[1]}"`).exec(rels);
    const t = (r[1] || r[2]).replace(/^\//, '');
    return t.startsWith('xl/') ? t : `xl/${t}`;
  }
  rows(sheet) {
    const xml = this.text(this.sheetPath(sheet));
    const out = [];
    for (const rm of xml.matchAll(/<row [^>]*r="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)) {
      const cells = {};
      for (const cm of rm[2].matchAll(/<c r="([A-Z]+)(\d+)"[^>]*?(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const inner = cm[3] || '';
        const t = /<t[^>]*>([\s\S]*?)<\/t>/.exec(inner), v = /<v>([\s\S]*?)<\/v>/.exec(inner);
        cells[cm[1]] = t ? xmlUnesc(t[1]) : v ? v[1] : '';
      }
      out.push({ r: +rm[1], cells });
    }
    return out;
  }
  col(sheet, header) {
    const h = this.rows(sheet)[0];
    const c = Object.keys(h.cells).find((k) => h.cells[k] === header);
    assert(c, `column ${header} not found in ${sheet}`);
    return c;
  }
  rowWhere(sheet, header, value) {
    const c = this.col(sheet, header);
    const r = this.rows(sheet).find((x) => x.r > 1 && x.cells[c] === String(value));
    assert(r, `row ${header}=${value} not found in ${sheet}`);
    return r.r;
  }
  get(sheet, header, row) { return this.rows(sheet).find((x) => x.r === row).cells[this.col(sheet, header)]; }
  setCell(sheet, ref, cellXmlBody, attrs) {
    const p = this.sheetPath(sheet);
    const xml = this.text(p);
    const re = new RegExp(`<c r="${ref}"([^>]*?)(?:/>|>[\\s\\S]*?</c>)`);
    const m = re.exec(xml);
    assert(m, `cell ${ref} not found in ${sheet}`);
    const style = /\ss="\d+"/.exec(m[1]);
    this.put(p, xml.replace(re, `<c r="${ref}"${style ? style[0] : ''}${attrs}>${cellXmlBody}</c>`));
  }
  set(sheet, header, row, value) {
    const ref = `${this.col(sheet, header)}${row}`;
    if (typeof value === 'number') this.setCell(sheet, ref, `<v>${value}</v>`, ' t="n"');
    else this.setCell(sheet, ref, `<is><t>${xmlEsc(value)}</t></is>`, ' t="inlineStr"');
  }
  formula(sheet, header, row, f, cached) { this.setCell(sheet, `${this.col(sheet, header)}${row}`, `<f>${f}</f><v>${cached}</v>`, ' t="n"'); }
  clear(sheet, header, row) { this.setCell(sheet, `${this.col(sheet, header)}${row}`, '', ''); }
  deleteRow(sheet, row) {
    const p = this.sheetPath(sheet);
    this.put(p, this.text(p).replace(new RegExp(`<row [^>]*r="${row}"[^>]*>[\\s\\S]*?</row>`), ''));
  }
  dropSheet(sheet) { this.put('xl/workbook.xml', this.text('xl/workbook.xml').replace(new RegExp(`<sheet [^>]*name="${sheet}"[^>]*/>`), '')); }
  bytes() { return new Uint8Array(zip(this.e)); }
}

module.exports = { Book, unzip, zip };
