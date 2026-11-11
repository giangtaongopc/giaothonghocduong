// Nhãn trong cảnh 3D vẽ bằng Sprite (không dùng drei <Html> – tránh tạo React root lồng nhau,
// gây lỗi khi gỡ Canvas). Kích thước giữ cố định theo pixel nhờ sizeAttenuation = false.

import { useMemo } from "react";
import { useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

export type BadgeVariant = "default" | "selected" | "safe" | "danger";

const BADGE_STYLE: Record<BadgeVariant, { bg: string; fg: string; ring: string }> = {
  default: { bg: "#FFFFFF", fg: "#1F2A44", ring: "#1F2A44" },
  selected: { bg: "#FFC20E", fg: "#1F2A44", ring: "#1F2A44" },
  safe: { bg: "#1B7A35", fg: "#FFFFFF", ring: "#FFFFFF" },
  danger: { bg: "#B42318", fg: "#FFFFFF", ring: "#FFFFFF" },
};

const textureCache = new Map<string, THREE.CanvasTexture>();

function badgeTexture(text: string, variant: BadgeVariant): THREE.CanvasTexture {
  const key = `b:${text}:${variant}`;
  const hit = textureCache.get(key);
  if (hit) return hit;
  const s = 128;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const ctx = c.getContext("2d");
  if (ctx) {
    const st = BADGE_STYLE[variant];
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s / 2 - 6, 0, Math.PI * 2);
    ctx.fillStyle = st.bg;
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = st.ring;
    ctx.stroke();
    ctx.fillStyle = st.fg;
    ctx.font = `800 ${s * 0.5}px "Be Vietnam Pro", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, s / 2, s / 2 + 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

function tagTexture(text: string, bg: string, fg: string): { tex: THREE.CanvasTexture; aspect: number } {
  const key = `t:${text}:${bg}`;
  const h = 72;
  const font = `700 ${h * 0.46}px "Be Vietnam Pro", system-ui, sans-serif`;
  const measure = document.createElement("canvas").getContext("2d");
  let w = 300;
  if (measure) {
    measure.font = font;
    w = Math.ceil(measure.measureText(text).width + h * 0.9);
  }
  const hit = textureCache.get(key);
  if (hit) return { tex: hit, aspect: w / h };
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bg;
    if (typeof ctx.roundRect === "function") {
      ctx.beginPath();
      ctx.roundRect(0, 0, w, h, h / 2);
      ctx.fill();
    } else {
      ctx.fillRect(0, 0, w, h);
    }
    ctx.fillStyle = fg;
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, w / 2, h / 2 + 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return { tex, aspect: w / h };
}

/** Đổi kích thước pixel mong muốn sang scale của sprite (sizeAttenuation = false, fov 45°). */
export function useScreenScale(px: number): number {
  const { size, camera } = useThree();
  const fov = (camera as THREE.PerspectiveCamera).fov ?? 45;
  const k = 1 / Math.tan(THREE.MathUtils.degToRad(fov / 2)) / 2; // phần chiều cao màn hình trên 1 đơn vị scale
  return px / (size.height * k);
}

interface BadgeProps {
  text: string;
  variant: BadgeVariant;
  position: [number, number, number];
  px?: number;
  onClick?: () => void;
}

export function NumberBadge({ text, variant, position, px = 40, onClick }: BadgeProps) {
  const map = useMemo(() => badgeTexture(text, variant), [text, variant]);
  const s = useScreenScale(px);
  return (
    <sprite
      position={position}
      scale={[s, s, 1]}
      renderOrder={10}
      onClick={
        onClick
          ? (e: ThreeEvent<MouseEvent>) => {
              // Kéo để xoay camera thì không tính là bấm
              if (e.delta > 8) return;
              e.stopPropagation();
              onClick();
            }
          : undefined
      }
      onPointerOver={onClick ? () => (document.body.style.cursor = "pointer") : undefined}
      onPointerOut={onClick ? () => (document.body.style.cursor = "") : undefined}
    >
      <spriteMaterial map={map} sizeAttenuation={false} depthTest={false} transparent />
    </sprite>
  );
}

const TAG_BG = { safe: "#1B7A35", danger: "#B42318", info: "#1F2A44", warn: "#FFC20E" } as const;

/** Nhãn chữ nổi trong cảnh: an toàn (xanh), nguy hiểm (đỏ), thông tin (xanh than), giải thích (vàng, chữ xanh than). */
export function TagSprite({ text, tone, position, px = 30 }: { text: string; tone: keyof typeof TAG_BG; position: [number, number, number]; px?: number }) {
  // nhãn vàng: chữ xanh than (không dùng chữ trắng trên nền vàng)
  const { tex, aspect } = useMemo(() => tagTexture(text, TAG_BG[tone], tone === "warn" ? "#1F2A44" : "#FFFFFF"), [text, tone]);
  const s = useScreenScale(px);
  return (
    <sprite position={position} scale={[s * aspect, s, 1]} renderOrder={10}>
      <spriteMaterial map={tex} sizeAttenuation={false} depthTest={false} transparent />
    </sprite>
  );
}
