// Biển chỉ dẫn trên đường cao tốc (nhóm 21 – BM101, BM105), vẽ theo hình QCVN 41:2024: IE.467a "Nhập làn" (Hình 26a), IE.474 "Lối ra" (Hình 33).
// Nền xanh lá, chữ trắng. Không nằm trong danh mục biển của trang Biển báo (src/signs) nên có hàm vẽ riêng, dùng chung cho 3D và 2D.
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { hienVat } from "@/diemMu/scene/engine";
import type { Scene, SceneObject, VariantId } from "@/diemMu/scene/types";

/** Bề rộng × bề cao mặt biển (m) – số giả định. */
const CO: Record<string, [number, number]> = { "IE.467a": [2.4, 3.4], "IE.474": [2.6, 3], "W.240": [1.3, 1.15], "P.127": [1, 1] };
/** Biển một cột, nền trong suốt (nhóm 22): W.240 "Đường hầm" theo Hình C.42 QCVN 41:2024, P.127 "Tốc độ tối đa cho phép" (số 50 – BM109). */
const laMotCot = (code: string) => code === "W.240" || code === "P.127";
export const laBienCaoToc = (code: string) => code in CO;
export const coBienCaoToc = (code: string): [number, number] => CO[code] ?? [2, 2];

const XANH = "#00843D";
const PX = 128; // điểm ảnh / mét

function muiTen(g: CanvasRenderingContext2D, x: number, y: number, dai: number, goc: number, mau: string, day: number) {
  g.save();
  g.translate(x, y);
  g.rotate(goc);
  g.fillStyle = mau;
  g.beginPath();
  // mũi tên hướng lên trên khi goc = 0
  g.moveTo(0, -dai / 2);
  g.lineTo(day * 1.6, -dai / 2 + day * 1.9);
  g.lineTo(day / 2, -dai / 2 + day * 1.5);
  g.lineTo(day / 2, dai / 2);
  g.lineTo(-day / 2, dai / 2);
  g.lineTo(-day / 2, -dai / 2 + day * 1.5);
  g.lineTo(-day * 1.6, -dai / 2 + day * 1.9);
  g.fill();
  g.restore();
}

/** W.240: tam giác vàng viền đỏ, cửa hầm đen có đường chạy vào và lối ra sáng. */
function veDuongHam(g: CanvasRenderingContext2D, w: number, h: number) {
  const tamGiac = (le: number, mau: string) => {
    g.fillStyle = mau;
    g.strokeStyle = mau;
    g.lineJoin = "round";
    g.lineWidth = 16;
    g.beginPath();
    g.moveTo(w / 2, le * 1.15 + 9);
    g.lineTo(w - le - 9, h - le * 0.62 - 9);
    g.lineTo(le + 9, h - le * 0.62 - 9);
    g.closePath();
    g.fill();
    g.stroke();
  };
  tamGiac(0, "#E3170D");
  tamGiac(w * 0.12, "#FFE600");
  const vomHam = (cx: number, day: number, r: number, cao: number, mau: string) => {
    g.fillStyle = mau;
    g.beginPath();
    g.moveTo(cx - r, day);
    g.lineTo(cx - r, day - cao + r);
    g.arc(cx, day - cao + r, r, Math.PI, 0);
    g.lineTo(cx + r, day);
    g.fill();
  };
  const day = h * 0.84;
  vomHam(w / 2, day, w * 0.145, h * 0.42, "#111111");
  vomHam(w / 2, day - h * 0.13, w * 0.035, h * 0.13, "#FFE600");
  g.strokeStyle = "#FFE600";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(w * 0.4, day);
  g.lineTo(w * 0.465, day - h * 0.13);
  g.moveTo(w * 0.6, day);
  g.lineTo(w * 0.535, day - h * 0.13);
  g.moveTo(w * 0.385, day);
  g.lineTo(w * 0.385, day - h * 0.24);
  g.arc(w / 2, day - h * 0.24, w * 0.115, Math.PI, 0);
  g.lineTo(w * 0.615, day);
  g.stroke();
}

