// Cảnh ĐƯỜNG NGANG ĐƯỜNG SẮT 3D: đường 2 làn chạy Bắc – Nam, đường ray cắt chéo (tà vẹt, hai thanh ray, nền đá),
// vạch dừng, thanh chắn sọc đỏ trắng hạ dần, đèn đỏ nháy luân phiên, biển cảnh báo. Thanh chắn và đèn đọc thời điểm
// cảnh mỗi khung hình (không render lại React). Hình học lấy từ street.ts (RAIL).
import { useLayoutEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoadSigns } from "@/game/components/RoadSigns";
import type { RoadSignSpot } from "@/game/logic/roadSigns";
import { RAIL, railYAt } from "./street";

const N = Math.PI / 2;
const S = -Math.PI / 2;
const LEN = 120;
const SIGNS: RoadSignSpot[] = [
  { kind: "duong-sat", x: RAIL.half + 1, y: RAIL.y - 70, face: S },
  { kind: "duong-sat", x: -RAIL.half - 1, y: RAIL.y + 70, face: N },
];

/** Thanh chắn của một chiều: chân cột bên phải đường, cần chắn vươn ngang qua làn (side 1: chiều lên Bắc). */
function Barrier({
  side,
  clock,
  warnFrom,
  barrierFrom,
}: {
  side: 1 | -1;
  clock: MutableRefObject<{ t: number }>;
  warnFrom: number;
  barrierFrom: number;
}) {
  const arm = useRef<THREE.Group>(null);
  const lamp = useRef<[THREE.MeshBasicMaterial, THREE.MeshBasicMaterial]>([
    new THREE.MeshBasicMaterial({ color: "#3A1012" }),
    new THREE.MeshBasicMaterial({ color: "#3A1012" }),
  ]);
  const stripes = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 8;
    const ctx = c.getContext("2d");
    if (ctx)
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 ? "#FFFFFF" : "#D7262B";
        ctx.fillRect(i * 16, 0, 16, 8);
      }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useFrame(({ clock: c }) => {
    const t = clock.current.t;
    // cần chắn: dựng đứng → nằm ngang trong 4 giây
    const k = Math.min(1, Math.max(0, (t - barrierFrom) / 4));
    if (arm.current)
      arm.current.rotation.z = -side * (1 - k) * (Math.PI / 2 - 0.05);
    const on = Math.floor(c.elapsedTime / 0.45) % 2 === 0;
    const flashing = t >= warnFrom;
    lamp.current[0].color.set(flashing && on ? "#FF2B2B" : "#3A1012");
    lamp.current[1].color.set(flashing && !on ? "#FF2B2B" : "#3A1012");
  });
  // chân cột: bên phải chiều đi, trước tim đường ray RAIL.barrier mét
  const x = side * (RAIL.half + 0.9);
  const y = railYAt(x) - side * RAIL.barrier;
  return (
    <group position={[x, 0, -y]}>
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[0.5, 1.2, 0.5]} />
        <meshStandardMaterial color="#E8E4DA" />
      </mesh>
      {/* cần chắn quay quanh trục dọc đường (gốc tại đỉnh chân cột) */}
      <group ref={arm} position={[0, 1.05, 0]}>
        <mesh position={[-side * 2.3, 0, 0]}>
          <boxGeometry args={[4.6, 0.14, 0.1]} />
          <meshBasicMaterial map={stripes} />
        </mesh>
      </group>
      {/* cột đèn: hai đèn đỏ nháy luân phiên, quay mặt về phía xe tới */}
      <mesh position={[side * 0.6, 1.6, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 3.2, 8]} />
        <meshStandardMaterial color="#3A4150" />
      </mesh>
      <mesh position={[side * 0.6, 2.9, side * 0.06]}>
        <boxGeometry args={[1.1, 0.45, 0.08]} />
        <meshStandardMaterial color="#1F2A44" />
      </mesh>
      {[-0.28, 0.28].map((dx, i) => (
        <mesh
          key={dx}
          position={[side * 0.6 + dx, 2.9, side * 0.11]}
          rotation={[0, side === 1 ? 0 : Math.PI, 0]}
          material={lamp.current[i]}
        >
          <circleGeometry args={[0.16, 16]} />
        </mesh>
      ))}
    </group>
  );
}

