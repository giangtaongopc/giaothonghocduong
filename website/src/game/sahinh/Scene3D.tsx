// Cảnh 3D sân sa hình – camera bám SAU LƯNG XE như game đua (người dùng chốt 19/10). Mô phỏng chạy ở trang (bước cố
// định); cảnh này chỉ ĐỌC trạng thái xe mỗi khung hình để vẽ. Hệ toạ độ: sân (x đông, y bắc) → three (x, z = −y).
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { PHYSICS } from "./config";
import type { Course, Pt } from "./course";
import type { SaSession } from "./session";
import { createModel } from "../drive/vehicleModels";
import { SceneLights } from "../components/SafeCanvas";

const Y = { lane: 0.004, line: 0.008, arrow: 0.01 };

/** Dải phẳng (vạch sơn) dọc đường gấp khúc. */
function ribbon(lines: Pt[][], width: number, y: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const h = width / 2;
  for (const pl of lines)
    for (let i = 1; i < pl.length; i++) {
      const a = pl[i - 1];
      const b = pl[i];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = (-dy / len) * h;
      const ny = (dx / len) * h;
      // kéo dài nhẹ hai đầu để các đoạn nối liền
      const ex = (dx / len) * h;
      const ey = (dy / len) * h;
      const p = [
        [a.x - ex + nx, a.y - ey + ny],
        [a.x - ex - nx, a.y - ey - ny],
        [b.x + ex + nx, b.y + ey + ny],
        [b.x + ex - nx, b.y + ey - ny],
      ].map(([x, yy]) => [x, y, -yy]);
      pos.push(...p[0], ...p[1], ...p[2], ...p[2], ...p[1], ...p[3]);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

function rectOutline(r: { minX: number; minY: number; maxX: number; maxY: number }): Pt[][] {
  return [
    [
      { x: r.minX, y: r.minY },
      { x: r.maxX, y: r.minY },
      { x: r.maxX, y: r.maxY },
      { x: r.minX, y: r.maxY },
      { x: r.minX, y: r.minY },
    ],
  ];
}

/** Mũi tên phẳng chỉ hướng dọc lộ trình. */
function routeArrows(route: Pt[], every = 2.2): THREE.BufferGeometry {
  const pos: number[] = [];
  let acc = 0;
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1];
    const b = route[i];
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    acc += d;
    if (acc < every || d < 1e-6) continue;
    acc = 0;
    const ux = (b.x - a.x) / d;
    const uy = (b.y - a.y) / d;
    const tip = [b.x + ux * 0.3, b.y + uy * 0.3];
    const l = [b.x - ux * 0.2 - uy * 0.22, b.y - uy * 0.2 + ux * 0.22];
    const r = [b.x - ux * 0.2 + uy * 0.22, b.y - uy * 0.2 - ux * 0.22];
    for (const p of [tip, r, l]) pos.push(p[0], Y.arrow, -p[1]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** Biển chữ dạng sprite (vẽ bằng canvas, không chèn phần tử trang web – gỡ cảnh an toàn). */
function labelSprite(text: string): THREE.Sprite {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.font = "bold 56px 'Be Vietnam Pro', Arial, sans-serif";
  const w = Math.min(500, ctx.measureText(text).width + 48);
  ctx.fillStyle = "rgba(31,42,68,0.9)";
  ctx.beginPath();
  ctx.roundRect((512 - w) / 2, 14, w, 100, 28);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false }));
  sp.scale.set(3.4, 0.85, 1);
  return sp;
}

