// Hình 3D cho điều kiện môi trường (nhóm 12: mưa, nắng thấp, đèn pha, sương mù, đường tối). Số liệu lấy từ `scene.moiTruong` qua
// diemMu/scene/moiTruong.ts – cùng nguồn với mảng tím và hình 2D. Mọi chuyển động tính theo đồng hồ cảnh (layT) nên tua lại vẫn khớp.
//  – Góc "Mắt bạn" / "Theo sau": sương, bóng tối dày đúng quãng nhìn của Bạn. Góc nhìn chung (Toàn cảnh, Trên cao, khung nhỏ) nhẹ hơn để
//    người xem vẫn thấy hết các xe.
//  – Mắt bạn có thêm lớp phủ: giọt nước trên kính mũ, màn lóa, tấm chắn nắng (KhungNho vẽ TRƯỚC khung Toàn cảnh nhỏ nên không che khung đó).
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { denXe, mucLoa, quangNhin } from "@/diemMu/scene/moiTruong";
import { caoDo, hienXe, laNguoiDiBo, poseOf } from "@/diemMu/scene/engine";
import { matCua } from "@/diemMu/scene/tamNhin";
import type { MoiTruong, Scene, SceneActor, VariantId, Vocab } from "@/diemMu/scene/types";
import { chiTrongHam } from "@/diemMu/scene/ham";
import { ManToi } from "./Ham";
import { LOP_KHUNG_NHO, type LopPhu } from "./MatBan";

/** Lớp three.js chỉ máy "Mắt bạn" thấy (quầng chói của mặt trời). */
const LOP_MAT_BAN = 6;

/** Màu trời + sương, độ sáng, hướng nắng theo điều kiện. */
export const TROI: Record<MoiTruong["loai"], { mau: string; sang: number; nang?: [number, number, number] }> = {
  mua: { mau: "#AAB6C2", sang: 0.72 },
  suong: { mau: "#D3DBE0", sang: 0.85 },
  nang: { mau: "#FBDDAF", sang: 0.95, nang: [90, 22, 8] },
  loa: { mau: "#101A33", sang: 0.2 },
  toi: { mau: "#101A33", sang: 0.2 },
  ham: { mau: "#2A3238", sang: 0.85 },
};
/** Trời + độ sáng của cảnh; cảnh có cửa hầm thì bên ngoài vẫn là trời nắng bình thường. */
export const troiCua = (mt?: MoiTruong): { mau?: string; sang: number; nang?: [number, number, number] } | undefined =>
  mt && (mt.loai === "ham" && mt.cua ? { sang: 1 } : TROI[mt.loai]);

const anh = new Map<string, THREE.CanvasTexture>();
function veAnh(ten: string, w: number, h: number, ve: (c: CanvasRenderingContext2D) => void) {
  let t = anh.get(ten);
  if (t) return t;
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d");
  if (c) ve(c);
  t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  anh.set(ten, t);
  return t;
}
const quang = (ten: string, moc: [number, string][]) =>
  veAnh(ten, 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [k, m] of moc) g.addColorStop(k, m);
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
const anhDen = () =>
  quang("den", [
    [0, "rgba(255,255,255,1)"],
    [0.18, "rgba(255,250,225,0.95)"],
    [0.45, "rgba(255,240,190,0.35)"],
    [1, "rgba(255,235,180,0)"],
  ]);
const anhHau = () =>
  quang("hau", [
    [0, "rgba(255,120,110,1)"],
    [0.3, "rgba(255,30,30,0.85)"],
    [1, "rgba(255,0,0,0)"],
  ]);
const anhChoi = () =>
  quang("choi", [
    [0, "rgba(255,255,250,1)"],
    [0.5, "rgba(255,248,220,0.97)"],
    [0.75, "rgba(255,236,185,0.6)"],
    [1, "rgba(255,225,160,0)"],
  ]);
