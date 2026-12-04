import { describe, expect, it } from "vitest";
import { applyCustomization, groupOfMaterial, PRESETS } from "./vrmCustomize";
import { evaluateVrmLicense } from "./vrmLicense";
import * as THREE from "three";

const PIXIV_SAMPLE = {
  metaVersion: "1",
  allowAntisocialOrHateUsage: false,
  allowRedistribution: true,
  authors: ["pixiv Inc."],
  avatarPermission: "everyone",
  commercialUsage: "corporation",
  creditNotation: "unnecessary",
  licenseUrl: "https://vrm.dev/licenses/1.0/",
  modification: "allowModificationRedistribution",
};

describe("Kiểm giấy phép VRM", () => {
  it("mẫu pixiv (VRM 1.0, cho mọi người, thương mại, sửa + phân phối lại) → dùng được", () => {
    const r = evaluateVrmLicense(PIXIV_SAMPLE);
    expect(r.verdict).toBe("dung-duoc");
    expect(r.version).toBe("1.0");
  });
  it("không cho phân phối lại → không dùng được (không đặt lên web)", () => {
    expect(evaluateVrmLicense({ ...PIXIV_SAMPLE, allowRedistribution: false }).verdict).toBe("khong-dung");
  });
  it("chỉ phi lợi nhuận cá nhân → cần chủ dự án xác nhận; yêu cầu ghi công → ghi tác giả", () => {
    const r = evaluateVrmLicense({ ...PIXIV_SAMPLE, commercialUsage: "personalNonProfit", creditNotation: "required" });
    expect(r.verdict).toBe("can-xac-nhan");
    expect(r.credit).toBe("pixiv Inc.");
  });
  it("VRM 0.x: CC_BY cho mọi người + thương mại → dùng được, phải ghi công; Redistribution_Prohibited → không", () => {
    const ok = evaluateVrmLicense({ allowedUserName: "Everyone", commercialUssageName: "Allow", licenseName: "CC_BY", author: "A" });
    expect(ok.verdict).toBe("dung-duoc");
    expect(ok.credit).toBe("A");
    expect(evaluateVrmLicense({ allowedUserName: "Everyone", commercialUssageName: "Allow", licenseName: "Redistribution_Prohibited" }).verdict).toBe(
      "khong-dung",
    );
  });
  it("không có metadata → không dùng được", () => {
    expect(evaluateVrmLicense(null).verdict).toBe("khong-dung");
  });
});

describe("Tuỳ chỉnh nhân vật VRM", () => {
  it("nhận nhóm vật liệu theo quy ước VRoid", () => {
    expect(groupOfMaterial("Hair_00_HAIR")).toBe("hair");
    expect(groupOfMaterial("HairBack_00_HAIR")).toBe("hair");
    expect(groupOfMaterial("EyeIris_00_EYE")).toBe("eye");
    expect(groupOfMaterial("Body_00_SKIN")).toBe("skin");
    expect(groupOfMaterial("Face_00_SKIN")).toBe("skin");
    expect(groupOfMaterial("Tops_01_CLOTH")).toBe("top");
    expect(groupOfMaterial("Bottoms_01_CLOTH")).toBe("bottom");
    expect(groupOfMaterial("Shoes_01_CLOTH")).toBe("shoes");
    expect(groupOfMaterial("EyeWhite_00_EYE")).toBeNull();
  });
  it("tô màu nhân với màu gốc và trả lại được màu gốc", () => {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: "#ffffff", name: "Bottoms_01_CLOTH" });
    g.add(new THREE.Mesh(new THREE.BoxGeometry(), mat));
    applyCustomization(g, PRESETS["nam-sinh"].c);
    expect(mat.color.getHexString()).toBe(new THREE.Color("#3A4A78").getHexString());
    applyCustomization(g, {});
    expect(mat.color.getHexString()).toBe("ffffff");
  });
});
