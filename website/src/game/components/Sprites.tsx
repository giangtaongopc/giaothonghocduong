// Nhãn trong cảnh 3D vẽ bằng Sprite (không dùng drei <Html> – tránh tạo React root lồng nhau,
// gây lỗi khi gỡ Canvas). Kích thước giữ cố định theo pixel nhờ sizeAttenuation = false.

import { useMemo, useRef } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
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

/** Phần đuôi bong bóng (tỉ lệ theo chiều cao thân nhãn). */
const TAIL = 0.42;

function tagTexture(text: string, bg: string, fg: string, bubble = false): { tex: THREE.CanvasTexture; aspect: number } {
  const key = `t:${text}:${bg}:${bubble ? "b" : ""}`;
  const h = 72;
  const font = `700 ${h * 0.46}px "Be Vietnam Pro", system-ui, sans-serif`;
  const measure = document.createElement("canvas").getContext("2d");
  let w = 300;
  if (measure) {
    measure.font = font;
    w = Math.ceil(measure.measureText(text).width + h * 0.9);
  }
  if (bubble) w = Math.max(w, h + 16);
  const full = bubble ? Math.round(h * (1 + TAIL)) + 8 : h;
  const hit = textureCache.get(key);
  if (hit) return { tex: hit, aspect: w / full };
  const c = document.createElement("canvas");
  c.width = w;
  c.height = full;
  const ctx = c.getContext("2d");
  if (ctx && bubble) {
    // bong bóng: thân bo tròn viền xanh than + đuôi tam giác chỉ xuống xe (mũi đuôi ở đáy ảnh)
    const lw = 6;
    const bw = w - lw;
    const bh = h - lw;
    const tip = full - lw / 2;
    ctx.beginPath();
    const r = bh / 2;
    const x0 = lw / 2;
    const y0 = lw / 2;
    ctx.moveTo(x0 + r, y0);
    ctx.lineTo(x0 + bw - r, y0);
    ctx.arc(x0 + bw - r, y0 + r, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(w / 2 + h * 0.22, y0 + bh);
    ctx.lineTo(w / 2, tip);
    ctx.lineTo(w / 2 - h * 0.22, y0 + bh);
    ctx.lineTo(x0 + r, y0 + bh);
    ctx.arc(x0 + r, y0 + r, r, Math.PI / 2, (3 * Math.PI) / 2);
    ctx.closePath();
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineJoin = "round";
    ctx.lineWidth = lw;
    ctx.strokeStyle = bg === "#FFFFFF" ? "#1C2440" : "#FFFFFF";
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, w / 2, h / 2 + 2);
  } else if (ctx) {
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
  return { tex, aspect: w / full };
}

/** Đổi kích thước pixel mong muốn sang scale của sprite (sizeAttenuation = false, fov 45°). */
export function useScreenScale(px: number): number {
  const { size, camera } = useThree();
  const fov = (camera as THREE.PerspectiveCamera).fov ?? 45;
  const k = 1 / Math.tan(THREE.MathUtils.degToRad(fov / 2)) / 2; // phần chiều cao màn hình trên 1 đơn vị scale
  return px / (size.height * k);
}

/** Dời nhãn theo pixel màn hình (không theo độ cao trong cảnh – nhìn từ trên xuống, độ cao gần như không tách nhãn ra). */
export interface ScreenNudge {
  /** Dời sang phải theo toạ độ màn hình chuẩn hoá (NDC, -1…1; âm = sang trái) – đọc mỗi khung hình. */
  shift?: { current: number };
  /** Nâng lên trên điểm neo, tính theo cùng thang `px` của nhãn (vd. px 20, lift 30 → cao 1,5 lần nhãn). */
  lift?: number;
}

interface BadgeProps extends ScreenNudge {
  text: string;
  variant: BadgeVariant;
  position: [number, number, number];
  px?: number;
  onClick?: () => void;
}

export function NumberBadge({ text, variant, position, px = 40, onClick, shift, lift }: BadgeProps) {
  const map = useMemo(() => badgeTexture(text, variant), [text, variant]);
  const s = useScreenScale(px);
  const ref = useRef<THREE.Sprite>(null);
  useFrame(({ camera, size }) => {
    const sp = ref.current;
    if (!sp || (!shift && !lift)) return;
    // Có dời theo màn hình: giữ đúng `px` theo góc nhìn hiện tại (camera đổi góc / phóng to sau khi vẽ nhãn)
    const sNow = liveScale(px, camera, size.height) || s;
    sp.scale.set(sNow, sNow, 1);
    sp.center.set(0.5 - (shift?.current ?? 0) / (Math.abs(camera.projectionMatrix.elements[0]) * sNow || 1), 0.5 - (lift ?? 0) / px);
  });
  return (
    <sprite
      ref={ref}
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
export function TagSprite({
  text,
  tone,
  position,
  px = 30,
  shift,
  lift,
  bubble = false,
}: {
  text: string;
  tone: keyof typeof TAG_BG;
  position: [number, number, number];
  px?: number;
  /** Bong bóng có đuôi chỉ xuống: mũi đuôi đặt tại `position` (trên nóc xe), thân nhãn nằm phía trên – không che xe. */
  bubble?: boolean;
} & ScreenNudge) {
  // nhãn vàng: chữ xanh than (không dùng chữ trắng trên nền vàng)
  const tags = useMemo(() => {
    const fg = tone === "warn" ? "#1F2A44" : "#FFFFFF";
    return {
      [-1]: tagTexture(`◀ ${text}`, TAG_BG[tone], fg),
      0: tagTexture(text, TAG_BG[tone], fg, bubble),
      1: tagTexture(`${text} ▶`, TAG_BG[tone], fg),
    } as Record<-1 | 0 | 1, ReturnType<typeof tagTexture>>;
  }, [text, tone, bubble]);
  // bong bóng: cao thêm phần đuôi để chữ giữ đúng cỡ `px`
  const s = useScreenScale(px) * (bubble ? 1 + TAIL : 1);
  const ref = useRef<THREE.Sprite>(null);
  const mat = useRef<THREE.SpriteMaterial>(null);
  // Màn hẹp: xe sát mép → nhãn trượt vào trong (không lẹm mép); xe đã ra ngoài khung → nhãn ghim ở mép kèm mũi tên chỉ hướng xe.
  useFrame(({ camera, size }) => {
    const sp = ref.current;
    if (!sp || !mat.current) return;
    sp.getWorldPosition(TMP).project(camera);
    // Có dời theo màn hình (shift / lift): giữ đúng `px` theo góc nhìn hiện tại; nhãn thường giữ cách cũ
    const sNow = shift || lift ? liveScale(px * (bubble ? 1 + TAIL : 1), camera, size.height) || s : s;
    const unit = Math.abs(camera.projectionMatrix.elements[0]) * sNow; // 1 đơn vị bề rộng sprite trên màn hình (-1…1)
    const dx = shift?.current ?? 0;
    const p = TMP.z > 1 || unit <= 0 ? { side: 0 as const, c: 0.5 } : labelPlacement(TMP.x + dx, (side) => unit * tags[side].aspect);
    const t = tags[p.side];
    if (mat.current.map !== t.tex) {
      mat.current.map = t.tex;
      mat.current.needsUpdate = true;
    }
    sp.scale.set(sNow * t.aspect, sNow, 1);
    sp.center.x = p.c - (p.side === 0 ? dx / (unit * t.aspect || 1) : 0);
    if (lift) sp.center.y = 0.5 - lift / px;
    else if (bubble) sp.center.y = p.side === 0 ? 0 : 0.5;
  });
  return (
    <sprite ref={ref} position={position} scale={[s * tags[0].aspect, s, 1]} renderOrder={10} frustumCulled={false} center={bubble ? BUBBLE_CENTER : undefined}>
      <spriteMaterial ref={mat} map={tags[0].tex} sizeAttenuation={false} depthTest={false} transparent />
    </sprite>
  );
}

const TMP = new THREE.Vector3();
const BUBBLE_CENTER = new THREE.Vector2(0.5, 0);
/** Scale để sprite (sizeAttenuation = false) cao đúng `px` pixel với ma trận chiếu hiện tại. */
function liveScale(px: number, camera: THREE.Camera, height: number): number {
  const p5 = Math.abs(camera.projectionMatrix.elements[5]);
  return p5 > 0 && height > 0 ? (2 * px) / (height * p5) : 0;
}
const EDGE = 0.03; // chừa mép ~1,5 % bề rộng màn hình
/** Xe ra ngoài khung xa hơn mức này (đơn vị màn hình) thì thôi ghim nhãn ở mép. */
const PIN_MAX = 20;

/**
 * Điểm neo ngang (0 = mép trái nhãn ở tại xe, 0,5 = giữa, 1 = mép phải) để nhãn bề rộng `w` (đơn vị màn hình -1…1)
 * đặt tại `x` nằm trọn trong màn hình. Chỉ dời trong 0…1 – nhãn luôn còn chạm vào xe.
 */
export function labelAnchorX(x: number, w: number): number {
  const maxC = (x + 1 - EDGE) / w; // mép trái ≥ -1 + EDGE
  const minC = 1 - (1 - EDGE - x) / w; // mép phải ≤ 1 - EDGE
  return Math.min(1, Math.max(0, Math.min(maxC, Math.max(minC, 0.5))));
}

/**
 * Cách đặt nhãn: xe trong khung → trượt vào trong (labelAnchorX); xe vừa ra ngoài mép trái / phải → nhãn ghim sát mép đó,
 * dùng bản có mũi tên (side −1 / 1). `width(side)` = bề rộng nhãn của từng bản.
 */
export function labelPlacement(x: number, width: (side: -1 | 0 | 1) => number): { side: -1 | 0 | 1; c: number } {
  if (x < -1 && x > -PIN_MAX) return { side: -1, c: (x + 1 - EDGE) / width(-1) };
  if (x > 1 && x < PIN_MAX) return { side: 1, c: 1 - (1 - EDGE - x) / width(1) };
  return { side: 0, c: labelAnchorX(x, width(0)) };
}
