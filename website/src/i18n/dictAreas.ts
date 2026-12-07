// Danh sách câu cần dịch của từng khu vực từ điển (MT-015 GĐ2) – chỉ dùng trong test (dict.test.ts) và khi sinh từ điển,
// không nhập vào mã chạy trên web. Mỗi khu vực: các tệp giao diện (quét câu tx("…")) + nội dung lấy từ dữ liệu.
import { readFileSync } from "node:fs";
import { CSGT_SOURCE, GENERAL_LAWS, TOPIC_SOURCES, VEHICLE_CONTENT } from "@/content/vehicleBlindSpots";
import { GOLDEN_RULES, RULES_SOURCE } from "@/content/goldenRules";
import { ZONE_INFO } from "@/game/logic/blindZone";
import { MIRROR_SETUPS, PERSONS, VISION_VEHICLES } from "@/game/vision/specs";
import { HELMET_DOCS, HELMET_PARTS, HELMET_STD, HELMET_TYPES } from "@/content/helmet";
import { LABEL_ROUNDS, LABEL_SAMPLE } from "@/content/helmetLabels";
import { LAW36, type LawKey } from "@/content/law36";
import { judgeFit } from "@/helmet/HelmetFit";
import { localize, type Area, type Dict } from "./tx";
import diemMuEn from "./dict/en/diemMu";
import diemMuZh from "./dict/zh/diemMu";
import diemMuJa from "./dict/ja/diemMu";
import diemMuKo from "./dict/ko/diemMu";
import muEn from "./dict/en/muBaoHiem";
import muZh from "./dict/zh/muBaoHiem";
import muJa from "./dict/ja/muBaoHiem";
import muKo from "./dict/ko/muBaoHiem";

/** Gom mọi chuỗi mà localize() sẽ tra – cùng quy tắc bỏ qua khoá (id, source, …). */
function strings(v: unknown): string[] {
  const out: string[] = [];
  localize(v, (s) => {
    out.push(s);
    return s;
  });
  return out;
}

/** Câu viết thẳng trong tx("…") ở các tệp giao diện. */
function literals(files: readonly string[]): string[] {
  const out: string[] = [];
  for (const f of files) {
    const src = readFileSync(f, "utf8");
    for (const m of src.matchAll(/\btx\(\s*"((?:[^"\\]|\\.)*)"/g)) out.push(JSON.parse(`"${m[1]}"`));
  }
  return out;
}

/** Khoá mà lawRef() tra khi đổi "Điều 15, khoản 2, điểm b". */
const LAW_REF_KEYS = ["Điều {n}", "điều {n}", "khoản {n}", "điểm {x}"];
const lawLines = (keys: LawKey[]) => keys.flatMap((k) => LAW36[k].lines);

export interface AreaSpec {
  dicts: Record<"en" | "zh" | "ja" | "ko", Dict>;
  files: readonly string[];
  content: () => string[];
}

export const AREAS: Record<Area, AreaSpec> = {
  diemMu: {
    dicts: { en: diemMuEn, zh: diemMuZh, ja: diemMuJa, ko: diemMuKo },
    files: [
      "src/pages/Topic/BlindSpot.tsx",
      "src/components/BlindSpotExplorer.tsx",
      "src/pages/Topic/BlindSpotEasy.tsx",
      "src/pages/Topic/StoryScene.tsx",
      "src/pages/Topic/BlindSpotLab.tsx",
      "src/components/FrontZoneExplainer.tsx",
      "src/game/components/VehicleDiagram.tsx",
      "src/game/vision/figure.ts",
    ],
    content: () => [
      ...strings(VEHICLE_CONTENT),
      ...strings(GENERAL_LAWS),
      ...strings(GOLDEN_RULES.map(({ title, detail }) => ({ title, detail }))),
      ...Object.values(ZONE_INFO).map((z) => z.name),
      ...Object.values(MIRROR_SETUPS).map((m) => m.label),
      ...Object.values(PERSONS).map((p) => p.name),
      ...Object.values(VISION_VEHICLES).map((v) => v.name),
      ...[...TOPIC_SOURCES, RULES_SOURCE, CSGT_SOURCE].flatMap((x) => [x.name, ...(x.note ? [x.note] : [])]),
      ...LAW_REF_KEYS,
    ],
  },
  muBaoHiem: {
    dicts: { en: muEn, zh: muZh, ja: muJa, ko: muKo },
    files: ["src/pages/Topic/Helmet.tsx", "src/helmet/LabelCheck.tsx", "src/helmet/HelmetFit.tsx", "src/helmet/CrMark.tsx"],
    content: () => {
      const fits = [0, 1, 2, 3, 4].flatMap((v) => judgeFit({ brow: v, strap: v, chin: v }));
      const src = readFileSync("src/helmet/HelmetFit.tsx", "utf8");
      return [
        ...Object.values(HELMET_DOCS).flatMap((d) => [d, d.split(" – ")[0]]),
        ...Object.values(HELMET_STD).flatMap((e) => [e.ref, ...e.lines]),
        ...Object.values(HELMET_PARTS).map((p) => HELMET_STD[p.basis].lines.join(" ")),
        ...HELMET_STD.TCVN_3_1.lines.map((l) => l.replace(/^- /, "")),
        ...HELMET_TYPES.map((x) => x.name),
        ...Object.values(HELMET_PARTS).map((p) => p.name),
        ...["đỏ", "trắng", "xám", "xanh", "đen"].map((c) => `Vỏ màu ${c}`),
        ...fits.flatMap((r) => [r.t, r.d]),
        ...[...src.matchAll(/\{ v: \d, label: "([^"]+)" \}/g)].map((m) => m[1]),
        ...Object.values(LABEL_SAMPLE),
        ...LABEL_ROUNDS.flatMap((r) => [r.title, ...(r.overrideA ? [r.overrideA] : [])]),
        ...lawLines(["D33_K2", "D31_K3", "D34_K2_B", "D33_K4", "D33_K1_C"]),
        ...LAW_REF_KEYS,
      ];
    },
  },
};

/** Mọi câu khu vực cần dịch. */
export function requiredKeys(area: Area): string[] {
  const a = AREAS[area];
  return [...new Set([...a.content(), ...literals(a.files)])];
}
