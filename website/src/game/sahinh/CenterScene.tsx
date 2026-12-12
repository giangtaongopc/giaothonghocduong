// CẢNH TRUNG TÂM SÁT HẠCH MÔ PHỎNG (người dùng gửi ảnh tham khảo 22/10): khu thi + chốt giám khảo + nhà chờ + cổng chào
// + đường phố có xe chạy + bảng LED hiện số báo danh, điểm, thời gian của lượt đang thi. Hình học gộp sẵn
// (centerModels); ở đây chỉ gắn vật liệu, biển chữ (vẽ bằng canvas – không tải font / ảnh ngoài), cập nhật bảng LED và
// đẩy xe trên đường. Tên hiển thị do người dùng chốt: "TRUNG TÂM SÁT HẠCH MÔ PHỎNG – GIAO THÔNG HỌC ĐƯỜNG" (không dùng tên,
// biển hiệu của trung tâm thật).
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { CenterLayout } from "./centerLayout";
import {
  DETAIL_LAYER,
  NUMBER_CELLS,
  buildCenterGeometry,
  buildDetailStage,
  detailStages,
  textPanels,
  type DetailGeometry,
  type TextPanel,
} from "./centerModels";
import { numberDiscCanvas } from "./bikeModel";
import { createModel, createStyledModel, PALETTES, type BikeStyle, type CarStyle } from "../drive/vehicleModels";
import { getSkin, useSkin, useSkinVersion } from "../skins/store";
import { seeded } from "../logic/random";
import { DetailedBikeBaker } from "../drive/detailedBikes";
import { useDetailedBikesVersion } from "../drive/detailedBikeStore";
import type { SaSession } from "./session";
import { useTx } from "@/i18n/tx";

export const CENTER_NAME = "TRUNG TÂM SÁT HẠCH MÔ PHỎNG – GIAO THÔNG HỌC ĐƯỜNG";
const FONT = `"Be Vietnam Pro", Arial, sans-serif`;

function tex(c: HTMLCanvasElement): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Một dòng chữ lớn căn giữa, tự thu nhỏ cho vừa; glow: chữ phát sáng kiểu đèn LED */
function bannerCanvas(text: string, bg: string, fg: string, w = 2048, h = 200, glow = false): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  let size = h * 0.62;
  g.font = `800 ${size}px ${FONT}`;
  while (g.measureText(text).width > w * 0.94 && size > 12) {
    size -= 4;
    g.font = `800 ${size}px ${FONT}`;
  }
  g.textAlign = "center";
  g.textBaseline = "middle";
  if (glow) {
    g.shadowColor = fg;
    g.shadowBlur = h * 0.12;
  }
  g.fillStyle = fg;
  g.fillText(text, w / 2, h / 2 + size * 0.04);
  return c;
}

/** Biển "KHU VỰC THI / KHÔNG PHẬN SỰ CẤM VÀO" (ảnh 2) */
function signCanvas(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 384;
  const g = c.getContext("2d")!;
  g.fillStyle = "#FFFFFF";
  g.fillRect(0, 0, 512, 384);
  g.strokeStyle = "#C81E1E";
  g.lineWidth = 10;
  g.strokeRect(10, 10, 492, 364);
  g.fillStyle = "#C81E1E";
  g.textAlign = "center";
  g.textBaseline = "middle";
  // chữ tự thu nhỏ cho vừa biển (không mất chữ hai bên)
  const fit = (text: string, weight: number, size: number, y: number) => {
    let s = size;
    g.font = `${weight} ${s}px ${FONT}`;
    while (g.measureText(text).width > 450 && s > 20) {
      s -= 2;
      g.font = `${weight} ${s}px ${FONT}`;
    }
    g.fillText(text, 256, y);
  };
  fit("KHU VỰC THI", 900, 92, 130);
  fit("KHÔNG PHẬN SỰ", 800, 54, 240);
  fit("CẤM VÀO", 800, 54, 305);
  return c;
}

/** Ảnh ghép vòng số xe 1…NUMBER_CELLS (một hàng) cho mọi xe đậu */
function numberAtlas(): HTMLCanvasElement {
  const cell = 128;
  const c = document.createElement("canvas");
  c.width = cell * NUMBER_CELLS;
  c.height = cell;
  const g = c.getContext("2d")!;
  for (let i = 0; i < NUMBER_CELLS; i++) g.drawImage(numberDiscCanvas(i + 1, cell), i * cell, 0);
  return c;
}

