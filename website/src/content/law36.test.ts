// Trích đoạn luật trên web phải khớp NGUYÊN VĂN tệp Luật 36/2024/QH15 do nhóm dự án cung cấp
// (Doc/36_2024_QH15_444251.docx, nằm cùng repo). Thiếu tệp (ví dụ khi chỉ có thư mục website) thì bỏ qua.

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { strFromU8, unzipSync } from "three/examples/jsm/libs/fflate.module.js";
import { FEEDBACK } from "./feedback";
import { LAW36, type LawKey } from "./law36";
import { GENERAL_LAWS, VEHICLE_CONTENT } from "./vehicleBlindSpots";

const DOCX = resolve(__dirname, "../../../Doc/36_2024_QH15_444251.docx");

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const clean = (t: string) => t.normalize("NFC").replace(/\s+/g, " ").trim();

/** Các đoạn văn bản của tệp docx (đọc thẳng word/document.xml). */
function lawParagraphs(): string[] {
  const zip = unzipSync(new Uint8Array(readFileSync(DOCX)));
  const xml = strFromU8(zip["word/document.xml"]);
  return xml
    .split(/<w:p[ >]/)
    .slice(1)
    .map((p) => {
      let text = "";
      for (const m of p.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:(?:tab|br|cr)\b[^>]*\/>/g)) text += m[1] ?? " ";
      return clean(text.replace(/&(\w+);/g, (_, e: string) => ENTITIES[e] ?? `&${e};`));
    })
    .filter(Boolean);
}

describe.skipIf(!existsSync(DOCX))("trích đoạn Luật 36/2024/QH15", () => {
  const paras = existsSync(DOCX) ? lawParagraphs() : [];
  const found = (line: string) => paras.some((p) => p.includes(clean(line)));

  it("đọc được tệp luật", () => {
    expect(paras.length).toBeGreaterThan(900);
    expect(paras.some((p) => p.startsWith("Điều 16. Lùi xe"))).toBe(true);
  });

  it("mọi đoạn trong law36.ts có trong tệp gốc, đúng từng chữ", () => {
    for (const [key, law] of Object.entries(LAW36)) {
      for (const line of law.lines) expect(found(line), `${key}: ${line.slice(0, 60)}…`).toBe(true);
    }
  });

  it("điều, khoản ghi kèm khớp với vị trí của đoạn trích trong luật", () => {
    // Đoạn đầu của mỗi trích dẫn phải nằm sau tiêu đề "Điều N." tương ứng và trước điều kế tiếp
    for (const [key, law] of Object.entries(LAW36)) {
      const n = Number(law.article.replace("Điều ", ""));
      const start = paras.findIndex((p) => p.startsWith(`Điều ${n}. `));
      const end = paras.findIndex((p) => p.startsWith(`Điều ${n + 1}. `));
      const at = paras.findIndex((p, i) => i > start && p.includes(clean(law.lines[0])));
      expect(start, key).toBeGreaterThan(0);
      expect(at > start && at < end, key).toBe(true);
      const k = law.clause.match(/khoản (\d+)/)?.[1];
      expect(paras[at].startsWith(`${k}. `), `${key}: khoản ${k}`).toBe(true);
    }
  });

  it("trích đoạn của lời giải thích lỗi chế độ lái (feedback.json) cũng khớp nguyên văn", () => {
    for (const item of Object.values(FEEDBACK)) {
      const ex = item?.basis?.type === "law" ? item.basis.excerpt : null;
      if (ex) expect(found(ex), item?.code).toBe(true);
    }
  });
});

describe("căn cứ dùng trên trang điểm mù", () => {
  it("mọi khoá luật được dẫn đều có trong law36.ts", () => {
    const keys: LawKey[] = [...GENERAL_LAWS, ...Object.values(VEHICLE_CONTENT).flatMap((c) => c.laws)].map((l) => l.key);
    for (const k of keys) expect(LAW36[k], k).toBeDefined();
    // Mỗi loại xe dẫn ít nhất một quy định
    for (const c of Object.values(VEHICLE_CONTENT)) expect(c.laws.length, c.id).toBeGreaterThan(0);
  });
});