function veBien(code: string): HTMLCanvasElement {
  const [w, h] = coBienCaoToc(code).map((k) => Math.round(k * PX));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (!g) return c;
  if (code === "W.240") {
    veDuongHam(g, w, h);
    return c;
  }
  if (code === "P.127") {
    const r = w / 2;
    for (const [k, m] of [
      [0.98, "#D62828"],
      [0.78, "#FFFFFF"],
    ] as const) {
      g.fillStyle = m;
      g.beginPath();
      g.arc(r, r, r * k, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = "#111111";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `800 ${w * 0.5}px system-ui, "Segoe UI", sans-serif`;
    g.fillText("50", r, r * 1.04);
    return c;
  }
  g.fillStyle = XANH;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "#FFFFFF";
  g.lineWidth = 7;
  g.strokeRect(9, 9, w - 18, h - 18);
  g.textAlign = "center";
  g.textBaseline = "middle";
  const chu = (s: string, y: number, px: number) => {
    g.fillStyle = "#FFFFFF";
    g.font = `800 ${px}px system-ui, "Segoe UI", sans-serif`;
    g.fillText(s, w / 2, y, w - 40);
  };
  if (code === "IE.474") {
    chu("LỐI RA", h * 0.23, 74);
    chu("EXIT", h * 0.46, 58);
    g.beginPath();
    g.moveTo(9, h * 0.61);
    g.lineTo(w - 9, h * 0.61);
    g.stroke();
    muiTen(g, w / 2, h * 0.8, 92, Math.PI / 4, "#FFFFFF", 26);
    return c;
  }
  // IE.467a: mặt đường xám hai làn, nhánh bên phải chếch vào, mũi tên vàng nhập làn
  const [x0, x1, y0, y1] = [w * 0.2, w * 0.62, 26, h * 0.66];
  g.fillStyle = "#3D4043";
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.beginPath();
  g.moveTo(x1, h * 0.2);
  g.lineTo(w * 0.9, h * 0.43);
  g.lineTo(w * 0.9, y1);
  g.lineTo(w * 0.78, y1);
  g.lineTo(x1, h * 0.48);
  g.fill();
  g.strokeStyle = "#FFFFFF";
  g.lineWidth = 6;
  g.setLineDash([22, 16]);
  g.beginPath();
  g.moveTo((x0 + x1) / 2, y0);
  g.lineTo((x0 + x1) / 2, y1);
  g.stroke();
  g.setLineDash([]);
  for (const k of [0.25, 0.75]) muiTen(g, x0 + (x1 - x0) * k, h * 0.55, 84, 0, "#FFFFFF", 17);
  muiTen(g, w * 0.74, h * 0.4, 88, -Math.PI / 4, "#FFD60A", 20);
  chu("NHẬP LÀN", h * 0.77, 56);
  chu("MERGE LANE", h * 0.89, 40);
  return c;
}

const anh = new Map<string, string>();
/** Ảnh mặt biển cho bản 2D (nhớ sẵn theo mã). */
export function anhBienCaoToc(code: string): string {
  let u = anh.get(code);
  if (u === undefined) anh.set(code, (u = veBien(code).toDataURL()));
  return u;
}

/** Biển hai cột bên phải đường, mặt quay về dòng xe đi theo hướng `facing`. */
export function BienCaoToc({ s }: { s: Scene["signs"][number] }) {
  const [w, h] = coBienCaoToc(s.code);
  const mat = useMemo(() => {
    const t = new THREE.CanvasTexture(veBien(s.code));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return new THREE.MeshBasicMaterial({ map: t, ...(laMotCot(s.code) ? { alphaTest: 0.5 } : {}) });
  }, [s.code]);
  useEffect(
    () => () => {
      mat.map?.dispose();
      mat.dispose();
    },
    [mat],
  );
  const CHAN = 1.9;
  if (laMotCot(s.code))
    return (
      <group position={[s.x, 0, -s.y]} rotation={[0, (s.facing ?? 0) - Math.PI / 2, 0]}>
        <mesh position={[0, (CHAN + h * 0.6) / 2, -0.05]}>
          <cylinderGeometry args={[0.045, 0.045, CHAN + h * 0.6, 8]} />
          <meshLambertMaterial color="#9AA5B1" />
        </mesh>
        <mesh position={[0, CHAN + h / 2, 0.005]} material={mat}>
          <planeGeometry args={[w, h]} />
        </mesh>
      </group>
    );
  return (
    <group position={[s.x, 0, -s.y]} rotation={[0, (s.facing ?? 0) - Math.PI / 2, 0]}>
      {[-1, 1].map((k) => (
        <mesh key={k} position={[k * w * 0.3, (CHAN + h) / 2, -0.12]}>
          <boxGeometry args={[0.14, CHAN + h, 0.14]} />
          <meshLambertMaterial color="#9AA5B1" />
        </mesh>
      ))}
      <mesh position={[0, CHAN + h / 2, -0.03]}>
        <boxGeometry args={[w, h, 0.05]} />
        <meshLambertMaterial color="#8A949E" />
      </mesh>
      <mesh position={[0, CHAN + h / 2, 0.005]} material={mat}>
        <planeGeometry args={[w, h]} />
      </mesh>
    </group>
  );
}

/** Vật chỉ hiện từ lúc được đặt xuống (`SceneObject.hien`): cọc + dây rào, biển tam giác Bạn đặt sau xe hỏng (BM103). */
export function VatTheoLuc({ o, variant, layT, children }: { o: SceneObject; variant: VariantId; layT: () => number; children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    if (g.current) g.current.visible = hienVat(o, variant, layT());
  });
  return (
    <group ref={g} visible={hienVat(o, variant, layT())}>
      {children}
    </group>
  );
}
