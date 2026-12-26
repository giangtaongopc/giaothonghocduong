// Trích đoạn QCVN 68:2013/BGTVT, Sửa đổi 1:2015 và Nghị định 168/2024 (vehicleParts.ts) phải khớp NGUYÊN VĂN tệp do nhóm dự án cung cấp
// (Doc/*.docx chuyển từ .doc). Nghị định 151 là bản scan – chỉ kiểm có số trang. Thiếu tệp thì bỏ qua.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { cleanLawText as clean, lawParagraphs } from "../../scripts/law_docx.ts";
import { VEHICLE_STD, type VehicleDoc, type VehicleExcerpt } from "./vehicleParts";
import nd168 from "@/vanBanLuat/data/nghi-dinh-168-2024.json";
import type { VanBan } from "@/vanBanLuat/types";

const FILE: Partial<Record<VehicleDoc, string>> = {
  QCVN68: fileURLToPath(new URL("../../../Doc/QCVN68_2013_BGTVT_907882.docx", import.meta.url)),
  SD1_QCVN68: fileURLToPath(new URL("../../../Doc/66_2015_TT-BGTVT_296196.docx", import.meta.url)),
};

it("Nghị định 168: trích đúng bản đang áp dụng (đã ghép Nghị định 238/2026)", () => {
  const dieu = (nd168 as VanBan).chuong.flatMap((c) => c.dieu);
  for (const e of Object.values(VEHICLE_STD) as VehicleExcerpt[]) {
    if (e.doc !== "ND168") continue;
    const [so, khoan, diem] = e.ref.match(/Điều (\d+) khoản (\d+) điểm ([a-zđ])/)!.slice(1);
    const d = dieu.find((x) => x.so === so)!;
    expect(e.lines).toEqual([`Điều ${so}. ${d.ten}`, d.doan.find((x) => x.id === `${d.id}-khoan-${khoan}-diem-${diem.replace("đ", "dd")}`)!.t]);
  }
});

describe.skipIf(!Object.values(FILE).every((f) => existsSync(f!)))("QCVN 68 xe đạp điện – trích nguyên văn", () => {
  const paras = Object.fromEntries(Object.entries(FILE).map(([k, f]) => [k, existsSync(f!) ? lawParagraphs(f!) : []])) as Record<string, string[]>;
  for (const [key, e] of Object.entries(VEHICLE_STD) as [string, VehicleExcerpt][]) {
    if (!FILE[e.doc]) continue;
    it(key, () => {
      for (const l of e.lines)
        expect(
          paras[e.doc].some((p) => p.includes(clean(l))),
          `${key}: ${l.slice(0, 60)}`,
        ).toBe(true);
      const sec = e.ref.match(/mục ([\d.]+)/)?.[1];
      if (sec)
        expect(
          paras[e.doc].some((p) => p.replace(/^[“"]/, "").startsWith(`${sec}.`)),
          `${key}: có mục ${sec}`,
        ).toBe(true);
    });
  }
});

describe("căn cứ bản scan có số trang", () => {
  it("Nghị định 151", () => {
    for (const e of Object.values(VEHICLE_STD) as VehicleExcerpt[]) if (e.doc === "ND151") expect(e.page).toBeGreaterThan(0);
  });
});