/** Màn hình bảng LED: chữ phát sáng trên nền đen + lưới chấm như bóng LED */
function drawLed(g: CanvasRenderingContext2D, lines: { text: string; color: string; size: number }[], status: { text: string; color: string }): void {
  const { width: w, height: h } = g.canvas;
  g.fillStyle = "#050607";
  g.fillRect(0, 0, w, h);
  g.textAlign = "center";
  g.textBaseline = "middle";
  let y = 46;
  for (const l of lines) {
    g.font = `800 ${l.size}px ${FONT}`;
    g.shadowColor = l.color;
    g.shadowBlur = 14;
    g.fillStyle = l.color;
    g.fillText(l.text, w / 2, y);
    y += l.size + 26;
  }
  g.font = `900 64px ${FONT}`;
  g.shadowColor = status.color;
  g.fillStyle = status.color;
  g.fillText(status.text, w / 2, h - 50);
  g.shadowBlur = 0;
  // lưới chấm LED
  g.fillStyle = "rgba(0,0,0,0.55)";
  for (let x = 0; x < w; x += 6) g.fillRect(x, 0, 2, h);
  for (let yy = 0; yy < h; yy += 6) g.fillRect(0, yy, w, 2);
}

const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

/** Biển chữ: mặt phẳng quay về hướng `heading` (0 = bắc) */
function panelMesh(p: TextPanel, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.h), mat);
  m.position.set(p.x, p.z, -p.y);
  m.rotation.y = Math.PI - p.heading;
  return m;
}

