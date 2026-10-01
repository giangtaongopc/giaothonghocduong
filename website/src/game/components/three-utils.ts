import * as THREE from "three";

// Quy ước: điểm 2D (x Đông, y Bắc) ↦ three.js (x, 0, -y). Model dựng hướng mặt về -Z (= Bắc).

export function to3(x: number, y: number, h = 0): [number, number, number] {
  return [x, h, -y];
}

/** Hướng 2D (theta, Bắc = π/2) → rotation.y của model đang quay mặt về -Z. */
export function headingToRotY(theta: number): number {
  return theta - Math.PI / 2;
}

/** Texture chữ vẽ bằng canvas 2D (không tải font từ CDN – hợp CSP). */
export function makeLabelTexture(
  text: string,
  { bg = "#FFC20E", fg = "#1F2A44", width = 1024, height = 256, font = 800 }: { bg?: string; fg?: string; width?: number; height?: number; font?: number } = {},
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let size = height * 0.55;
    ctx.font = `${font} ${size}px "Be Vietnam Pro", system-ui, sans-serif`;
    while (ctx.measureText(text).width > width * 0.9 && size > 10) {
      size -= 4;
      ctx.font = `${font} ${size}px "Be Vietnam Pro", system-ui, sans-serif`;
    }
    ctx.fillText(text, width / 2, height / 2 + size * 0.04);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Texture gân container (sọc dọc), lặp theo chiều dài thùng. */
export function makeRibTexture(base = "#2D6CDF", dark = "#2459BC", repeatX = 1): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 8;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 64, 8);
    ctx.fillStyle = dark;
    ctx.fillRect(0, 0, 14, 8);
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.fillRect(14, 0, 4, 8);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, 1);
  return tex;
}

/** Bộ sinh số ngẫu nhiên có hạt giống – cảnh luôn giống nhau mỗi lần tải. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dampTo(current: number, target: number, lambda: number, dt: number): number {
  return THREE.MathUtils.damp(current, target, lambda, dt);
}
