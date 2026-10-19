// Cảnh 3D sân sa hình – camera bám SAU LƯNG XE như game đua (người dùng chốt 19/10). Mô phỏng chạy ở trang (bước cố
// định); cảnh này chỉ ĐỌC trạng thái xe mỗi khung hình để vẽ. Hệ toạ độ: sân (x đông, y bắc) → three (x, z = −y).
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { easing } from "maath";
import * as THREE from "three";
import { AIDS, STEP_DT } from "./config";
import { type Course, type Pt, lineClearance } from "./course";
import { frontWheel, predictPath } from "./physics";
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
      const g = new THREE.RingGeometry(s.r0, s.r1, 180);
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
        <meshStandardMaterial color="#FAFAF5" side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      <mesh geometry={geo.obstacles}>
        <meshStandardMaterial color="#FFC20E" side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      <mesh geometry={geo.marks}>
        <meshStandardMaterial color="#2BA84A" side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      <mesh geometry={geo.startBox}>
        <meshStandardMaterial color="#FFC20E" side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      <mesh geometry={geo.finishBox}>
        <meshStandardMaterial color="#2BA84A" side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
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

export type CamMode = "lai" | "sau";

function Bike({ session, reducedMotion, camMode }: { session: MutableRefObject<SaSession | null>; reducedMotion: boolean; camMode: MutableRefObject<CamMode> }) {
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
  const tmp = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3() }), []);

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
      // xe nghiêng khi vào cua theo độ nghiêng của mô hình chuyển động
      const wob = reducedMotion ? 0 : b.risk * 0.08 * Math.sin(s.t * 9);
      lean.current.rotation.z = b.fallen ? -1.3 : -b.lean + wob;
    }
    const blink = s.t % 0.66 < 0.33;
    lamps.left.emissiveIntensity = s.signal === "left" && blink ? 2.5 : 0;
    lamps.right.emissiveIntensity = s.signal === "right" && blink ? 2.5 : 0;

    // ---- CAMERA: góc người lái (mặc định) / sau lưng; tự nhìn trước vào khúc cua theo lộ trình; ngoái đầu ----
    const dirX = Math.sin(b.heading);
    const dirZ = -Math.cos(b.heading);
    const rightX = Math.cos(b.heading);
    const rightZ = Math.sin(b.heading);
    const look = s.looking;
    const ahead = s.tracker.pointAhead(5.5);
    if (look) {
      const side = look === "left" ? -1 : 1;
      tmp.pos.set(b.x - dirX * 0.2 + rightX * side * 0.35, 1.6, -b.y - dirZ * 0.2 + rightZ * side * 0.35);
      tmp.look.set(b.x - dirX * 7 + rightX * side * 2.5, 0.6, -b.y - dirZ * 7 + rightZ * side * 2.5);
    } else if (camMode.current === "lai") {
      // cao, gần, CHÚC XUỐNG mặt đường phía trước (người lái nằm thấp ở giữa dưới, không che vạch);
      // điểm nhìn kéo về phía lộ trình sắp tới để tự nhìn trước vào khúc cua
      tmp.pos.set(b.x - dirX * 1.7, 3.4, -b.y - dirZ * 1.7);
      const fx = b.x + dirX * 5;
      const fz = -b.y + dirZ * 5;
      // chỉ nhìn theo lộ trình khi điểm đó ở PHÍA TRƯỚC và không quá xa (xe lạc khỏi lộ trình thì nhìn thẳng)
      const ax = ahead.x - b.x;
      const ay = ahead.y - b.y;
      const ad = Math.hypot(ax, ay);
      const w = ad > 0.5 && ad < 9 && (ax * Math.sin(b.heading) + ay * Math.cos(b.heading)) / ad > 0.3 ? 0.45 : 0;
      tmp.look.set(fx * (1 - w) + ahead.x * w, 0, fz * (1 - w) - ahead.y * w);
    } else {
      tmp.pos.set(b.x - dirX * 4.6, 2.4, -b.y - dirZ * 4.6);
      tmp.look.set(b.x + dirX * 3.5, 0.4, -b.y + dirZ * 3.5);
    }
    if (!init.current || reducedMotion) {
      camPos.current.copy(tmp.pos);
      camLook.current.copy(tmp.look);
      init.current = true;
    } else {
      easing.damp3(camPos.current, tmp.pos, look ? 0.08 : 0.18, dt);
      easing.damp3(camLook.current, tmp.look, look ? 0.08 : 0.22, dt);
    }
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

