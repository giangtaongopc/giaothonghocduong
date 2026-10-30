// Biển QCVN 41 trên cột trong cảnh 3D. Mặt biển vẽ bằng draw.ts (canvas → texture), mặt sau màu tôn đúng hình biển.
// Đặt theo QCVN 41: cạnh biển theo Bảng 1 × hệ số (Bảng 2: đường đô thị 1, đường ô tô thông thường 1,25); Điều 18 – ghép
// tối đa 3 biển / cột theo thứ tự cấm → hiệu lệnh → nguy hiểm, cảnh báo → chỉ dẫn (trên xuống), mép biển cách nhau 5 cm,
// mép thấp nhất của nhóm biển cao 2,0 m (trong khu đông dân cư).
import { useMemo } from "react";
import * as THREE from "three";
import { drawSign, drawSignBack, signSizeM } from "./draw";
import { QCVN41, type SignCode, type SignGroup } from "./qcvn41";
import type { SignSpot } from "./place";

const ORDER: Record<SignGroup, number> = { cam: 0, "hieu-lenh": 1, "nguy-hiem": 2, "chi-dan": 3 };
const PX = 256;
const GAP = 0.05;
const BOTTOM = 2.0;

const cache = new Map<string, THREE.Material>();
function mat(code: SignCode, back: boolean): THREE.Material {
  const key = `${code}:${back ? "b" : "f"}`;
  let m = cache.get(key);
  if (!m) {
    const c = document.createElement("canvas");
    c.width = PX;
    c.height = PX;
    const ctx = c.getContext("2d");
    if (ctx) (back ? drawSignBack : drawSign)(ctx, code, PX);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    m = back
      ? new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5 })
      : new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, toneMapped: false, color: "#EDEDED" });
    cache.set(key, m);
  }
  return m;
}

const PLANE = new THREE.PlaneGeometry(1, 1);
const POLE_MAT = new THREE.MeshLambertMaterial({ color: "#7B8494" });

/** Xếp các biển trên một cột: tâm từng biển cao bao nhiêu (m) + cạnh (m). */
export function stackSigns(codes: readonly SignCode[], factor: number): { code: SignCode; h: number; size: number }[] {
  const sorted = [...codes].sort((a, b) => ORDER[QCVN41[a].group] - ORDER[QCVN41[b].group]);
  let y = BOTTOM;
  const out: { code: SignCode; h: number; size: number }[] = [];
  for (const code of [...sorted].reverse()) {
    const size = signSizeM(code, factor);
    out.push({ code, h: y + size / 2, size });
    y += size + GAP;
  }
  return out.reverse();
}

function Pole({ spot }: { spot: SignSpot }) {
  const factor = spot.factor ?? 1.25;
  const items = useMemo(() => stackSigns(spot.codes, factor), [spot.codes, factor]);
  const top = Math.max(...items.map((i) => i.h + i.size / 2));
  // mặt biển nhìn về hướng `face` (bản đồ: x Đông, y Bắc) → three: trục Y quay face + 90°
  const rotY = spot.face + Math.PI / 2;
  return (
    <group position={[spot.x, 0, -spot.y]} rotation={[0, rotY, 0]}>
      {/* cột thép Ø 8 cm (Điều 20) */}
      <mesh position={[0, top / 2, 0]} material={POLE_MAT}>
        <cylinderGeometry args={[0.04, 0.04, top, 8]} />
      </mesh>
      {items.map((it) => (
        <group key={it.code} position={[0, it.h, 0]} scale={[it.size, it.size, 1]}>
          <mesh geometry={PLANE} material={mat(it.code, false)} position={[0, 0, 0.06]} />
          <mesh geometry={PLANE} material={mat(it.code, true)} position={[0, 0, 0.05]} rotation={[0, Math.PI, 0]} />
        </group>
      ))}
    </group>
  );
}

export function Signs3D({ spots }: { spots: readonly SignSpot[] }) {
  return (
    <group>
      {spots.map((s) => (
        <Pole key={`${s.x}:${s.y}:${s.codes.join("+")}`} spot={s} />
      ))}
    </group>
  );
}