const anhBui = () =>
  quang("bui", [
    [0, "rgba(236,241,245,0.9)"],
    [0.5, "rgba(226,233,239,0.55)"],
    [1, "rgba(220,228,235,0)"],
  ]);
/** Vệt đèn trên mặt đường: gốc ở mép trái (u = 0), loe dần, nhạt dần về xa. */
const anhNon = () =>
  veAnh("non", 256, 128, (c) => {
    const d = c.createImageData(256, 128);
    for (let y = 0; y < 128; y++)
      for (let x = 0; x < 256; x++) {
        const u = x / 255;
        const v = Math.abs(y - 63.5) / 63.5;
        const nua = 0.16 + 0.84 * Math.sqrt(u);
        const ngang = Math.max(0, 1 - (v / nua) ** 2);
        const i = (y * 256 + x) * 4;
        d.data[i] = 255;
        d.data[i + 1] = 242;
        d.data[i + 2] = 200;
        d.data[i + 3] = 255 * ngang * (1 - u) ** 0.8 * Math.min(1, u * 12);
      }
    c.putImageData(d, 0, 0);
  });
/** Giả ngẫu nhiên có hạt giống – chỉ để hình trông tự nhiên. */
const hatGiong = (a: number) => () => (a = (a * 1103515245 + 12345) >>> 0) / 4294967296;
const anhGiot = () =>
  veAnh("giot", 1024, 576, (c) => {
    const r = hatGiong(777);
    c.fillStyle = "rgba(222,230,238,0.34)";
    c.fillRect(0, 0, 1024, 576);
    for (let i = 0; i < 210; i++) {
      const x = r() * 1024;
      const y = r() * 576;
      const b = 4 + r() ** 3 * 24;
      if (i % 7 === 0) {
        // vệt nước chảy
        const g = c.createLinearGradient(0, y - 120, 0, y);
        g.addColorStop(0, "rgba(255,255,255,0)");
        g.addColorStop(1, "rgba(245,250,255,0.4)");
        c.fillStyle = g;
        c.fillRect(x - b * 0.45, y - 120, b * 0.9, 120);
      }
      const g = c.createRadialGradient(x - b * 0.3, y - b * 0.35, b * 0.1, x, y, b);
      g.addColorStop(0, "rgba(255,255,255,0.9)");
      g.addColorStop(0.45, "rgba(205,217,228,0.55)");
      g.addColorStop(0.9, "rgba(120,138,156,0.5)");
      g.addColorStop(1, "rgba(120,138,156,0)");
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(x, y, b * 0.85, b, 0, 0, Math.PI * 2);
      c.fill();
    }
  });

// ───────── mưa quanh Bạn ─────────
const N_MUA = 1300;
const NUA = 22;
const CAO = 15;
function Mua({ scene, variant, player, layT }: { scene: Scene; variant: VariantId; player: SceneActor; layT: () => number }) {
  const giot = useMemo(() => {
    const r = hatGiong(12345);
    return Array.from({ length: N_MUA }, () => [r() * 2 * NUA, r() * CAO, r() * 2 * NUA] as const);
  }, []);
  const vat = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N_MUA * 6), 3));
    const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: "#EEF4FA", transparent: true, opacity: 0.6, depthWrite: false, fog: false }));
    l.frustumCulled = false;
    return l;
  }, []);
  useEffect(
    () => () => {
      vat.geometry.dispose();
      (vat.material as THREE.Material).dispose();
    },
    [vat],
  );
  const gio = useRef(0);
  useFrame((_, dt) => {
    gio.current += Math.min(dt, 0.1); // mưa vẫn rơi khi đang tạm dừng
    const p = poseOf(scene, variant, player, layT());
    const quanh = (v: number, c: number) => c - NUA + ((((v - c) % (2 * NUA)) + 2 * NUA) % (2 * NUA));
    const pos = vat.geometry.attributes.position as THREE.BufferAttribute;
    const a = pos.array as Float32Array;
    giot.forEach(([sx, sy, sz], i) => {
      const y = CAO - ((sy + gio.current * 14) % CAO);
      const x = quanh(sx, p.x);
      const z = quanh(sz, -p.y);
      a.set([x, y, z, x + 0.07, y + 0.6, z], i * 6);
    });
    pos.needsUpdate = true;
  });
  return <primitive object={vat} />;
}

