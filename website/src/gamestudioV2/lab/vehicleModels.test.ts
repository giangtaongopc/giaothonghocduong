import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { VEHICLE_MODELS, modelFiles } from "./vehicleModels";

const pub = (p: string) => resolve(__dirname, "../../../public", p.replace(/^\//, ""));
const glbJson = (file: string) => {
  const b = readFileSync(file);
  return JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString("utf8"));
};

describe("Sổ mô hình xe tải về", () => {
  it("id không trùng; CC-BY phải có tác giả + nguồn; NC không được ở trạng thái lên web", () => {
    expect(new Set(VEHICLE_MODELS.map((m) => m.id)).size).toBe(VEHICLE_MODELS.length);
    for (const m of VEHICLE_MODELS) {
      expect(m.author.length, m.id).toBeGreaterThan(1);
      expect(m.sourceUrl, m.id).toMatch(/^https:\/\/sketchfab\.com\//);
      if (m.license.includes("NC")) expect(m.status, m.id).toBe("khong-dung");
    }
  });
  it("mô hình đã lên web: có đủ 2 bậc, đúng dung lượng, giấy phép trong tệp khớp sổ, nén meshopt + WebP", () => {
    for (const m of VEHICLE_MODELS.filter((x) => x.status === "len-web")) {
      const f = modelFiles(m.id);
      for (const [tier, max] of [
        ["low", 3],
        ["high", 8],
      ] as const) {
        const file = pub(f[tier]);
        expect(existsSync(file), file).toBe(true);
        expect(statSync(file).size / 1048576, `${m.id} ${tier}`).toBeLessThanOrEqual(max);
        const j = glbJson(file);
        expect(String(j.asset?.extras?.license ?? ""), `${m.id} giữ giấy phép trong tệp`).toContain(m.license);
        const extensions = j.extensionsUsed ?? [];
        expect(extensions, `${m.id} ${tier}`).toContain("EXT_meshopt_compression");
        expect(extensions, `${m.id} ${tier}`).not.toContain("KHR_materials_pbrSpecularGlossiness");
        if (m.id === "xe-so-dream") {
          // Mẫu gốc dùng màu vật liệu và không có ảnh để nén.
          expect(j.textures ?? [], `${m.id} ${tier}`).toHaveLength(0);
        } else {
          expect(j.textures?.length ?? 0, `${m.id} ${tier}`).toBeGreaterThan(0);
          expect(extensions, `${m.id} ${tier}`).toContain("EXT_texture_webp");
        }
      }
    }
  });
});
