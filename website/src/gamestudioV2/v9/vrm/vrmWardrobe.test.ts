import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ORIGINAL_WARDROBE, WARDROBE_HAIR, wardrobeParts, wardrobePath, wardrobeProfile, type WardrobePart } from "./vrmWardrobe";

describe("Tủ đồ VRM Game Lab", () => {
  it("mũ thay lớp tóc đang chọn và khăn có thể đi cùng", () => {
    expect(wardrobeParts(ORIGINAL_WARDROBE)).toEqual([]);
    expect(wardrobeParts({ ...ORIGINAL_WARDROBE, hair: "bob", scarf: true })).toEqual(["bob", "scarf"]);
    expect(wardrobeParts({ ...ORIGINAL_WARDROBE, hair: "bob", scarf: true, helmet: true })).toEqual(["helmet", "scarf"]);
  });

  it("chỉ dùng cấu hình bind trên đúng avatar đã đo", () => {
    const pixiv = wardrobeProfile("/gs2/lab/vrm/VRM1_Constraint_Twist_Sample.vrm");
    const student = wardrobeProfile("/gs2/assets/vrm/CHAR-STUDENT-FEMALE-VRM-001.vrm");
    expect(pixiv?.version).toBe("1");
    expect(pixiv?.uniform).toBe(false);
    expect(student?.version).toBe("0");
    expect(wardrobeProfile("/other.vrm")).toBeUndefined();
    expect(wardrobeProfile(new ArrayBuffer(1))).toBeUndefined();
  });

  it("mỗi món là GLB đóng gói độc lập dưới 1 MB", () => {
    const assets: WardrobePart[] = ["helmet", "scarf", "trousers"];
    for (const hair of WARDROBE_HAIR) if (hair.id !== "original") assets.push(hair.id);
    for (const id of assets) {
      const bytes = readFileSync(resolve(__dirname, "../../../../public", wardrobePath(id).slice(1)));
      expect(bytes.toString("ascii", 0, 4), id).toBe("glTF");
      expect(bytes.readUInt32LE(8), id).toBe(bytes.length);
      expect(bytes.length, id).toBeLessThan(1_000_000);
      const json = JSON.parse(bytes.toString("utf8", 20, 20 + bytes.readUInt32LE(12)));
      expect(json.meshes.length, id).toBeGreaterThan(0);
      expect(json.buffers.every((buffer: { uri?: string }) => !buffer.uri), id).toBe(true);
      expect((json.images ?? []).every((image: { uri?: string; bufferView?: number }) => !image.uri && image.bufferView !== undefined), id).toBe(true);
    }
  });
});