function CourseMeshes({ course }: { course: Course }) {
  const geo = useMemo(() => {
    const p = course.pavement;
    const surfaces = course.surfaces.map((s) => {
      if (s.kind === "rect") {
        const g = new THREE.PlaneGeometry(s.rect.maxX - s.rect.minX, s.rect.maxY - s.rect.minY);
        g.rotateX(-Math.PI / 2);
        g.translate((s.rect.minX + s.rect.maxX) / 2, Y.lane, -(s.rect.minY + s.rect.maxY) / 2);
        return { g, bumps: !!s.bumps };
      }
      const g = new THREE.RingGeometry(s.r0, s.r1, 72);
      g.rotateX(-Math.PI / 2);
      g.translate(s.cx, Y.lane, -s.cy);
      return { g, bumps: false };
    });
    const pave = new THREE.PlaneGeometry(p.maxX - p.minX, p.maxY - p.minY);
    pave.rotateX(-Math.PI / 2);
    pave.translate((p.minX + p.maxX) / 2, 0, -(p.minY + p.maxY) / 2);
    const strips = course.bumpStrips.map((r) => {
      const g = new THREE.BoxGeometry(r.maxX - r.minX, 0.05, r.maxY - r.minY);
      g.translate((r.minX + r.maxX) / 2, 0.025, -(r.minY + r.maxY) / 2);
      return g;
    });
    return {
      pave,
      surfaces,
      strips,
      lines: ribbon(course.lines, course.lineHalf * 2, Y.line),
      obstacles: ribbon(course.obstacles, 0.16, Y.line + 0.001),
      marks: ribbon(course.marks, 0.25, Y.line),
      startBox: ribbon(rectOutline(course.start), 0.1, Y.line),
      finishBox: ribbon(rectOutline(course.finish), 0.1, Y.line),
      arrows: routeArrows(course.route),
      labels: course.labels.map((l) => {
        const sp = labelSprite(l.text);
        sp.position.set(l.x, 1.6, -l.y);
        return sp;
      }),
    };
  }, [course]);

  useEffect(
    () => () => {
      geo.pave.dispose();
      for (const s of geo.surfaces) s.g.dispose();
      for (const s of geo.strips) s.dispose();
      for (const k of ["lines", "obstacles", "marks", "startBox", "finishBox", "arrows"] as const) geo[k].dispose();
      for (const sp of geo.labels) {
        sp.material.map?.dispose();
        sp.material.dispose();
      }
    },
    [geo],
  );

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[4, -0.02, -2]} receiveShadow>
        <planeGeometry args={[220, 220]} />
        <meshStandardMaterial color="#9CC37E" />
      </mesh>
      <mesh geometry={geo.pave} receiveShadow>
        <meshStandardMaterial color="#6B7280" />
      </mesh>
      {geo.surfaces.map((s, i) => (
        <mesh key={i} geometry={s.g} receiveShadow>
          <meshStandardMaterial color={s.bumps ? "#4B5058" : "#535A66"} />
        </mesh>
      ))}
      {geo.strips.map((g, i) => (
        <mesh key={i} geometry={g} castShadow receiveShadow>
          <meshStandardMaterial color="#8A6A3A" />
        </mesh>
      ))}
      <mesh geometry={geo.lines}>
        <meshStandardMaterial color="#FAFAF5" side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo.obstacles}>
        <meshStandardMaterial color="#FFC20E" side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo.marks}>
        <meshStandardMaterial color="#2BA84A" side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo.startBox}>
        <meshStandardMaterial color="#FFC20E" side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo.finishBox}>
        <meshStandardMaterial color="#2BA84A" side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo.arrows}>
        <meshBasicMaterial color="#FFD54A" transparent opacity={0.75} side={THREE.DoubleSide} />
      </mesh>
      {geo.labels.map((sp) => (
        <primitive key={sp.uuid} object={sp} />
      ))}
      {course.labels.map((l) => (
        <group key={l.text} position={[l.x, 0, -l.y]}>
          <mesh position={[0, 0.6, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 1.2, 8]} />
            <meshStandardMaterial color="#1F2A44" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Bike({ session, reducedMotion }: { session: MutableRefObject<SaSession | null>; reducedMotion: boolean }) {
  const model = useMemo(() => createModel("motorbike"), []);
  const group = useRef<THREE.Group>(null);
  const lean = useRef<THREE.Group>(null);
  // mỗi bên một vật liệu dùng chung cho đèn trước + sau
  const lamps = useMemo(
    () => ({
      left: new THREE.MeshStandardMaterial({ color: "#FFB000", emissive: "#FF9800", emissiveIntensity: 0 }),
      right: new THREE.MeshStandardMaterial({ color: "#FFB000", emissive: "#FF9800", emissiveIntensity: 0 }),
    }),
    [],
  );
  const { camera } = useThree();
  const camPos = useRef(new THREE.Vector3());
  const camLook = useRef(new THREE.Vector3());
  const init = useRef(false);

  useEffect(
    () => () => {
      model.paint.dispose();
      model.fixed.dispose();
      lamps.left.dispose();
      lamps.right.dispose();
    },
    [model, lamps],
  );

  useFrame((_, dt) => {
    const s = session.current;
    const g = group.current;
    if (!s || !g) return;
    const b = s.bike;
    g.position.set(b.x, 0, -b.y);
    g.rotation.y = -b.heading;
    if (lean.current) {
      const latA = (b.v * b.v * Math.tan(b.steer)) / PHYSICS.wheelbase;
      const wob = reducedMotion ? 0 : b.risk * 0.08 * Math.sin(s.t * 9);
      lean.current.rotation.z = b.fallen ? -1.3 : -Math.max(-0.45, Math.min(0.45, Math.atan(latA / 9.81))) + wob;
    }
    const blink = s.t % 0.66 < 0.33;
    lamps.left.emissiveIntensity = s.signal === "left" && blink ? 2.5 : 0;
    lamps.right.emissiveIntensity = s.signal === "right" && blink ? 2.5 : 0;

    // ---- camera bám sau lưng; ngoái đầu: camera ra phía trước-bên, nhìn về phía sau bên đó ----
    const dir = new THREE.Vector3(Math.sin(b.heading), 0, -Math.cos(b.heading));
    const right = new THREE.Vector3(Math.cos(b.heading), 0, Math.sin(b.heading));
    const base = new THREE.Vector3(b.x, 0, -b.y);
    const look = s.looking;
    const wantPos = base.clone();
    const wantLook = base.clone();
    if (look) {
      const side = look === "left" ? -1 : 1;
      wantPos.addScaledVector(dir, -0.2).addScaledVector(right, side * 0.35).setY(1.6);
      wantLook.addScaledVector(dir, -7).addScaledVector(right, side * 2.5).setY(0.6);
    } else {
      wantPos.addScaledVector(dir, -4.6).setY(2.4);
      wantLook.addScaledVector(dir, 3.5).setY(0.4);
    }
    const k = !init.current || reducedMotion ? 1 : 1 - Math.exp(-dt * (look ? 9 : 4.5));
    init.current = true;
    camPos.current.lerp(wantPos, k);
    camLook.current.lerp(wantLook, k);
    camera.position.copy(camPos.current);
    camera.lookAt(camLook.current);
  });

  return (
    <group ref={group}>
      <group ref={lean}>
        {/* mô hình: gốc tại cản trước, đầu xe hướng −Z, bánh sau ở z = 1.6 → dời để bánh sau nằm ở gốc */}
        <group position={[0, 0, -1.6]}>
          <mesh geometry={model.paint} castShadow>
            <meshStandardMaterial vertexColors color="#E63946" />
          </mesh>
          <mesh geometry={model.fixed} castShadow>
            <meshStandardMaterial vertexColors />
          </mesh>
          {(
            [
              [-0.2, lamps.left],
              [0.2, lamps.right],
            ] as const
          ).map(([x, mat]) =>
            [0.25, 1.86].map((z) => (
              <mesh key={`${x}:${z}`} position={[x, 0.85, z]} material={mat}>
                <sphereGeometry args={[0.045, 8, 6]} />
              </mesh>
            )),
          )}
        </group>
      </group>
    </group>
  );
}

/** Dựng sẵn shader một lần rồi báo "sẵn sàng" sau khi đã vẽ được vài khung hình – trang chờ tới đó mới đếm ngược. */
function ReadySignal({ onReady }: { onReady?: () => void }) {
  const { gl, scene, camera } = useThree();
  const frames = useRef(0);
  const done = useRef(false);
  useEffect(() => {
    try {
      gl.compile(scene, camera);
    } catch {
      /* không bắt buộc */
    }
  }, [gl, scene, camera]);
  useFrame(() => {
    frames.current += 1;
    if (!done.current && frames.current >= 3) {
      done.current = true;
      onReady?.();
    }
  });
  return null;
}

export function SaScene3D({
  session,
  course,
  reducedMotion,
  onReady,
}: {
  session: MutableRefObject<SaSession | null>;
  course: Course;
  reducedMotion: boolean;
  onReady?: () => void;
}) {
  const cx = (course.pavement.minX + course.pavement.maxX) / 2;
  const cy = (course.pavement.minY + course.pavement.maxY) / 2;
  return (
    <>
      <SceneLights target={[cx, 0, -cy]} />
      <CourseMeshes course={course} />
      <Bike session={session} reducedMotion={reducedMotion} />
      <ReadySignal onReady={onReady} />
    </>
  );
}
