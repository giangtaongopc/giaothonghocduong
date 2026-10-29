// Đọc file Excel (.xlsx) thành bảng chữ – trang tính đầu tiên (trang "Nhập file" của kho đề thi đấu) hoặc mọi trang tính
// theo tên (kho căn cứ pháp lý: "Danh muc van ban", "Kho can cu").
// Không cần thư viện bảng tính: giải nén bằng fflate (đã có sẵn trong three.js) và đọc XML bằng biểu thức chính quy.
// SECURITY: chỉ đọc giá trị ô (không chạy công thức, không đọc macro); kết quả luôn là chuỗi, hiển thị dạng chữ thường.

import { strFromU8, unzipSync } from "three/examples/jsm/libs/fflate.module.js";

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decodeXml(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const code = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return ENTITIES[e] ?? m;
  });
}

/** Ghép mọi <t>…</t> trong một khối (bỏ phần phiên âm <rPh>). */
function textOf(xml: string): string {
  const noPhonetic = xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, "");
  let out = "";
  for (const m of noPhonetic.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>|<t(?:\s[^>]*)?\/>/g)) out += decodeXml(m[1] ?? "");
  return out;
}

/** "B" → 1, "AA" → 26 */
export function columnIndex(letters: string): number {
  let n = 0;
  for (const ch of letters.toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

function firstSheetPath(files: Record<string, Uint8Array>): string {
  const wb = files["xl/workbook.xml"] ? strFromU8(files["xl/workbook.xml"]) : "";
  const rels = files["xl/_rels/workbook.xml.rels"] ? strFromU8(files["xl/_rels/workbook.xml.rels"]) : "";
  const rid = wb.match(/<sheet\b[^>]*\br:id="([^"]+)"/)?.[1];
  if (rid) {
    const rel = [...rels.matchAll(/<Relationship\b[^>]*>/g)].map((m) => m[0]).find((r) => r.includes(`Id="${rid}"`));
    const target = rel?.match(/Target="([^"]+)"/)?.[1];
    if (target) {
      const path = target.startsWith("/") ? target.slice(1) : `xl/${target}`;
      if (files[path]) return path;
    }
  }
  const any = Object.keys(files).filter((k) => /^xl\/worksheets\/[^/]+\.xml$/.test(k)).sort();
  if (any.length === 0) throw new Error("xlsx_no_sheet");
  return any[0];
}

function unzipBook(data: Uint8Array): Record<string, Uint8Array> {
  try {
    return unzipSync(data);
  } catch {
    throw new Error("xlsx_invalid");
  }
}

function sharedStrings(files: Record<string, Uint8Array>): string[] {
  const shared: string[] = [];
  if (files["xl/sharedStrings.xml"]) {
    for (const m of strFromU8(files["xl/sharedStrings.xml"]).matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>|<si\b[^>]*\/>/g)) shared.push(textOf(m[1] ?? ""));
  }
  return shared;
}

/** Bảng chữ của một trang tính; mỗi dòng có đủ số cột (ô trống = ""), dòng i = dòng Excel i + 1. Bỏ dòng trống ở cuối. */
function sheetRows(sheet: string, shared: readonly string[]): string[][] {
  const rows: string[][] = [];
  for (const rm of sheet.matchAll(/<row\b([^>]*)>([\s\S]*?)<\/row>|<row\b([^>]*)\/>/g)) {
    const attrs = rm[1] ?? rm[3] ?? "";
    const r = Number(attrs.match(/\br="(\d+)"/)?.[1] ?? rows.length + 1) - 1;
    const cells: string[] = [];
    let next = 0;
    for (const cm of (rm[2] ?? "").matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const ca = cm[1];
      const ref = ca.match(/\br="([A-Z]+)\d+"/)?.[1];
      const col = ref ? columnIndex(ref) : next;
      next = col + 1;
      const type = ca.match(/\bt="(\w+)"/)?.[1] ?? "n";
      const body = cm[2] ?? "";
      const v = body.match(/<v>([\s\S]*?)<\/v>/)?.[1];
      let value = "";
      if (type === "s") value = shared[Number(v)] ?? "";
      else if (type === "inlineStr") value = textOf(body.match(/<is>([\s\S]*?)<\/is>/)?.[1] ?? "");
      else if (type === "b") value = v === "1" ? "TRUE" : v === "0" ? "FALSE" : "";
      else value = v !== undefined ? decodeXml(v) : "";
      while (cells.length < col) cells.push("");
      cells[col] = value;
    }
    while (rows.length < r) rows.push([]);
    rows[r] = cells;
  }
  const width = Math.max(0, ...rows.map((r) => r.length));
  const out = rows.map((r) => [...r, ...Array<string>(width - r.length).fill("")]);
  while (out.length > 0 && out[out.length - 1].every((c) => c.trim() === "")) out.pop();
  return out;
}

/** Bảng chữ của trang tính đầu tiên; mỗi dòng có đủ số cột (ô trống = ""). Bỏ dòng trống ở cuối. */
export function readXlsx(data: Uint8Array): string[][] {
  const files = unzipBook(data);
  return sheetRows(strFromU8(files[firstSheetPath(files)]), sharedStrings(files));
}

/** Mọi trang tính theo thứ tự trong sổ (tên + bảng chữ). Ô ngày định dạng Excel trả về số ngày (vd. "45658"). */
export function readXlsxSheets(data: Uint8Array): { name: string; rows: string[][] }[] {
  const files = unzipBook(data);
  const shared = sharedStrings(files);
  const wb = files["xl/workbook.xml"] ? strFromU8(files["xl/workbook.xml"]) : "";
  const rels = files["xl/_rels/workbook.xml.rels"] ? strFromU8(files["xl/_rels/workbook.xml.rels"]) : "";
  const relTargets = new Map<string, string>();
  for (const m of rels.matchAll(/<Relationship\b[^>]*>/g)) {
    const id = m[0].match(/\bId="([^"]+)"/)?.[1];
    const target = m[0].match(/\bTarget="([^"]+)"/)?.[1];
    if (id && target) relTargets.set(id, target.startsWith("/") ? target.slice(1) : `xl/${target}`);
  }
  const out: { name: string; rows: string[][] }[] = [];
  for (const m of wb.matchAll(/<sheet\b[^>]*>/g)) {
    const name = decodeXml(m[0].match(/\bname="([^"]*)"/)?.[1] ?? "");
    const rid = m[0].match(/\br:id="([^"]+)"/)?.[1];
    const path = rid ? relTargets.get(rid) : undefined;
    if (path && files[path]) out.push({ name, rows: sheetRows(strFromU8(files[path]), shared) });
  }
  if (out.length === 0) throw new Error("xlsx_no_sheet");
  return out;
}