export function RailWorld({
  clock,
  warnFrom,
  barrierFrom,
}: {
  clock: MutableRefObject<{ t: number }>;
  warnFrom: number;
  barrierFrom: number;
}) {
  const m = useMemo(() => {
    const mk = (c: string) =>
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 });
    return {
      asphalt: mk("#4B5260"),
      line: mk("#F4F4EE"),
      grass: mk("#9CC67A"),
      ballast: mk("#8E8A82"),
      sleeper: mk("#6B4E36"),
      rail: mk("#B9BEC7"),
      shoulder: mk("#C9C2B3"),
    };
  }, []);
  const sleepers = useRef<THREE.InstancedMesh>(null);
  const SLEEPERS = 260;
  useLayoutEffect(() => {
    const mesh = sleepers.current;
    if (!mesh) return;
    const o = new THREE.Object3D();
    const c = Math.cos(RAIL.angle);
    const s = Math.sin(RAIL.angle);
    for (let i = 0; i < SLEEPERS; i++) {
      const d = (i - SLEEPERS / 2) * 0.65;
      o.position.set(c * d, 0.06, -(RAIL.y + s * d));
      o.rotation.set(0, RAIL.angle, 0);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);
  const railLen = 340;
  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, 0]}
        material={m.grass}
      >
        <planeGeometry args={[400, 400]} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, -RAIL.y]}
        material={m.asphalt}
      >
        <planeGeometry args={[RAIL.half * 2, LEN * 2]} />
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh
          key={sd}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[sd * (RAIL.half + 1), 0.005, -RAIL.y]}
          material={m.shoulder}
        >
          <planeGeometry args={[2, LEN * 2]} />
        </mesh>
      ))}
      {/* tim đường đứt quãng (bỏ đoạn qua đường ray), vạch dừng hai chiều */}
      {Array.from({ length: 48 }, (_, i) => RAIL.y - LEN + 2.5 + i * 5)
        .filter((y) => Math.abs(y - RAIL.y) > RAIL.stop + 1)
        .map((y) => (
          <mesh
            key={y}
            position={[0, 0.03, -y]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={m.line}
          >
            <planeGeometry args={[0.14, 2.5]} />
          </mesh>
        ))}
      {([1, -1] as const).map((sd) => (
        <mesh
          key={`stop${sd}`}
          position={[
            (sd * RAIL.half) / 2,
            0.03,
            -(railYAt((sd * RAIL.half) / 2) - sd * RAIL.stop),
          ]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={m.line}
        >
          <planeGeometry args={[RAIL.half, 0.45]} />
        </mesh>
      ))}
      {/* nền đá, tà vẹt, hai thanh ray (cắt chéo) */}
      <mesh
        position={[0, 0.02, -RAIL.y]}
        rotation={[-Math.PI / 2, 0, RAIL.angle]}
        material={m.ballast}
      >
        <planeGeometry args={[railLen, 3.6]} />
      </mesh>
      <instancedMesh ref={sleepers} args={[undefined, m.sleeper, SLEEPERS]}>
        <boxGeometry args={[0.25, 0.1, 2.5]} />
      </instancedMesh>
      {[-0.72, 0.72].map((o) => (
        <mesh
          key={o}
          position={[
            -Math.sin(RAIL.angle) * o,
            0.14,
            -(RAIL.y + Math.cos(RAIL.angle) * o),
          ]}
          rotation={[0, RAIL.angle, 0]}
          material={m.rail}
        >
          <boxGeometry args={[railLen, 0.12, 0.08]} />
        </mesh>
      ))}
      <Barrier
        side={1}
        clock={clock}
        warnFrom={warnFrom}
        barrierFrom={barrierFrom}
      />
      <Barrier
        side={-1}
        clock={clock}
        warnFrom={warnFrom}
        barrierFrom={barrierFrom}
      />
      <RoadSigns spots={SIGNS} />
    </group>
  );
}