export interface AidFlags {
  predict: boolean;
  ideal: boolean;
  nearLine: boolean;
}

const PRED_N = Math.round(AIDS.predictSec / AIDS.predictStep) + 1;

/** Hỗ trợ canh vạch trong cảnh 3D: đường dự đoán, vệt đường lý tưởng, mép vạch sáng khi bánh xe tới gần. */
function Aids({ session, course, flags }: { session: MutableRefObject<SaSession | null>; course: Course; flags: AidFlags }) {
  const ideal = useMemo(() => ribbon([course.route], 0.32, Y.line - 0.001), [course]);
  const pred = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((PRED_N - 1) * 6 * 3), 3));
    return g;
  }, []);
  const glowL = useRef<THREE.Mesh>(null);
  const glowR = useRef<THREE.Mesh>(null);
  useEffect(
    () => () => {
      ideal.dispose();
      pred.dispose();
    },
    [ideal, pred],
  );

  useFrame(() => {
    const s = session.current;
    if (!s) return;
    const b = s.bike;
    if (flags.predict && s.last) {
      const pts = predictPath(b, s.last, AIDS.predictSec, AIDS.predictStep, STEP_DT, s.params);
      const arr = pred.getAttribute("position") as THREE.BufferAttribute;
      const h = 0.18;
      let o = 0;
      for (let i = 1; i < PRED_N; i++) {
        const a = pts[Math.min(i - 1, pts.length - 1)];
        const c = pts[Math.min(i, pts.length - 1)];
        const dx = c.x - a.x;
        const dy = c.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = (-dy / len) * h;
        const ny = (dx / len) * h;
        const q = [
          [a.x + nx, a.y + ny],
          [a.x - nx, a.y - ny],
          [c.x + nx, c.y + ny],
          [c.x - nx, c.y - ny],
        ];
        for (const k of [0, 1, 2, 2, 1, 3]) {
          arr.setXYZ(o++, q[k][0], Y.arrow + 0.002, -q[k][1]);
        }
      }
      arr.needsUpdate = true;
      pred.computeBoundingSphere();
    }
    if (flags.nearLine) {
      const c = lineClearance(course, [frontWheel(b, s.params), b], b.heading);
      for (const [ref, gap, at] of [
        [glowL, c.left, c.leftAt],
        [glowR, c.right, c.rightAt],
      ] as const) {
        const m = ref.current;
        if (!m) continue;
        const show = at !== null && gap < AIDS.nearLineWarn;
        m.visible = show;
        if (show && at) {
          m.position.set(at.x, Y.line + 0.003, -at.y);
          (m.material as THREE.MeshBasicMaterial).opacity = 0.35 + 0.6 * (1 - gap / AIDS.nearLineWarn);
        }
      }
    }
  });

  return (
    <group>
      {flags.ideal && (
        <mesh geometry={ideal}>
          <meshBasicMaterial color="#2BA84A" transparent opacity={0.45} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
      {flags.predict && (
        <mesh geometry={pred} frustumCulled={false}>
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.35} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
      {flags.nearLine &&
        [glowL, glowR].map((r, i) => (
          <mesh key={i} ref={r} rotation-x={-Math.PI / 2} visible={false}>
            <circleGeometry args={[0.35, 24]} />
            <meshBasicMaterial color="#E5383B" transparent opacity={0.8} depthWrite={false} />
          </mesh>
        ))}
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
  camMode,
  aids,
}: {
  session: MutableRefObject<SaSession | null>;
  course: Course;
  reducedMotion: boolean;
  onReady?: () => void;
  camMode: MutableRefObject<CamMode>;
  aids: AidFlags;
}) {
  const cx = (course.pavement.minX + course.pavement.maxX) / 2;
  const cy = (course.pavement.minY + course.pavement.maxY) / 2;
  return (
    <>
      <SceneLights target={[cx, 0, -cy]} />
      <CourseMeshes course={course} />
      <Aids session={session} course={course} flags={aids} />
      <Bike session={session} reducedMotion={reducedMotion} camMode={camMode} />
      <ReadySignal onReady={onReady} />
    </>
  );
}
