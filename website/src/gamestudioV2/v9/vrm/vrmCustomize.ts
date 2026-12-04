import * as THREE from "three";

/**
 * Tuỳ chỉnh nhân vật VRM lúc chạy (không sửa tệp): tô màu theo NHÓM vật liệu theo quy ước đặt tên của VRoid Studio
 * (`Hair_00_HAIR`, `EyeIris_00_EYE`, `Body_00_SKIN`, `Face_00_SKIN`, `Tops_01_CLOTH`, `Bottoms_01_CLOTH`, `Shoes_01_CLOTH`…).
 * Màu NHÂN với texture gốc (MToon litFactor + shadeColorFactor) → vải trắng nhuộm được mọi màu; vải tối chỉ tối thêm.
 * Đồng phục thật (áo sơ mi, quần âu / váy xếp ly) phải dựng trong VRoid – tô màu chỉ để chỉnh tông.
 */
export const PART_GROUPS = ["hair", "eye", "skin", "top", "bottom", "shoes"] as const;
export type PartGroup = (typeof PART_GROUPS)[number];
export type Customization = Partial<Record<PartGroup, string>>;

export const PART_LABEL: Readonly<Record<PartGroup, string>> = { hair: "Tóc", eye: "Mắt", skin: "Da", top: "Áo", bottom: "Quần / váy", shoes: "Giày" };

export function groupOfMaterial(name: string): PartGroup | null {
  const n = name.toLowerCase();
  if (n.includes("hair")) return "hair";
  if (n.includes("eyeiris") || n.includes("iris")) return "eye";
  if (n.includes("_skin") || n.startsWith("body") || n.startsWith("face_")) return "skin";
  if (n.includes("tops") || n.includes("shirt")) return "top";
  if (n.includes("bottoms") || n.includes("skirt") || n.includes("pants")) return "bottom";
  if (n.includes("shoes")) return "shoes";
  return null;
}

/** Bộ màu gợi ý (nhân với texture). */
export const PRESETS: Readonly<Record<string, { label: string; c: Customization }>> = {
  goc: { label: "Màu gốc", c: {} },
  "nam-sinh": { label: "Đồng phục nam sinh", c: { hair: "#4A3A34", eye: "#7A5A48", skin: "#FFF1E6", top: "#FFFFFF", bottom: "#3A4A78", shoes: "#3A3A3A" } },
  "nu-sinh": { label: "Đồng phục nữ sinh", c: { hair: "#4A3A34", eye: "#7A5A48", skin: "#FFF1E6", top: "#FFFFFF", bottom: "#33406A", shoes: "#3A3A3A" } },
  "the-duc": { label: "Đồ thể dục", c: { top: "#E8F0FF", bottom: "#2B5DB8", shoes: "#FFFFFF" } },
};

const ORIG = "__gs2Orig";

type Tintable = THREE.Material & { color?: THREE.Color; shadeColorFactor?: THREE.Color; userData: Record<string, unknown> };

export function applyCustomization(root: THREE.Object3D, c: Customization): number {
  let n = 0;
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    for (const mat of (Array.isArray(m.material) ? m.material : [m.material]) as Tintable[]) {
      const g = groupOfMaterial(mat.name);
      if (!g || !mat.color) continue;
      const orig = (mat.userData[ORIG] ??= { color: mat.color.clone(), shade: mat.shadeColorFactor?.clone() }) as { color: THREE.Color; shade?: THREE.Color };
      const tint = c[g] ? new THREE.Color(c[g]) : null;
      mat.color.copy(orig.color);
      if (mat.shadeColorFactor && orig.shade) mat.shadeColorFactor.copy(orig.shade);
      if (tint) {
        mat.color.multiply(tint);
        mat.shadeColorFactor?.multiply(tint);
        n++;
      }
    }
  });
  return n;
}

/**
 * Giảm độ phân giải texture cho điện thoại (vẽ lại lên canvas): mọi ảnh cạnh > `max` thu về `max`.
 * Trả về bộ nhớ ước tính trước / sau (MB, RGBA + mipmap).
 */
export function downscaleTextures(root: THREE.Object3D, max: number): { before: number; after: number } {
  const seen = new Set<THREE.Texture>();
  let before = 0;
  let after = 0;
  const visit = (t: unknown) => {
    if (!(t instanceof THREE.Texture) || seen.has(t)) return;
    seen.add(t);
    const img = t.image as (CanvasImageSource & { width: number; height: number }) | undefined;
    if (!img?.width || !img.height) return;
    before += img.width * img.height * 4 * 1.33;
    const k = Math.min(1, max / Math.max(img.width, img.height));
    if (k >= 1 || typeof document === "undefined") {
      after += img.width * img.height * 4 * 1.33;
      return;
    }
    const cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.round(img.width * k));
    cv.height = Math.max(1, Math.round(img.height * k));
    cv.getContext("2d")!.drawImage(img, 0, 0, cv.width, cv.height);
    t.image = cv;
    t.needsUpdate = true;
    after += cv.width * cv.height * 4 * 1.33;
  };
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
      for (const v of Object.values(mat as unknown as Record<string, unknown>)) visit(v);
      const uni = (mat as THREE.ShaderMaterial).uniforms;
      if (uni) for (const u of Object.values(uni)) visit(u?.value);
    }
  });
  return { before: Math.round((before / 1048576) * 10) / 10, after: Math.round((after / 1048576) * 10) / 10 };
}
