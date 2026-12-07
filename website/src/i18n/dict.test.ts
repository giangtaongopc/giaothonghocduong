// Từ điển theo câu (MT-015 GĐ2): mọi câu tiếng Việt trên trang Điểm mù phải có bản dịch ở cả 4 thứ tiếng, giữ nguyên
// chỗ điền {…} và thẻ <b>/<l>. Sửa một câu tiếng Việt mà quên sửa khoá trong từ điển thì test này báo.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CSGT_SOURCE, GENERAL_LAWS, TOPIC_SOURCES, VEHICLE_CONTENT } from "@/content/vehicleBlindSpots";
import { GOLDEN_RULES, RULES_SOURCE } from "@/content/goldenRules";
import { ZONE_INFO } from "@/game/logic/blindZone";
import { MIRROR_SETUPS, PERSONS, VISION_VEHICLES } from "@/game/vision/specs";
import { lawRef, localize } from "./tx";
import en from "./dict/en/diemMu";
import zh from "./dict/zh/diemMu";
import ja from "./dict/ja/diemMu";
import ko from "./dict/ko/diemMu";

const DICTS = { en, zh, ja, ko };
const tokens = (s: string) => (s.match(/\{\w+\}|<\/?\w>/g) ?? []).sort();

/** Gom mọi chuỗi mà localize() sẽ tra – cùng quy tắc bỏ qua khoá (id, source, …). */
function strings(v: unknown): string[] {
  const out: string[] = [];
  localize(v, (s) => {
    out.push(s);
    return s;
  });
  return out;
}

/** Câu viết thẳng trong tx("…") ở các tệp giao diện của trang. */
const FILES = [
  "src/pages/Topic/BlindSpot.tsx",
  "src/components/BlindSpotExplorer.tsx",
  "src/pages/Topic/BlindSpotEasy.tsx",
  "src/pages/Topic/StoryScene.tsx",
  "src/pages/Topic/BlindSpotLab.tsx",
  "src/components/FrontZoneExplainer.tsx",
  "src/game/components/VehicleDiagram.tsx",
  "src/game/vision/figure.ts",
];
function literals(): string[] {
  const out: string[] = [];
  for (const f of FILES) {
    const src = readFileSync(f, "utf8");
    for (const m of src.matchAll(/\btx\(\s*"((?:[^"\\]|\\.)*)"/g)) out.push(JSON.parse(`"${m[1]}"`));
  }
  return out;
}

describe("từ điển Điểm mù (diemMu)", () => {
  it("4 thứ tiếng có cùng bộ khoá, không câu dịch rỗng, giữ nguyên {…} và thẻ", () => {
    const keys = Object.keys(en).sort();
    for (const [lang, d] of Object.entries(DICTS)) {
      expect(Object.keys(d).sort(), lang).toEqual(keys);
      for (const [k, v] of Object.entries(d)) {
        expect(v.trim(), `${lang}: ${k}`).not.toBe("");
        expect(tokens(v), `${lang}: ${k}`).toEqual(tokens(k));
      }
    }
  });

  it("phủ hết nội dung xe, luật, nguyên tắc vàng, vùng mù, gương, người", () => {
    const all = [
      ...strings(VEHICLE_CONTENT),
      ...strings(GENERAL_LAWS),
      ...strings(GOLDEN_RULES.map(({ title, detail }) => ({ title, detail }))),
      ...Object.values(ZONE_INFO).map((z) => z.name),
      ...Object.values(MIRROR_SETUPS).map((m) => m.label),
      ...Object.values(PERSONS).map((p) => p.name),
      ...Object.values(VISION_VEHICLES).map((v) => v.name),
      ...[...TOPIC_SOURCES, RULES_SOURCE, CSGT_SOURCE].flatMap((x) => [x.name, ...(x.note ? [x.note] : [])]),
    ];
    const missing = [...new Set(all)].filter((s) => !(s in en));
    expect(missing).toEqual([]);
  });

  it('phủ hết câu tx("…") trong các tệp giao diện', () => {
    const missing = [...new Set(literals())].filter((s) => !(s in en));
    expect(missing).toEqual([]);
  });

  it("số hiệu điều luật dịch được, tiếng Việt giữ nguyên", () => {
    const tx = (k: string, v?: Record<string, string | number>) => (en[k] ?? k).replace(/\{(\w+)\}/g, (_, x: string) => String(v?.[x]));
    expect(lawRef("Điều 15", tx)).toBe("Article 15");
    expect(lawRef("khoản 4, điểm b", tx)).toBe("clause 4, point b");
    const vi = (k: string, v?: Record<string, string | number>) => k.replace(/\{(\w+)\}/g, (_, x: string) => String(v?.[x]));
    expect(lawRef("điều 34 khoản 2, điểm b", vi)).toBe("điều 34 khoản 2, điểm b");
  });
});