/** Vũng nước trên mặt đường. */
function VungNuoc({ scene }: { scene: Scene }) {
  const ds = useMemo(() => {
    const r = hatGiong(99);
    const [x0, , x1] = scene.bounds;
    return Array.from({ length: 16 }, (_, i) => [x0 + ((x1 - x0) * (i + r())) / 16, (r() * 2 - 1) * 2.7, 0.8 + r() * 1.5, 0.3 + r() * 0.3] as const);
  }, [scene]);
  return (
    <>
      {ds.map(([x, y, a, b], i) => (
        <mesh key={i} position={[x, 0.05, -y]} rotation={[-Math.PI / 2, 0, 0]} scale={[a, b, 1]} renderOrder={1}>
          <circleGeometry args={[1, 20]} />
          <meshBasicMaterial color="#C3D2DF" transparent opacity={0.4} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}

/** Bụi nước bánh xe tải hất lên phía sau: dày khi xe chạy nhanh, tan khi xe dừng. */
const N_BUI = 16;
function BuiNuoc({ scene, vocab, variant, actor, layT }: { scene: Scene; vocab: Vocab; variant: VariantId; actor: SceneActor; layT: () => number }) {
  const g = useRef<THREE.Group>(null);
  const L = vocab.vehicles[actor.type]?.L ?? 7.5;
  useFrame(() => {
    const t = layT();
    g.current?.children.forEach((o, i) => {
      const s = o as THREE.Sprite;
      const tuoi = (t * 0.9 + i / N_BUI) % 1; // 0 = vừa hất lên, 1 = tan
      const p = poseOf(scene, variant, actor, Math.max(0, t - tuoi * 0.7));
      const lui = L / 2 + 0.3 + tuoi * 2.5;
      const ngang = ((i * 7) % N_BUI) / (N_BUI - 1) - 0.5;
      s.position.set(p.x - lui * Math.cos(p.h) - ngang * 2.4 * Math.sin(p.h), 0.45 + tuoi * 1.5, -(p.y - lui * Math.sin(p.h) + ngang * 2.4 * Math.cos(p.h)));
      s.scale.setScalar(1.3 + tuoi * 2.6);
      s.material.opacity = Math.min(1, p.v / 9) * 0.75 * (1 - tuoi);
    });
  });
  return (
    <group ref={g}>
      {Array.from({ length: N_BUI }, (_, i) => (
        <sprite key={i} renderOrder={5}>
          <spriteMaterial map={anhBui()} transparent depthWrite={false} fog={false} />
        </sprite>
      ))}
    </group>
  );
}

// ───────── đèn xe ─────────
const DAI = { tat: 0, gan: 22, xa: 45 } as const;
function DenXe({
  scene,
  vocab,
  variant,
  actor,
  layT,
  matBan,
  dem,
}: {
  scene: Scene;
  vocab: Vocab;
  variant: VariantId;
  actor: SceneActor;
  layT: () => number;
  matBan: boolean;
  dem: boolean;
}) {
  const d = vocab.vehicles[actor.type];
  const L = d?.L ?? 2;
  const hai = L > 3; // ô tô: hai đèn
  const ngang = hai ? ((d?.W ?? 1.8) / 2) * 0.72 : 0;
  const cao = hai ? (L > 6 ? 0.95 : 0.72) : 0.9;
  const g = useRef<THREE.Group>(null);
  const truoc = useRef<THREE.Group>(null);
  const hau = useRef<THREE.Group>(null);
  const non = useRef<THREE.Mesh>(null);
  useEffect(() => {
    // đèn trước xe Bạn sát mắt: chỉ khung nhỏ thấy
    truoc.current?.traverse((o) => o.layers.set(matBan && actor.role === "player" ? LOP_KHUNG_NHO : 0));
  }, [matBan, actor]);
  useFrame(() => {
    const t = layT();
    const p = poseOf(scene, variant, actor, t);
    const k = denXe(scene, variant, actor.id, t);
    if (!g.current) return;
    g.current.visible = k !== "tat" && hienXe(scene, variant, actor, t);
    g.current.position.set(p.x, caoDo(scene, p.x, p.y), -p.y);
    g.current.rotation.y = p.h;
    const c = (k === "xa" ? 3.4 : 1.15) * (dem ? 1 : 0.8);
    truoc.current?.children.forEach((s) => s.scale.set(c, c, 1));
    if (non.current) {
      // Mắt bạn: vệt đèn xe mình chỉ kéo tới hết quãng nhìn (không làm lộ bóng người ở xa hơn)
      const dai = Math.min(DAI[k] || 1, matBan && actor.role === "player" ? quangNhin(scene.moiTruong!, variant, t) : 99);
      non.current.scale.set(dai, k === "xa" ? 11 : 8, 1);
      non.current.position.x = L / 2 + dai / 2;
      (non.current.material as THREE.MeshBasicMaterial).opacity = dem ? (k === "xa" ? 0.75 : 0.6) : scene.moiTruong!.loai === "ham" ? 0.4 : 0.22;
    }
  });
  const ben = hai ? [-ngang, ngang] : [0];
  return (
    <group ref={g}>
      <group ref={truoc}>
        {ben.map((z) => (
          <sprite key={z} position={[L / 2 + 0.12, cao, z]} renderOrder={6}>
            <spriteMaterial map={anhDen()} transparent depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
          </sprite>
        ))}
      </group>
      <group ref={hau}>
        {ben.map((z) => (
          <sprite key={z} position={[-L / 2 - 0.1, cao, z]} scale={[0.7, 0.7, 1]} renderOrder={6}>
            <spriteMaterial map={anhHau()} transparent depthWrite={false} />
          </sprite>
        ))}
      </group>
      <mesh ref={non} position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={anhNon()} transparent depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </mesh>
    </group>
  );
}

/** Đèn chiếu thật của xe Bạn ban đêm: soi sáng người, cây, nhà trong tầm đèn. Luôn bật, chỉ đổi độ xa (không biên dịch lại shader). */
function DenSoi({ scene, variant, player, layT }: { scene: Scene; variant: VariantId; player: SceneActor; layT: () => number }) {
  const den = useMemo(() => {
    const l = new THREE.SpotLight("#FFF1CF", 0, 30, 0.5, 0.6, 0);
    return l;
  }, []);
  useFrame(() => {
    const t = layT();
    const p = poseOf(scene, variant, player, t);
    const k = denXe(scene, variant, player.id, t);
    den.position.set(p.x + Math.cos(p.h), 1, -(p.y + Math.sin(p.h)));
    den.target.position.set(p.x + 20 * Math.cos(p.h), 0.4, -(p.y + 20 * Math.sin(p.h)));
    den.distance = DAI[k] * 1.25 || 1;
    den.intensity = k === "tat" ? 0 : 3.2;
  });
  return (
    <>
      <primitive object={den} />
      <primitive object={den.target} />
    </>
  );
}

// ───────── nắng thấp ─────────
/** Mặt trời ở xa + quầng chói đặt đúng ở quãng nhìn: vật gần hơn quãng nhìn đứng trước quầng (thấy), vật xa hơn chìm trong quầng. */
function NangThap({ scene, variant, player, layT, matBan }: { scene: Scene; variant: VariantId; player: SceneActor; layT: () => number; matBan: boolean }) {
  const mt = scene.moiTruong!;
  const choi = mt.choi!;
  const troi = useRef<THREE.Sprite>(null);
  const q = useRef<THREE.Sprite>(null);
  const mo = useRef<THREE.Sprite>(null);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    q.current?.layers.set(LOP_MAT_BAN);
    mo.current?.layers.set(LOP_MAT_BAN);
    if (matBan) camera.layers.enable(LOP_MAT_BAN);
    return () => camera.layers.disable(LOP_MAT_BAN);
  }, [camera, matBan]);
  useFrame(() => {
    const t = layT();
    const p = poseOf(scene, variant, player, t);
    const cx = Math.cos(choi.huong);
    const cy = Math.sin(choi.huong);
    troi.current?.position.set(p.x + 190 * cx, 24, -(p.y + 190 * cy));
    if (troi.current) troi.current.visible = !mt.cua;
    if (q.current) {
      // cửa ra của hầm: quầng sáng đứng ở miệng hầm khi còn ở trong, ra ngoài thì đi trước mắt đúng quãng nhìn
      const R = mt.cua ? Math.max(mt.cua.x + 1 - p.x, quangNhin(mt, variant, t)) : quangNhin(mt, variant, t);
      const c = 2 * (mt.cua ? Math.min(R, 34) : R) * Math.tan(choi.nua) * 1.45;
      q.current.position.set(p.x + R * cx, 1.2 + R * 0.05, -(p.y + R * cy));
      q.current.scale.set(c, c, 1);
      q.current.material.opacity = Math.min(1, mucLoa(mt, variant, t) * 1.1);
      if (mo.current) {
        // quầng mờ rộng phủ lên mọi thứ: viền vùng chói mềm, không cắt ngang mặt đường
        mo.current.position.copy(q.current.position);
        mo.current.scale.set(c * 1.9, c * 1.5, 1);
        mo.current.material.opacity = mucLoa(mt, variant, t) * 0.4;
      }
    }
  });
  return (
    <>
      <sprite ref={troi} scale={[60, 60, 1]}>
        <spriteMaterial map={anhChoi()} transparent depthWrite={false} fog={false} />
      </sprite>
      <sprite ref={mo} renderOrder={8}>
        <spriteMaterial map={anhDen()} color="#FFF3CC" transparent depthWrite={false} depthTest={false} fog={false} />
      </sprite>
      <sprite ref={q} renderOrder={7}>
        <spriteMaterial map={anhChoi()} transparent depthWrite={false} fog={false} />
      </sprite>
    </>
  );
}

/** Mọi hiệu ứng thời tiết / ánh sáng của cảnh + độ dày sương, bóng tối theo góc máy. */
export function MoiTruong3D({
  scene,
  vocab,
  variant,
  player,
  layT,
  goc,
}: {
  scene: Scene;
  vocab: Vocab;
  variant: VariantId;
  player: SceneActor;
  layT: () => number;
  goc: string;
}) {
  const mt = scene.moiTruong!;
  const the = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const matBan = goc === "nguoi-lai";
  const dem = mt.loai === "loa" || mt.loai === "toi";
  useFrame(() => {
    const f = the.fog as THREE.Fog | null;
    if (!f) return;
    const t = layT();
    const R = quangNhin(mt, variant, t);
    if (mt.loai === "nang" || mt.loai === "ham") {
      f.near = 90;
      f.far = 260;
    } else if (matBan || goc === "theo-sau") {
      const them = matBan ? 0 : 8; // máy theo sau đứng sau xe 8 m
      const k = mt.loai === "mua" ? 1.35 : 1.15;
      f.near = them + R * (mt.loai === "suong" ? 0.15 : 0.45);
      f.far = them + R * k;
    } else {
      // góc nhìn chung: tính từ khoảng cách máy tới xe Bạn, người xem vẫn thấy hết các xe
      const p = poseOf(scene, variant, player, t);
      const d = Math.hypot(camera.position.x - p.x, camera.position.y, camera.position.z + p.y);
      f.near = d * (mt.loai === "suong" ? 0.6 : 0.9);
      f.far = mt.loai === "suong" ? d * 1.2 + 45 : d * 1.3 + (dem ? 130 : 95);
    }
    the.userData.suongNho = mt.loai === "suong" ? [10, 65] : [18, dem ? 150 : 110];
  }, -1);
  useEffect(
    () => () => {
      delete the.userData.suongNho;
    },
    [the],
  );
  // màn tối của hầm đặt theo mắt Bạn
  useEffect(() => {
    if (!matBan || mt.cua?.kieu !== "vao") return;
    camera.layers.enable(LOP_MAT_BAN);
    return () => camera.layers.disable(LOP_MAT_BAN);
  }, [camera, matBan, mt]);
  const viTriMat = (): [number, number] => {
    const m = matCua(scene, vocab, variant, player, layT());
    return [m.x, m.y];
  };
  const bui = scene.actors.find((a) => a.id === mt.buiNuoc);
  return (
    <>
      {mt.loai === "mua" && <Mua scene={scene} variant={variant} player={player} layT={layT} />}
      {mt.loai === "mua" && <VungNuoc scene={scene} />}
      {bui && <BuiNuoc scene={scene} vocab={vocab} variant={variant} actor={bui} layT={layT} />}
      {mt.cua?.kieu === "vao" && <ManToi scene={scene} lop={LOP_MAT_BAN} mat={viTriMat} quang={() => quangNhin(mt, variant, layT())} />}
      {mt.choi && mt.cua?.kieu !== "vao" && <NangThap scene={scene} variant={variant} player={player} layT={layT} matBan={matBan} />}
      {dem && <DenSoi scene={scene} variant={variant} player={player} layT={layT} />}
      {mt.loai !== "nang" &&
        scene.actors
          .filter((a) => !laNguoiDiBo(a.type, vocab))
          .map((a) => <DenXe key={a.id} scene={scene} vocab={vocab} variant={variant} actor={a} layT={layT} matBan={matBan} dem={dem} />)}
    </>
  );
}

/** Lớp phủ trước mắt Bạn (giọt nước trên kính, màn lóa, tấm chắn nắng) – KhungNho vẽ chồng lên khung chính. */
export function useLopPhu(scene: Scene, variant: VariantId, layT: () => number): LopPhu | undefined {
  const phu = useMemo(() => {
    const mt = scene.moiTruong;
    if (!mt || mt.loai === "suong" || mt.loai === "toi" || chiTrongHam(mt)) return undefined;
    const choiNang = mt.loai === "nang" || mt.cua?.kieu === "ra";
    const toi = mt.cua?.kieu === "vao";
    const s = new THREE.Scene();
    const may = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0, 1);
    const tam = (m: THREE.MeshBasicMaterialParameters) => {
      const x = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, ...m }));
      s.add(x);
      return x;
    };
    const mang = mt.loai === "mua" ? tam({ map: anhGiot() }) : tam({ color: toi ? "#05080B" : choiNang ? "#FFF0C8" : "#FFFFFF" });
    const chan = choiNang ? tam({ color: "#3A4250" }) : undefined;
    if (chan) {
      chan.scale.y = 0.2;
      chan.position.y = 0.4;
      chan.visible = false;
    }
    const che = scene.variants[variant].events.find((e) => e.type === "che_nang")?.t ?? Infinity;
    return {
      scene: s,
      may,
      capNhat: () => {
        const t = layT();
        mang.material.opacity =
          mt.loai === "mua"
            ? THREE.MathUtils.clamp(1 - (quangNhin(mt, variant, t) - 7) / 28, 0.3, 1)
            : mucLoa(mt, variant, t) * (toi ? 1 : choiNang ? 0.22 : 0.45);
        if (chan) chan.visible = t >= che;
      },
      bo: () =>
        s.children.forEach((o) => {
          const m = o as THREE.Mesh;
          m.geometry.dispose();
          (m.material as THREE.Material).dispose();
        }),
    };
  }, [scene, variant, layT]);
  useEffect(() => () => phu?.bo(), [phu]);
  return phu;
}