export function CenterScene({
  layout,
  session,
  bib,
  lite,
}: {
  layout: CenterLayout;
  session: MutableRefObject<SaSession | null>;
  /** Số báo danh + số xe của lượt thi (hiện trên bảng LED; xe số đó không đậu trong nhà chờ) */
  bib: { so: string; xe: number };
  /** Máy yếu: bỏ cây, xe đậu, xe chạy ngoài đường, song hàng rào (người vẫn có) */
  lite: boolean;
}) {
  const { camera } = useThree();
  // giao diện xe: tên trung tâm, màu xe thi đậu – quản trị đổi thì dựng lại
  const skin = useSkin("trung-tam-sa-hinh");
  const bikeSkin = useSkin("xe-thi-a1");
  const built = useMemo(() => {
    const geo = buildCenterGeometry(layout, { hideNo: bib.xe });
    const group = new THREE.Group();
    const disposables: { dispose(): void }[] = [geo];
    const own = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);
    const solid = own(new THREE.MeshLambertMaterial({ vertexColors: true }));
    group.add(new THREE.Mesh(geo.base, solid));
    const glass = new THREE.Mesh(
      geo.glass,
      own(
        new THREE.MeshStandardMaterial({
          color: "#BFE3F2",
          transparent: true,
          opacity: 0.24,
          roughness: 0.05,
          metalness: 0.3,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      ),
    );
    glass.renderOrder = 2;
    group.add(glass);
    group.add(new THREE.Mesh(geo.glow, own(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }))));
    const wireMat = own(new THREE.LineBasicMaterial({ color: "#2B2F36" }));
    const atlas = own(tex(numberAtlas()));
    const decalMat = own(new THREE.MeshLambertMaterial({ map: atlas, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }));
    group.add(new THREE.Mesh(geo.decals, decalMat));

    // biển chữ
    // tên trung tâm trên cổng chào / nhà điều hành theo giao diện "trung-tam-sa-hinh" (quản trị đổi được)
    const { arch, building } = skin.texts;
    const archTex = own(tex(bannerCanvas(arch.text, arch.bg, arch.fg, 2048, 200, true)));
    const adminTex = own(tex(bannerCanvas(building.text, building.bg, building.fg, 2048, 192)));
    const signTex = own(tex(signCanvas()));
    const busTex = own(tex(bannerCanvas("XE SÁT HẠCH", "#FFFFFF", "#1D4ED8", 1024, 160)));
    const mats: Record<TextPanel["key"], THREE.Material> = {
      arch: own(new THREE.MeshBasicMaterial({ map: archTex, toneMapped: false })),
      admin: own(new THREE.MeshLambertMaterial({ map: adminTex })),
      sign: own(new THREE.MeshLambertMaterial({ map: signTex })),
      bus: own(new THREE.MeshLambertMaterial({ map: busTex })),
    };
    for (const p of textPanels(layout)) {
      const m = panelMesh(p, mats[p.key]);
      own(m.geometry);
      group.add(m);
    }

    // bảng LED: ảnh động (vẽ lại khi điểm / thời gian đổi)
    const ledCanvas = document.createElement("canvas");
    ledCanvas.width = 1024;
    ledCanvas.height = 340;
    const ledCtx = ledCanvas.getContext("2d")!;
    const ledTex = own(tex(ledCanvas));
    const L = layout.led;
    const led = panelMesh(
      { key: "sign", x: L.x, y: L.y - 0.05, z: L.base + L.h / 2, heading: Math.PI, w: L.w, h: L.h },
      own(new THREE.MeshBasicMaterial({ map: ledTex, toneMapped: false })),
    );
    own(led.geometry);
    group.add(led);

    return {
      group,
      mats: { solid, wireMat, decalMat },
      led: { ctx: ledCtx, tex: ledTex },
      dispose() {
        for (const d of disposables) d.dispose();
      },
    };
  }, [layout, bib.xe, skin, bikeSkin]);
  useEffect(() => () => built.dispose(), [built]);

  // lớp chi tiết DỰNG DẦN từng đợt sau khi cảnh đã hiện (người dùng 22/10: tải mô hình từ từ – không khựng màn hình):
  // người → xe đậu + song rào + dây điện → cây. Máy yếu chỉ dựng đợt người.
  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];
    const added: { objs: THREE.Object3D[]; d: DetailGeometry }[] = [];
    const stages = detailStages(lite);
    const step = (i: number) => {
      if (cancelled || i >= stages.length) return;
      timers.push(
        window.setTimeout(
          () => {
            if (cancelled) return;
            const d = buildDetailStage(layout, stages[i]);
            const objs: THREE.Object3D[] = [new THREE.Mesh(d.geo, built.mats.solid)];
            if (d.decals) objs.push(new THREE.Mesh(d.decals, built.mats.decalMat));
            if (d.wires) objs.push(new THREE.LineSegments(d.wires, built.mats.wireMat));
            for (const o of objs) {
              o.layers.set(DETAIL_LAYER);
              built.group.add(o);
            }
            added.push({ objs, d });
            step(i + 1);
          },
          i === 0 ? 200 : 450,
        ),
      );
    };
    step(0);
    return () => {
      cancelled = true;
      for (const id of timers) window.clearTimeout(id);
      for (const a of added) {
        for (const o of a.objs) built.group.remove(o);
        a.d.dispose();
      }
    };
  }, [built, layout, lite, bikeSkin]);

  // camera chính thấy lớp chi tiết (gương, màn thu nhỏ không thấy cho nhẹ máy)
  useEffect(() => {
    camera.layers.enable(DETAIL_LAYER);
  }, [camera]);

  // bảng LED: số báo danh, số xe, điểm, thời gian, trạng thái (chữ theo thứ tiếng đang chọn)
  const tx = useTx("saHinh");
  const txRef = useRef(tx);
  txRef.current = tx;
  const ledKey = useRef("");
  const ledNext = useRef(0);
  useFrame(({ clock }) => {
    const now = clock.elapsedTime;
    if (now < ledNext.current) return;
    ledNext.current = now + 0.5;
    const T = txRef.current;
    const s = session.current;
    const score = s?.stats.score ?? 100;
    const t = s ? (s.finishedAt ?? s.t) : 0;
    const status = !s
      ? { text: T("CHUẨN BỊ"), color: "#FFB000" }
      : s.stats.failed
        ? { text: T("KHÔNG ĐẠT"), color: "#FF3B30" }
        : s.finishedAt !== null
          ? { text: T(score >= 80 ? "ĐẠT" : "KHÔNG ĐẠT"), color: score >= 80 ? "#3BE36B" : "#FF3B30" }
          : s.t > 0
            ? { text: T("ĐANG THI"), color: "#3BE36B" }
            : { text: T("CHỜ HIỆU LỆNH"), color: "#FFB000" };
    const lines = [
      { text: getSkin("trung-tam-sa-hinh").texts.arch.text, color: "#FFB000", size: 40 },
      { text: T("SBD {so}  ·  XE SỐ {xe}", { so: bib.so, xe: bib.xe }), color: "#FF3B30", size: 62 },
      { text: T("ĐIỂM {n}   ·   {t}", { n: score, t: mmss(t) }), color: "#FFFFFF", size: 62 },
    ];
    const key = `${lines.map((l) => l.text).join("|")}|${status.text}`;
    if (key === ledKey.current) return;
    ledKey.current = key;
    drawLed(built.led.ctx, lines, status);
    built.led.tex.needsUpdate = true;
  });

  return (
    <>
      <primitive object={built.group} />
      {!lite && <StreetTraffic layout={layout} />}
    </>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Xe chạy trên đường phố ngoài hàng rào (chỉ để làm cảnh: cùng làn cùng tốc độ – không xe nào xuyên qua xe nào)
// ---------------------------------------------------------------------------------------------------------------
type TrafficType = "car" | "bus" | "truck" | "motorbike";
const m4 = new THREE.Matrix4();
const col = new THREE.Color();

function StreetTraffic({ layout }: { layout: CenterLayout }) {
  // màu xe chạy ngoài đường theo bảng màu dòng xe (giao diện xe) – đổi thì tô lại
  const skinV = useSkinVersion();
  // xe hai bánh chi tiết nướng xong → dựng lại
  const detailV = useDetailedBikesVersion();
  const data = useMemo(() => {
    const r = layout.road;
    const span = r.x1 - r.x0;
    const rnd = seeded(2210);
    // kiểu ô tô / xe máy theo giao diện xe – dãy ngẫu nhiên riêng (không làm đổi vị trí, màu đã có)
    const rndStyle = seeded(7781);
    const carStyles = getSkin("dong-o-to").styles as CarStyle[];
    const bikeStyles = getSkin("dong-xe-may").styles as BikeStyle[];
    const items: { type: TrafficType; key: string; y: number; dir: 1 | -1; x0: number; v: number; color: string; idx: number }[] = [];
    for (const lane of r.lanes) {
      const n = lane.kind === "car" ? 5 : 8;
      const v = lane.kind === "car" ? 9 + rnd() * 3 : 6.5 + rnd() * 2;
      for (let i = 0; i < n; i++) {
        const type: TrafficType = lane.kind === "moto" ? "motorbike" : rnd() < 0.18 ? "bus" : rnd() < 0.3 ? "truck" : "car";
        const pal = PALETTES[type];
        const styles: readonly string[] | null = type === "car" ? carStyles : type === "motorbike" ? bikeStyles : null;
        const key = styles ? `${type}:${styles[Math.floor(rndStyle() * styles.length)]}` : type;
        items.push({ type, key, y: lane.y, dir: lane.dir, v, x0: (span * (i + rnd() * 0.35)) / n, color: pal[Math.floor(rnd() * pal.length)], idx: 0 });
      }
    }
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const keys = [...new Set(items.map((it) => it.key))];
    const meshes = keys.map((key) => {
      const list = items.filter((it) => it.key === key);
      list.forEach((it, i) => (it.idx = i));
      const [type, style] = key.split(":") as [TrafficType, (CarStyle | BikeStyle) | undefined];
      const pair = style ? createStyledModel(style) : createModel(type);
      const paint = new THREE.InstancedMesh(pair.paint, mat, Math.max(1, list.length));
      const fixed = new THREE.InstancedMesh(pair.fixed, mat, Math.max(1, list.length));
      paint.count = fixed.count = list.length;
      for (const it of list) paint.setColorAt(it.idx, col.set(it.color));
      for (const m of [paint, fixed]) {
        m.layers.set(DETAIL_LAYER);
        m.frustumCulled = false;
      }
      return { key, list, paint, fixed, pair };
    });
    const group = new THREE.Group();
    for (const m of meshes) group.add(m.paint, m.fixed);
    return {
      group,
      meshes,
      span,
      x0: r.x0,
      dispose() {
        for (const m of meshes) {
          m.pair.paint.dispose();
          m.pair.fixed.dispose();
          m.paint.dispose();
          m.fixed.dispose();
        }
        mat.dispose();
      },
    };
  }, [layout, skinV, detailV]);
  useEffect(() => () => data.dispose(), [data]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    for (const m of data.meshes) {
      for (const it of m.list) {
        const raw = it.x0 + it.dir * it.v * t;
        const x = data.x0 + (((raw % data.span) + data.span) % data.span);
        // mô hình xe quay đầu về −Z: chạy về đông → quay −90°, về tây → +90°
        m4.makeRotationY(it.dir === 1 ? -Math.PI / 2 : Math.PI / 2).setPosition(x, 0, -it.y);
        m.paint.setMatrixAt(it.idx, m4);
        m.fixed.setMatrixAt(it.idx, m4);
      }
      m.paint.instanceMatrix.needsUpdate = true;
      m.fixed.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      <DetailedBikeBaker styles={getSkin("dong-xe-may").styles} />
      <primitive object={data.group} />
    </>
  );
}
