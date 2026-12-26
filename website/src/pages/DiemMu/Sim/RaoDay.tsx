// Dây rào cảnh báo đỏ trắng căng giữa các cọc tiêu, vây quanh chỗ nguy hiểm (BM074 – chỗ sụt lún). Hình minh hoạ, không theo hãng nào.
// Cọc và dây đứng yên gộp chung; đoạn bị xe tông đứt (o.nga) đổi sang hình đứt + cọc ngã từ đúng lúc tông.
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { SceneObject, VariantId } from "@/diemMu/scene/types";
import { GopKhoi } from "../GopKhoi";

const CAO_DAY = 0.2;
/** Mép dưới của dây (m) – buộc gần đầu cọc cao 0,9 m. */
const Y_DAY = 0.6;
/** Độ dài một lần lặp hoạ tiết trên dây (m). */
const LAP = 1.6;

function CocTieu() {
  return (
    <group>
      <mesh position={[0, 0.025, 0]}>
        <boxGeometry args={[0.4, 0.05, 0.4]} />
        <meshLambertMaterial color="#E8501C" />
      </mesh>
      {(
        [
          [0.05, 0.3, 0.15, 0.11, "#E8501C"],
          [0.3, 0.46, 0.11, 0.088, "#FFFFFF"],
          [0.46, 0.6, 0.088, 0.068, "#E8501C"],
          [0.6, 0.72, 0.068, 0.052, "#FFFFFF"],
          [0.72, 0.9, 0.052, 0.045, "#E8501C"],
        ] as const
      ).map(([y0, y1, r0, r1, mau]) => (
        <mesh key={y0} position={[0, (y0 + y1) / 2, 0]}>
          <cylinderGeometry args={[r1, r0, y1 - y0, 14]} />
          <meshLambertMaterial color={mau} />
        </mesh>
      ))}
    </group>
  );
}

/** Mặt dây: nền trắng, viền đỏ, mũi tên đỏ và chữ. */
function veDay(): THREE.CanvasTexture {
  const cv = document.createElement("canvas");
  cv.width = 1024;
  cv.height = 128;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#FFFFFF";
  g.fillRect(0, 0, 1024, 128);
  g.fillStyle = "#D7262B";
  g.fillRect(0, 4, 1024, 9);
  g.fillRect(0, 115, 1024, 9);
  for (const x of [30, 190, 800]) {
    g.beginPath();
    for (const [i, [a, b]] of [
      [0, 24],
      [70, 24],
      [120, 64],
      [70, 104],
      [0, 104],
      [50, 64],
    ].entries())
      if (i) g.lineTo(x + a, b);
      else g.moveTo(x + a, b);
    g.fill();
  }
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = '800 46px system-ui, "Segoe UI", sans-serif';
  g.fillText("KHU VỰC CẤM VÀO", 555, 66, 440);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

type V3 = [number, number, number];
/** Dải dây hai mặt (chữ không ngược ở mặt sau): mỗi đoạn cho mép dưới và mép trên ở hai đầu. */
function dai(ds: { a: V3; b: V3; tren: V3; vong: number }[]): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const N = 6;
  for (const { a, b, tren, vong } of ds) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const lap = Math.max(1, Math.round(L / LAP));
    const diem = (k: number, len: boolean): V3 => {
      const y = -vong * (1 - (2 * k - 1) ** 2);
      return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k + (len ? tren[i] : 0) + (i === 1 ? y : 0)) as V3;
    };
    for (let i = 0; i < N; i++) {
      const [k0, k1] = [i / N, (i + 1) / N];
      const [d0, d1, t0, t1] = [diem(k0, false), diem(k1, false), diem(k0, true), diem(k1, true)];
      const [u0, u1] = [k0 * lap, k1 * lap];
      pos.push(...d0, ...d1, ...t1, ...d0, ...t1, ...t0); // mặt trước
      uv.push(u0, 0, u1, 0, u1, 1, u0, 0, u1, 1, u0, 1);
      pos.push(...d1, ...d0, ...t0, ...d1, ...t0, ...t1); // mặt sau: chữ lật lại cho xuôi
      uv.push(-u1, 0, -u0, 0, -u0, 1, -u1, 0, -u0, 1, -u1, 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return g;
}

export function RaoDay({ o, variant, layT }: { o: SceneObject; variant: VariantId; layT: () => number }) {
  const p = o.poly!;
  const nga = o.nga?.cach === variant ? o.nga : undefined;
  const { mat, yen, dut, roi } = useMemo(() => {
    const doan = p.slice(1).map((b, i) => ({
      a: [p[i][0], Y_DAY, -p[i][1]] as V3,
      b: [b[0], Y_DAY, -b[1]] as V3,
      tren: [0, CAO_DAY, 0] as V3,
      vong: 0.05,
    }));
    const c = nga?.coc ?? -9;
    const hong = (i: number) => i === c || i === c - 1; // hai đoạn buộc vào cọc bị kéo ngã
    // đoạn dây đứt nằm vắt trên mặt đường theo hướng xe đi tới (+x)
    const nam = [c - 1, c + 1]
      .filter((i) => p[i])
      .map((i, k) => ({
        a: [p[i][0] + 0.1, 0.05, -p[i][1]] as V3,
        b: [p[i][0] + 1.05, 0.05, -p[i][1] + (k ? 0.75 : -0.3)] as V3,
        tren: [0.05, 0.004, 0.19] as V3,
        vong: 0,
      }));
    return {
      mat: new THREE.MeshBasicMaterial({ map: veDay() }),
      yen: dai(doan.filter((_, i) => !hong(i))),
      dut: dai(doan.filter((_, i) => hong(i))),
      roi: dai(nam),
    };
  }, [p, nga]);
  useEffect(
    () => () => {
      [yen, dut, roi].forEach((g) => g.dispose());
      mat.map?.dispose();
      mat.dispose();
    },
    [mat, yen, dut, roi],
  );
  const truoc = useRef<THREE.Mesh>(null);
  const sau = useRef<THREE.Mesh>(null);
  const coc = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!nga) return;
    const k = Math.min(1, Math.max(0, (layT() - nga.t) / 0.3));
    if (truoc.current) truoc.current.visible = k === 0;
    if (sau.current) sau.current.visible = k > 0;
    if (coc.current) {
      coc.current.position.set(p[nga.coc][0] + 0.45 * k, 0.12 * k, -p[nga.coc][1]);
      coc.current.rotation.z = -1.45 * k;
    }
  });
  return (
    <>
      <GopKhoi key={variant}>
        {p.map(([x, y], i) =>
          i === nga?.coc ? null : (
            <group key={i} position={[x, 0, -y]}>
              <CocTieu />
            </group>
          ),
        )}
      </GopKhoi>
      <mesh geometry={yen} material={mat} />
      {nga && (
        <>
          <mesh ref={truoc} geometry={dut} material={mat} />
          <mesh ref={sau} geometry={roi} material={mat} visible={false} />
          <group ref={coc} position={[p[nga.coc][0], 0, -p[nga.coc][1]]}>
            <CocTieu />
          </group>
        </>
      )}
    </>
  );
}
