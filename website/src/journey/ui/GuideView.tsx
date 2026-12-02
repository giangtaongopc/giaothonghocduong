// Chỉ đường trong cảnh 3D: vạch xanh có mũi tên chạy dọc tuyến phía trước (nav.ts guidePath – sát lề phải, đi bộ trên vỉa
// hè) và biển "Nhà em" trước cửa nhà xuất phát (home.ts). Vạch ẩn khi em ngồi trên xe người khác lái, đã tới nơi / đã thua.

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { rampHeightAt, type StreetKit } from "../kit/frontage";
import { guidePath } from "../nav";
import type { JourneyRun } from "../world";

const MAX_PTS = 96;
const WIDTH = 0.75;
/** Một mũi tên mỗi bấy nhiêu mét. */
const ARROW_M = 2.2;

function arrowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "rgba(37, 99, 235, 0.55)";
  g.fillRect(0, 0, 64, 64);
  // mũi tên chữ V hướng lên (theo chiều đi)
  g.strokeStyle = "rgba(255,255,255,0.95)";
  g.lineWidth = 9;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(14, 44);
  g.lineTo(32, 22);
  g.lineTo(50, 44);
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.ClampToEdgeWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function GuideRibbon({ run, kit }: { run: JourneyRun; kit: StreetKit }) {
  const { mesh, tex } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(MAX_PTS * 2 * 3), 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(MAX_PTS * 2 * 2), 2));
    const idx: number[] = [];
    for (let i = 0; i < MAX_PTS - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    geo.setIndex(idx);
    geo.setDrawRange(0, 0);
    const tex = arrowTexture();
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 3;
    return { mesh, tex };
  }, []);
  useEffect(
    () => () => {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
      tex.dispose();
    },
    [mesh, tex],
  );
  const next = useRef(0);
  const world = useMemo(
    () => ({
      onRoad: (q: { x: number; y: number }) => run.map.where.roadAt(q) !== null,
      blocked: (q: { x: number; y: number }) => run.map.colliders.inside(q) || run.map.water.at(q),
    }),
    [run],
  );
  useFrame((_, dt) => {
    // mũi tên trôi theo chiều đi
    tex.offset.y -= dt * 0.9;
    const now = performance.now();
    if (now < next.current) return;
    next.current = now + 250;
    const t = run.trip;
    if (!t || run.player.mode === "ride" || run.arrived || run.failed) {
      mesh.visible = false;
      return;
    }
    // chặng đầu xuất phát từ cửa nhà: tuyến bắt đầu bằng đoạn cửa nhà → tim đường, không vẽ đoạn đó
    const fromDoor = !!t.home && t.leg === 0 && Math.hypot(t.route.pts[0].x - t.home.door.x, t.route.pts[0].y - t.home.door.y) < 3;
    // Codex — bắt đầu: đoạn nối kỹ thuật từ cửa nhà không phải đường giao thông nên luôn ẩn khỏi dải chỉ dẫn.
    const from = fromDoor && t.route.cum.length > 1 ? t.route.cum[1] : 0;
    // Codex — kết thúc: đoạn nối kỹ thuật từ cửa nhà không phải đường giao thông nên luôn ẩn khỏi dải chỉ dẫn.
    let pts = guidePath(t.route, run.origin, t.progress, run.player.mode === "walk", world, 130, 4, 1.5, from).slice(0, MAX_PTS);
    // Codex — bắt đầu: đèn đỏ/vàng thì dải chỉ dẫn dừng ở vạch, không vẽ lời mời chạy xuyên nút giao.
    const signalStop = run.signalStop();
    if (signalStop && signalStop.color !== "green") {
      const limit = signalStop.distance + 4;
      let length = 0;
      let count = 1;
      for (; count < pts.length; count++) {
        length += Math.hypot(pts[count].x - pts[count - 1].x, pts[count].y - pts[count - 1].y);
        if (length > limit) break;
      }
      pts = pts.slice(0, Math.max(2, count));
    }
    // Codex — kết thúc: dải chỉ dẫn tuân theo pha đèn hiện tại.
    mesh.visible = pts.length >= 2;
    if (pts.length < 2) return;
    const pos = mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
    const uv = mesh.geometry.getAttribute("uv") as THREE.BufferAttribute;
    let along = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(pts.length - 1, i + 1)];
      const L = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      // pháp tuyến phải theo chiều đi
      const rx = (b.y - a.y) / L;
      const ry = -(b.x - a.x) / L;
      if (i > 0) along += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      const p = pts[i];
      const y = run.map.where.roadAt(p) ? 0.05 : (rampHeightAt(kit, p) ?? 0.18) + 0.03;
      const w = WIDTH / 2;
      // bên trái (u = 0) / bên phải (u = 1); toạ độ cảnh: x, y lên, z = −y
      pos.setXYZ(i * 2, p.x - rx * w, y, -(p.y - ry * w));
      pos.setXYZ(i * 2 + 1, p.x + rx * w, y, -(p.y + ry * w));
      uv.setXY(i * 2, 0, along / ARROW_M);
      uv.setXY(i * 2 + 1, 1, along / ARROW_M);
    }
    pos.needsUpdate = true;
    uv.needsUpdate = true;
    mesh.geometry.setDrawRange(0, (pts.length - 1) * 6);
  });
  return <primitive object={mesh} />;
}

function labelTexture(text: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 96;
  const g = c.getContext("2d")!;
  g.fillStyle = "#F5C431";
  g.beginPath();
  g.roundRect(4, 4, 248, 88, 22);
  g.fill();
  g.strokeStyle = "#1F2A44";
  g.lineWidth = 6;
  g.stroke();
  g.fillStyle = "#1F2A44";
  g.font = "800 48px 'Be Vietnam Pro', system-ui, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 128, 52);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Biển "Nhà em" nổi trên cửa nhà xuất phát + vòng sáng trước cửa (chỉ khi cửa nằm trong cửa sổ bản đồ đang dựng). */
export function HomeMarker({ run, kit }: { run: JourneyRun; kit: StreetKit }) {
  const home = run.trip?.home;
  const tex = useMemo(() => labelTexture("Nhà em"), []);
  useEffect(() => () => tex.dispose(), [tex]);
  if (!home) return null;
  const x = home.door.x - run.origin.x;
  const y = home.door.y - run.origin.y;
  if (Math.hypot(x, y) > 400) return null;
  const ground = run.map.where.roadAt({ x, y }) ? 0.03 : (rampHeightAt(kit, { x, y }) ?? 0.17) + 0.02;
  return (
    <group position={[x, 0, -y]}>
      <sprite position={[0, 3.3, 0]} scale={[1.7, 0.64, 1]} renderOrder={4}>
        <spriteMaterial map={tex} depthWrite={false} depthTest={false} toneMapped={false} />
      </sprite>
      <mesh position={[0, ground, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.7, 0.95, 32]} />
        <meshBasicMaterial color="#F5C431" toneMapped={false} />
      </mesh>
    </group>
  );
}
