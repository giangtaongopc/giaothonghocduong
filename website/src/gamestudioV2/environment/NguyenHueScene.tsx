import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { bakedToy, type BakedToy } from "@/journey/chars/bake";
import { pedLook } from "@/journey/chars/looks";
import { toyBus, toyCar, toyScooter, withLod } from "@/journey/chars/toyVehicles";
import { flattenVehicle } from "@/journey/chars/toyTraffic";
import {
  VEHICLE_ROADS,
  buildingHeight,
  centroid,
  inView as inViewRect,
  isClosed,
  nearestSegment,
  polygonArea,
  roadWidth,
  type MapFeature,
  type NguyenHueMap,
  type P2,
  type ViewRect,
  VIEW,
} from "../world/mapData";
import { isTrafficIsland, planCity, streetLampSpots, streetTreeSpots, type CityPlan } from "../city/worldGen";
import { CityLayer } from "../city/CityLayer";
import { fetchNguyenHueJson } from "../intro/sharedData";
import { WALL_PALETTE } from "../city/buildingLibrary";
import { landmarkPlacements, schoolLayout } from "../city/landmarks";
import { buildLandmarkModel, buildSchool, makeLandmarkMaterials } from "../city/landmarkModels";
import { OUTWARD, RIDE, SLICE, alignWestCarriageway } from "../world/slice";
import { cameraObstacles, type Obstacle } from "../world/cameraAvoid";
import { carLightAt, routeLightAt, type CarLight, type StreetTraffic, type StreetVehicle } from "../world/streetTraffic";
import type { CrowdPerson } from "../world/crowdSim";
import { pedestrianSignalAt } from "../signalSim";
import { asphaltTexture, cartoonFacadeTexture, cityHallFacade, grassTexture, plazaTexture, shopfrontTexture, sidewalkTexture } from "./textures";

/** Nhà khối GĐ2.5: tầng trệt 3,6 m, tầng trên 3,4 m (khớp ô texture), gờ mái 0,6 m; màu mái hiên tầng trệt. */
const GROUND_H = 3.6;
const FLOOR_H = 3.4;
const CORNICE_H = 0.6;
const AWNINGS = ["#E8613C", "#2F8F6B", "#3E7CC9", "#E2A43A"];

/* ------------------------------------------------------------------ nạp dữ liệu */
let mapCache: Promise<NguyenHueMap> | null = null;
function loadMap(): Promise<NguyenHueMap> {
  // dùng chung lượt tải với màn mở đầu (intro/sharedData – cùng MAP_URL, có trong thanh tải thật)
  mapCache ??= fetchNguyenHueJson().then((j) => alignWestCarriageway(j as NguyenHueMap));
  mapCache.catch(() => (mapCache = null));
  return mapCache;
}

export function useNguyenHueMap(): NguyenHueMap | null {
  const [map, setMap] = useState<NguyenHueMap | null>(null);
  useEffect(() => {
    let alive = true;
    loadMap()
      .then((m) => alive && setMap(m))
      .catch(() => alive && setMap(null));
    return () => {
      alive = false;
    };
  }, []);
  return map;
}

/* ------------------------------------------------------------------ hình học */
const Y = { ground: 0, sidewalk: 0.0, plaza: 0.012, road: 0.02, mark: 0.032, area: 0.026 };

/** Toạ độ bản đồ (x, z) → điểm shape (x, −z) để sau khi xoay −90° quanh X thì z giữ nguyên. */
function shapeOf(pts: readonly P2[]): THREE.Shape {
  const ring = isClosed(pts) ? pts.slice(0, -1) : pts;
  return new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));
}

function flatPolygon(pts: readonly P2[], y: number): THREE.BufferGeometry {
  const g = new THREE.ShapeGeometry(shapeOf(pts));
  g.rotateX(-Math.PI / 2);
  g.translate(0, y, 0);
  // UV theo mét (texture tự đặt repeat theo kích thước ô)
  const pos = g.getAttribute("position");
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = pos.getX(i);
    uv[i * 2 + 1] = pos.getZ(i);
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g.toNonIndexed();
}

function rect(cx: number, cz: number, along: P2, len: number, wid: number, y: number): THREE.BufferGeometry {
  const n: P2 = [-along[1], along[0]];
  const hl = len / 2;
  const hw = wid / 2;
  const c = (a: number, b: number): [number, number, number] => [cx + along[0] * a + n[0] * b, y, cz + along[1] * a + n[1] * b];
  const p = [c(-hl, -hw), c(hl, -hw), c(hl, hw), c(-hl, -hw), c(hl, hw), c(-hl, hw)];
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p.flat(), 3));
  g.setAttribute(
    "uv",
    new THREE.Float32BufferAttribute(
      p.flatMap((q) => [q[0], q[2]]),
      2,
    ),
  );
  g.computeVertexNormals();
  if (g.getAttribute("normal").getY(0) < 0) {
    const idx = [0, 2, 1, 3, 5, 4];
    const pp = idx.map((i) => p[i]);
    g.setAttribute("position", new THREE.Float32BufferAttribute(pp.flat(), 3));
    g.setAttribute(
      "uv",
      new THREE.Float32BufferAttribute(
        pp.flatMap((q) => [q[0], q[2]]),
        2,
      ),
    );
    g.computeVertexNormals();
  }
  return g;
}

/** Dải đường theo polyline (nối góc kiểu miter có giới hạn), UV theo mét. */
function ribbon(pts: readonly P2[], width: number, y: number, offset = 0): THREE.BufferGeometry | null {
  if (pts.length < 2) return null;
  const L: number[] = [];
  const R: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0];
    let dz = b[1] - a[1];
    const l = Math.hypot(dx, dz) || 1;
    dx /= l;
    dz /= l;
    const nx = -dz;
    const nz = dx;
    const p = pts[i];
    L.push(p[0] + nx * (offset + width / 2), p[1] + nz * (offset + width / 2));
    R.push(p[0] + nx * (offset - width / 2), p[1] + nz * (offset - width / 2));
  }
  const pos: number[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = [L[i * 2], L[i * 2 + 1]];
    const b = [R[i * 2], R[i * 2 + 1]];
    const c = [L[i * 2 + 2], L[i * 2 + 3]];
    const d = [R[i * 2 + 2], R[i * 2 + 3]];
    pos.push(a[0], y, a[1], b[0], y, b[1], c[0], y, c[1], b[0], y, b[1], d[0], y, d[1], c[0], y, c[1]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  const uv: number[] = [];
  for (let i = 0; i < pos.length; i += 3) uv.push(pos[i], pos[i + 2]);
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  // bảo đảm mặt hướng lên
  const ny = g.getAttribute("normal").getY(0);
  if (ny < 0) {
    for (let i = 0; i < pos.length; i += 9) {
      for (let k = 0; k < 3; k++) {
        const t = pos[i + 3 + k];
        pos[i + 3 + k] = pos[i + 6 + k];
        pos[i + 6 + k] = t;
      }
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    const uv2: number[] = [];
    for (let i = 0; i < pos.length; i += 3) uv2.push(pos[i], pos[i + 2]);
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv2, 2));
    g.computeVertexNormals();
  }
  return g;
}

/** Vạch đứt quãng dọc polyline. */
function dashes(pts: readonly P2[], offset: number, dash: number, gap: number, w: number, y: number): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const len = Math.hypot(dx, dz);
    if (len < 0.01) continue;
    const d: P2 = [dx / len, dz / len];
    const n: P2 = [-d[1], d[0]];
    for (let s = carry; s < len; s += dash + gap) {
      const e = Math.min(len, s + dash);
      const mid = (s + e) / 2;
      out.push(rect(a[0] + d[0] * mid + n[0] * offset, a[1] + d[1] * mid + n[1] * offset, d, e - s, w, y));
      carry = s + dash + gap - len;
    }
  }
  return out;
}

/** Tách nhóm vật liệu của ExtrudeGeometry (0 = mái/đáy, 1 = tường) thành hai hình riêng để gộp theo vật liệu. */
function splitGroups(g: THREE.BufferGeometry): [THREE.BufferGeometry, THREE.BufferGeometry] {
  const src = g.index ? g.toNonIndexed() : g;
  const parts: THREE.BufferGeometry[] = [new THREE.BufferGeometry(), new THREE.BufferGeometry()];
  for (const k of [0, 1]) {
    const groups = src.groups.filter((gr) => gr.materialIndex === k);
    for (const name of ["position", "normal", "uv"] as const) {
      const attr = src.getAttribute(name) as THREE.BufferAttribute;
      const out: number[] = [];
      for (const gr of groups)
        for (let i = gr.start; i < gr.start + gr.count; i++) for (let c = 0; c < attr.itemSize; c++) out.push(attr.array[i * attr.itemSize + c]);
      parts[k].setAttribute(name, new THREE.Float32BufferAttribute(out, attr.itemSize));
    }
  }
  return [parts[0], parts[1]];
}

function pointInPolygon(p: P2, poly: readonly P2[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i];
    const [xj, zj] = poly[j];
    if (zi > p[1] !== zj > p[1] && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

function lcg(s: number) {
  return (Math.imul(s >>> 0, 1664525) + 1013904223) >>> 0;
}

const isCityHall = (f: MapFeature) => /Trụ sở Ủy ban nhân dân Thành phố Hồ Chí Minh/.test(f.name ?? "");

/* ------------------------------------------------------------------ dựng thành phố tĩnh */
interface City {
  group: THREE.Group;
  dispose: () => void;
  stats: { buildings: number; inferredHeights: number; trees: number; drawGroups: number };
}

export interface CityOptions {
  /** Vùng dựng (mặc định cửa sổ nhiệm vụ VIEW). */
  view?: ViewRect;
  /** Kế hoạch thành phố GĐ2: mặt bằng nào đã thay bằng dãy nhà phố thì không ép khối nữa. */
  plan?: CityPlan | null;
}

function buildCity(map: NguyenHueMap, opts: CityOptions = {}): City {
  const view = opts.view ?? VIEW;
  const inView = (pts: readonly P2[]) => inViewRect(pts, view);
  const skip = new Set(opts.plan ? opts.plan.plans.filter((p) => p.role === "rowhouse").map((p) => p.id) : []);
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x);

  // GĐ4: toà biểu tượng + khuôn viên trường TĐN dựng riêng (mô hình hoạt hình đặt theo mặt bằng thật) – thay khối ép
  const lmMats = keep(makeLandmarkMaterials());
  for (const l of landmarkPlacements(map.buildings)) {
    if (!inView([[l.x, l.z]])) continue;
    l.buildingIds.forEach((id) => skip.add(id));
    const m = buildLandmarkModel(l.spec.key, l.w, l.d, l.height, lmMats);
    m.position.set(l.x, 0, l.z);
    m.rotation.y = l.rotY;
    m.userData.landmark = l.spec.key;
    m.traverse((o) => o instanceof THREE.Mesh && keep(o.geometry));
    group.add(m);
  }
  const school = schoolLayout(map);
  if (school && inView(school.area)) {
    school.buildings.forEach((b) => skip.add(b.id));
    const sc = buildSchool(school, lmMats);
    keep(sc);
    sc.group.traverse((o) => o instanceof THREE.Mesh && o.geometry.type === "BufferGeometry" && keep(o.geometry));
    sc.group.userData.landmark = "school";
    group.add(sc.group);
  }
  const add = (geoms: THREE.BufferGeometry[], material: THREE.Material, opts: { shadow?: boolean; receive?: boolean } = {}) => {
    const list = geoms.filter((g) => g.getAttribute("position")?.count);
    if (!list.length) return;
    const merged = mergeGeometries(list, false);
    list.forEach((g) => g.dispose());
    if (!merged) return;
    keep(merged);
    const m = new THREE.Mesh(merged, material);
    m.castShadow = !!opts.shadow;
    m.receiveShadow = opts.receive ?? true;
    group.add(m);
  };

  // nền vỉa hè chung
  const swTex = keep(sidewalkTexture());
  const sidewalk = keep(new THREE.MeshStandardMaterial({ map: swTex, color: "#ffffff", roughness: 0.95 }));
  const ground = new THREE.PlaneGeometry(view.x1 - view.x0 + 160, view.z1 - view.z0 + 120);
  ground.rotateX(-Math.PI / 2);
  ground.translate((view.x0 + view.x1) / 2, Y.ground, (view.z0 + view.z1) / 2);
  const uvg = ground.getAttribute("uv") as THREE.BufferAttribute;
  const pg = ground.getAttribute("position");
  for (let i = 0; i < pg.count; i++) uvg.setXY(i, pg.getX(i), pg.getZ(i));
  add([ground], sidewalk);

  // phố đi bộ Nguyễn Huệ (giữa hai làn xe) + khu nút Lê Lợi (mặt đá lát)
  const plaza = keep(new THREE.MeshStandardMaterial({ map: keep(plazaTexture()), roughness: 0.82 }));
  add(
    [
      flatPolygon(
        [
          [13.1, 30],
          [-16.6, 30],
          [-16.6, 248],
          [13.1, 248],
        ],
        Y.plaza,
      ),
    ],
    plaza,
  );
  const pedAreas = map.roads.filter((r) => r.highway === "pedestrian" && isClosed(r.pts) && inView(r.pts)).map((r) => flatPolygon(r.pts, Y.plaza + 0.004));
  add(pedAreas, plaza);

  // vùng công viên / cỏ / nước / khuôn viên
  const grassMat = keep(new THREE.MeshStandardMaterial({ map: keep(grassTexture()), roughness: 0.95 }));
  const civicMat = keep(new THREE.MeshStandardMaterial({ map: keep(plazaTexture()), color: "#F3EEE6", roughness: 0.85 }));
  const grass: THREE.BufferGeometry[] = [];
  const civic: THREE.BufferGeometry[] = [];
  for (const a of map.areas) {
    if (!inView(a.pts) || a.pts.length < 3) continue;
    if (a.kind === "park" || a.kind === "grass" || a.kind === "farm") grass.push(flatPolygon(a.pts, Y.area + (a.kind === "park" ? 0 : 0.003)));
    else if (a.kind === "commercial" || a.kind === "civic") civic.push(flatPolygon(a.pts, Y.plaza + 0.002));
  }
  add(civic, civicMat);
  add(grass, grassMat);

  // đường cho xe
  const asphalt = keep(new THREE.MeshStandardMaterial({ map: keep(asphaltTexture(false)), roughness: 0.9 }));
  const paved = keep(new THREE.MeshStandardMaterial({ map: keep(asphaltTexture(true)), roughness: 0.88 }));
  const roadsA: THREE.BufferGeometry[] = [];
  const roadsP: THREE.BufferGeometry[] = [];
  const marks: THREE.BufferGeometry[] = [];
  const vehicleRoads = map.roads.filter((r) => VEHICLE_ROADS.has(r.highway ?? "") && inView(r.pts));
  for (const r of vehicleRoads) {
    const w = roadWidth(r);
    const g = ribbon(r.pts, w, Y.road);
    if (!g) continue;
    (r.surface === "paving_stones" ? roadsP : roadsA).push(g);
    const lanes = Number.parseInt(r.lanes ?? "", 10);
    if (r.highway === "service" || !Number.isFinite(lanes) || lanes < 2) continue;
    for (let k = 1; k < lanes; k++) marks.push(...dashes(r.pts, -w / 2 + (k * w) / lanes, 3, 3.5, 0.12, Y.mark));
    for (const s of [-1, 1]) {
      const e = ribbon(r.pts, 0.14, Y.mark, s * (w / 2 - 0.3));
      if (e) marks.push(e);
    }
  }
  add(roadsA, asphalt);
  add(roadsP, paved);

  // vạch người đi bộ tại nút "crossing" của OSM (sọc song song chiều xe chạy, trải hết bề ngang đường)
  for (const n of map.nodes) {
    if (n.kind !== "crossing" || !inView(n.pts)) continue;
    const p = n.pts[0];
    let best: { d: number; dir: P2; w: number } | null = null;
    for (const r of vehicleRoads) {
      const s = nearestSegment(p, r.pts);
      if (s.d < 3 && (!best || s.d < best.d)) best = { ...s, w: roadWidth(r) };
    }
    if (!best) continue;
    const across: P2 = [-best.dir[1], best.dir[0]];
    for (let k = -best.w / 2 + 0.45; k <= best.w / 2 - 0.3; k += 1.0)
      marks.push(rect(p[0] + across[0] * k, p[1] + across[1] * k, best.dir, 3.6, 0.5, Y.mark + 0.002));
  }
  // vạch dừng trước lối qua đường của nhiệm vụ
  marks.push(rect(SLICE.westLanes[1], SLICE.stopLineZ, [1, 0], 10, 0.4, Y.mark + 0.002));
  // vạch dừng trước lối qua đường thứ hai (đoạn chạy xe gắn máy, z ≈ 115,7)
  marks.push(rect(SLICE.westLanes[1], RIDE.stopLineZ, [1, 0], 10, 0.4, Y.mark + 0.002));
  const markMat = keep(new THREE.MeshStandardMaterial({ color: "#F7F7F2", roughness: 0.6 }));
  add(marks, markMat);

  // nhà khối (cao > 6 tầng, mặt bằng méo, địa danh chờ GĐ4) – phong cách hoạt hình GĐ2.5:
  // tầng trệt cửa hàng có mái hiên sọc, các tầng trên tường pastel (cùng bảng màu dãy nhà phố) + cửa sổ khung trắng,
  // gờ mái trắng trên đỉnh, chòi thang/bồn nước trên sân thượng. Chiều cao làm tròn theo tầng để gờ mái khớp gờ tầng.
  const roofMat = keep(new THREE.MeshStandardMaterial({ color: "#C9C3B8", roughness: 0.9 }));
  const corniceMat = keep(new THREE.MeshStandardMaterial({ color: "#FBF7EE", roughness: 0.8 }));
  const upperMats = new Map<string, THREE.MeshStandardMaterial>();
  const upperMat = (ci: number, style: number) => {
    const k = `${ci}:${style}`;
    let m = upperMats.get(k);
    if (!m) upperMats.set(k, (m = keep(new THREE.MeshStandardMaterial({ map: keep(cartoonFacadeTexture(WALL_PALETTE[ci], style)), roughness: 0.85 }))));
    return m;
  };
  const shopMats = AWNINGS.map((c) => keep(new THREE.MeshStandardMaterial({ map: keep(shopfrontTexture(c)), roughness: 0.85 })));
  const uppers = new Map<string, THREE.BufferGeometry[]>();
  const shops: THREE.BufferGeometry[][] = AWNINGS.map(() => []);
  const cornices: THREE.BufferGeometry[] = [];
  const roofs: THREE.BufferGeometry[] = [];
  const rooftop: [number, number, number, number][] = [];
  const hallWalls: THREE.BufferGeometry[] = [];
  const hallRoofs: THREE.BufferGeometry[] = [];
  let count = 0;
  let inferred = 0;
  const footprints: P2[][] = [];
  /** Đùn mặt bằng từ y0 lên thêm `depth` m: trả [nắp, tường] (UV tường: v = độ cao tính từ y0). */
  const extrude = (pts: readonly P2[], y0: number, depth: number) => {
    const g = new THREE.ExtrudeGeometry(shapeOf(pts), { depth, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    g.translate(0, y0, 0);
    const parts = splitGroups(g);
    g.dispose();
    return parts;
  };
  for (const b of map.buildings) {
    if (!inView(b.pts) || b.pts.length < 4) continue;
    const area = polygonArea(b.pts);
    if (area < 12) continue;
    if (skip.has(b.id)) {
      footprints.push(b.pts); // vẫn chặn cây trồng đè nền nhà
      continue;
    }
    const hall = isCityHall(b);
    const { h, inferred: inf } = hall ? { h: 15.5, inferred: true } : buildingHeight(b, map.levelHeightInferred);
    if (hall) {
      const [caps, sides] = extrude(b.pts, 0, h);
      hallWalls.push(sides);
      hallRoofs.push(caps);
    } else {
      const seed = lcg(lcg(b.id * 31 + 7));
      const upperFloors = Math.max(0, Math.round((h - GROUND_H - CORNICE_H) / FLOOR_H));
      const top = GROUND_H + upperFloors * FLOOR_H;
      const [gc, gs] = extrude(b.pts, 0, GROUND_H);
      gc.dispose();
      shops[(seed >>> 4) % AWNINGS.length].push(gs);
      if (upperFloors > 0) {
        const [uc, us] = extrude(b.pts, GROUND_H, upperFloors * FLOOR_H);
        uc.dispose();
        const k = `${seed % WALL_PALETTE.length}:${(seed >>> 9) % 2}`;
        (uppers.get(k) ?? uppers.set(k, []).get(k)!).push(us);
      }
      const [cc, cs] = extrude(b.pts, top, CORNICE_H);
      cornices.push(cs);
      roofs.push(cc);
      // chòi thang + bồn nước trên sân thượng nhà từ 3 tầng, mặt bằng đủ rộng
      const c = centroid(b.pts);
      if (upperFloors >= 2 && area > 120 && pointInPolygon(c, b.pts)) rooftop.push([c[0], top + CORNICE_H, c[1], ((seed >>> 13) % 628) / 100]);
    }
    footprints.push(b.pts);
    count++;
    if (inf) inferred++;
  }
  for (const [k, list] of uppers) {
    const [ci, style] = k.split(":").map(Number);
    add(list, upperMat(ci, style), { shadow: true });
  }
  shops.forEach((list, i) => add(list, shopMats[i], { shadow: true }));
  add(cornices, corniceMat, { shadow: true });
  add(roofs, roofMat, { shadow: true });
  if (rooftop.length) group.add(buildRooftops(rooftop, keep));
  const hallMat = keep(new THREE.MeshStandardMaterial({ map: keep(cityHallFacade()), roughness: 0.75 }));
  const hallRoof = keep(new THREE.MeshStandardMaterial({ color: "#5D6B7A", roughness: 0.6 }));
  add(hallWalls, hallMat, { shadow: true });
  add(hallRoofs, hallRoof, { shadow: true });

  // cây: hàng cây vỉa hè hai bên (vị trí SUY ĐOÁN, tránh nút giao + nền nhà) + cây trong công viên
  const treeSpots: [number, number, number][] = [];
  let s = 20261202;
  const blocked = (p: P2) => footprints.some((f) => pointInPolygon(p, f));
  for (const x of [27.2, -30.8]) {
    for (let z = 36; z < 466; z += 15) {
      if ((z > 190 && z < 254) || (z > 356 && z < 390)) continue;
      s = lcg(s);
      const p: P2 = [x + ((s % 100) / 100 - 0.5) * 0.8, z];
      if (!blocked(p)) treeSpots.push([p[0], p[1], s]);
    }
  }
  // công viên: thưa 15 m (giảm 03/12 cho nhẹ); đảo giữa đường (vòng xuyến, dải phân cách) không trồng cây
  // (dữ liệu có công viên trùng 2 lần – OSM + nguồn khác: bỏ vùng có tâm nằm trong công viên đã trồng)
  const planted: P2[][] = [];
  for (const a of map.areas) {
    if (a.kind !== "park" || !inView(a.pts) || isTrafficIsland(a.pts, map.roads, a.name)) continue;
    if (planted.some((q) => pointInPolygon(centroid(a.pts), q))) continue;
    planted.push(a.pts);
    const xs = a.pts.map((q) => q[0]);
    const zs = a.pts.map((q) => q[1]);
    for (let x = Math.min(...xs) + 4; x < Math.max(...xs); x += 15) {
      for (let z = Math.min(...zs) + 4; z < Math.max(...zs); z += 15) {
        s = lcg(s);
        const p: P2 = [x + ((s % 100) / 100 - 0.5) * 5, z + (((s >>> 8) % 100) / 100 - 0.5) * 5];
        // vườn hoa tượng đài: chỉ trồng cây ở hai mép, giữ trục giữa trống như thực tế (inferred)
        if (/Tượng đài/.test(a.name ?? "") && Math.abs(p[0] - 1.5) < 11) continue;
        if (pointInPolygon(p, a.pts) && !blocked(p)) treeSpots.push([p[0], p[1], s]);
      }
    }
  }
  // cây vỉa hè dọc các đường xe chạy khác (GĐ2, vị trí SUY ĐOÁN) – trừ hành lang Nguyễn Huệ đã có hàng cây riêng
  if (opts.plan) {
    const roadsIn = map.roads.filter((r) => inView(r.pts));
    for (const t of streetTreeSpots(roadsIn, blocked)) if (!(t[0] > -40 && t[0] < 36 && t[1] > 25 && t[1] < 475) && inView([[t[0], t[1]]])) treeSpots.push(t);
  }
  group.add(...buildTrees(treeSpots, keep));

  // đèn chiếu sáng: nút street_lamp của OSM + hàng đèn hai mép phố đi bộ (SUY ĐOÁN)
  const lamps: [number, number, number][] = map.nodes
    .filter((n) => n.kind === "street_lamp" && inView(n.pts))
    .map((n) => [n.pts[0][0], n.pts[0][1], n.pts[0][0] < 0 ? 0 : Math.PI]);
  for (let z = 40; z < 196; z += 19) lamps.push([12.4, z, Math.PI], [-15.9, z, 0]);
  // GĐ2.5: cột đèn so le dọc các đường xe chạy khác (SUY ĐOÁN) – trừ hành lang Nguyễn Huệ
  if (opts.plan) {
    const roadsIn = map.roads.filter((r) => inView(r.pts));
    for (const l of streetLampSpots(roadsIn, blocked)) if (!(l[0] > -40 && l[0] < 36 && l[1] > 25 && l[1] < 475) && inView([[l[0], l[1]]])) lamps.push(l);
  }
  group.add(buildLamps(lamps, keep));
  // ghế đá dọc phố đi bộ (SUY ĐOÁN)
  const benches: [number, number, number][] = [];
  for (let z = 46; z < 190; z += 24) benches.push([10.2, z, -Math.PI / 2], [-13.6, z + 8, Math.PI / 2]);
  group.add(buildBenches(benches, keep));
  // trụ đèn tín hiệu tại nút traffic_signals của OSM (tĩnh). Nút OSM nằm trên tim đường → dời trụ ra mép phải theo chiều
  // vẽ đường (một chiều: bên phải chiều xe chạy), không đứng giữa lòng đường. Bỏ nút đã có trụ đèn sống của nhiệm vụ.
  const live = sliceSignalPoles();
  const signals: P2[] = [];
  for (const n of map.nodes) {
    if (n.kind !== "traffic_signals" || !inView(n.pts)) continue;
    const p = n.pts[0];
    let best: { d: number; dir: P2; w: number } | null = null;
    for (const r of vehicleRoads) {
      const sg = nearestSegment(p, r.pts);
      if (sg.d < 4 && (!best || sg.d < best.d)) best = { ...sg, w: roadWidth(r) };
    }
    // bên phải khi nhìn theo hướng (dx, dz) trong hệ three.js: (−dz, dx)
    const q: P2 = best ? [p[0] - best.dir[1] * (best.w / 2 + 0.8), p[1] + best.dir[0] * (best.w / 2 + 0.8)] : p;
    if (live.some(([x, z]) => Math.hypot(x - q[0], z - q[1]) < 8)) continue;
    signals.push(q);
  }
  group.add(buildSignalPoles(signals, keep));
  // vật chắn cho camera tránh: cột đèn, trụ đèn tín hiệu (cả cặp đèn của nhiệm vụ), thân cây (tán thấp ~2,4 m)
  const obstacles: Obstacle[] = [
    ...lamps.map(([x, z]) => ({ x, z, r: 0.35 })),
    ...signals.map(([x, z]) => ({ x, z, r: 0.35 })),
    ...treeSpots.map(([x, z]) => ({ x, z, r: 0.9 })),
    ...live.map(([x, z]) => ({ x, z, r: 0.35 })),
  ];
  cameraObstacles.list = obstacles;

  return {
    group,
    dispose: () => disposables.forEach((d) => d.dispose()),
    stats: { buildings: count, inferredHeights: inferred, trees: treeSpots.length, drawGroups: group.children.length },
  };
}

function buildTrees(spots: [number, number, number][], keep: <T extends { dispose: () => void }>(x: T) => T): THREE.Object3D[] {
  const trunkGeo = keep(new THREE.CylinderGeometry(0.16, 0.26, 3.2, 7));
  trunkGeo.translate(0, 1.6, 0);
  const crowns: THREE.BufferGeometry[] = [];
  for (let v = 0; v < 3; v++) {
    const parts: THREE.BufferGeometry[] = [];
    const blobs =
      v === 0
        ? [
            [0, 4.6, 0, 1.9],
            [1.1, 4.1, 0.4, 1.35],
            [-1.0, 4.2, -0.3, 1.4],
            [0.2, 5.5, -0.5, 1.2],
          ]
        : v === 1
          ? [
              [0, 5.2, 0, 1.6],
              [0, 4.1, 0, 1.75],
              [0.7, 4.6, 0.8, 1.1],
            ]
          : [
              [0, 4.3, 0, 2.2],
              [1.3, 4.6, -0.6, 1.3],
              [-1.2, 4.7, 0.7, 1.3],
            ];
    for (const [x, y, z, r] of blobs) {
      const g = new THREE.IcosahedronGeometry(r, 2);
      g.translate(x, y, z);
      parts.push(g);
    }
    const m = mergeGeometries(parts, false)!;
    parts.forEach((p) => p.dispose());
    crowns.push(keep(m));
  }
  const trunkMat = keep(new THREE.MeshStandardMaterial({ color: "#7A5A43", roughness: 0.9 }));
  const crownMat = keep(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85 }));
  const out: THREE.Object3D[] = [];
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, spots.length);
  trunks.castShadow = true;
  const byVar: [number, number, number][][] = [[], [], []];
  spots.forEach((p) => byVar[p[2] % 3].push(p));
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const sc = new THREE.Vector3();
  spots.forEach(([x, z, seed], i) => {
    const k = 0.85 + ((seed >>> 10) % 40) / 100;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ((seed >>> 3) % 628) / 100);
    m4.compose(new THREE.Vector3(x, 0, z), q, sc.set(k, k, k));
    trunks.setMatrixAt(i, m4);
  });
  out.push(trunks);
  const greens = ["#5FA35A", "#4E9150", "#74B65F", "#6AA84F", "#57A06B"];
  byVar.forEach((list, v) => {
    if (!list.length) return;
    const crown = new THREE.InstancedMesh(crowns[v], crownMat, list.length);
    crown.castShadow = true;
    list.forEach(([x, z, seed], i) => {
      const k = 0.85 + ((seed >>> 10) % 40) / 100;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ((seed >>> 3) % 628) / 100);
      m4.compose(new THREE.Vector3(x, 0, z), q, sc.set(k, k, k));
      crown.setMatrixAt(i, m4);
      crown.setColorAt(i, new THREE.Color(greens[(seed >>> 5) % greens.length]));
    });
    out.push(crown);
  });
  return out;
}

/** Chòi thang (hộp kem) + bồn nước inox trên sân thượng nhà khối – [x, yMái, z, rotY]. */
function buildRooftops(spots: [number, number, number, number][], keep: <T extends { dispose: () => void }>(x: T) => T): THREE.Object3D {
  const hut = new THREE.BoxGeometry(2.8, 2.5, 3.2);
  hut.translate(0, 1.25, 0);
  const hutRoof = new THREE.BoxGeometry(3.1, 0.2, 3.5);
  hutRoof.translate(0, 2.6, 0);
  const tank = new THREE.CylinderGeometry(0.55, 0.55, 1.5, 12);
  tank.rotateZ(Math.PI / 2);
  tank.translate(0.1, 3.45, 0);
  const legs = new THREE.BoxGeometry(1.2, 0.2, 0.9);
  legs.translate(0.1, 2.75, 0);
  const color = (g: THREE.BufferGeometry, hex: string) => {
    const n = g.toNonIndexed();
    const c = new THREE.Color(hex);
    n.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: n.getAttribute("position").count }, () => [c.r, c.g, c.b]).flat(), 3));
    g.dispose();
    return n;
  };
  const parts = [color(hut, "#F3EBDD"), color(hutRoof, "#8E949B"), color(tank, "#D7DEE4"), color(legs, "#6F7780")];
  const geo = keep(mergeGeometries(parts, false)!);
  parts.forEach((p) => p.dispose());
  const mat = keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.1 }));
  const inst = new THREE.InstancedMesh(geo, mat, spots.length);
  inst.castShadow = true;
  inst.receiveShadow = true;
  const m4 = new THREE.Matrix4();
  spots.forEach(([x, y, z, r], i) => {
    m4.makeRotationY(r);
    m4.setPosition(x, y, z);
    inst.setMatrixAt(i, m4);
  });
  return inst;
}

function buildLamps(spots: [number, number, number][], keep: <T extends { dispose: () => void }>(x: T) => T): THREE.Object3D {
  const pole = new THREE.CylinderGeometry(0.06, 0.1, 5, 8);
  pole.translate(0, 2.5, 0);
  const arm = new THREE.CylinderGeometry(0.04, 0.04, 1.1, 6);
  arm.rotateZ(Math.PI / 2);
  arm.translate(0.5, 4.95, 0);
  const head = new THREE.SphereGeometry(0.22, 12, 8);
  head.scale(1.3, 0.6, 1);
  head.translate(1.05, 4.85, 0);
  const base = new THREE.CylinderGeometry(0.16, 0.2, 0.5, 8);
  base.translate(0, 0.25, 0);
  const geo = keep(
    mergeGeometries(
      [pole, arm, head, base].map((g) => g.toNonIndexed()),
      false,
    )!,
  );
  const mat = keep(new THREE.MeshStandardMaterial({ color: "#3B4654", roughness: 0.45, metalness: 0.4 }));
  const inst = new THREE.InstancedMesh(geo, mat, spots.length);
  inst.castShadow = true;
  const m4 = new THREE.Matrix4();
  spots.forEach(([x, z, r], i) => {
    m4.makeRotationY(r);
    m4.setPosition(x, 0, z);
    inst.setMatrixAt(i, m4);
  });
  return inst;
}

function buildBenches(spots: [number, number, number][], keep: <T extends { dispose: () => void }>(x: T) => T): THREE.Object3D {
  const seat = new THREE.BoxGeometry(1.8, 0.1, 0.5);
  seat.translate(0, 0.46, 0);
  const back = new THREE.BoxGeometry(1.8, 0.4, 0.08);
  back.rotateX(-0.15);
  back.translate(0, 0.75, 0.24);
  const legs = [-0.75, 0.75].map((x) => {
    const g = new THREE.BoxGeometry(0.12, 0.44, 0.44);
    g.translate(x, 0.22, 0);
    return g;
  });
  const geo = keep(
    mergeGeometries(
      [seat, back, ...legs].map((g) => g.toNonIndexed()),
      false,
    )!,
  );
  const mat = keep(new THREE.MeshStandardMaterial({ color: "#B98455", roughness: 0.75 }));
  const inst = new THREE.InstancedMesh(geo, mat, spots.length);
  inst.castShadow = true;
  const m4 = new THREE.Matrix4();
  spots.forEach(([x, z, r], i) => {
    m4.makeRotationY(r);
    m4.setPosition(x, 0, z);
    inst.setMatrixAt(i, m4);
  });
  return inst;
}

function buildSignalPoles(spots: P2[], keep: <T extends { dispose: () => void }>(x: T) => T): THREE.Object3D {
  const pole = new THREE.CylinderGeometry(0.08, 0.1, 3.4, 8);
  pole.translate(0, 1.7, 0);
  const head = new THREE.BoxGeometry(0.34, 0.95, 0.3);
  head.translate(0, 3.3, 0);
  const geo = keep(
    mergeGeometries(
      [pole, head].map((g) => g.toNonIndexed()),
      false,
    )!,
  );
  const mat = keep(new THREE.MeshStandardMaterial({ color: "#2D3542", roughness: 0.5 }));
  const inst = new THREE.InstancedMesh(geo, mat, Math.max(1, spots.length));
  inst.count = spots.length;
  const m4 = new THREE.Matrix4();
  spots.forEach(([x, z], i) => {
    m4.makeTranslation(x, 0, z);
    inst.setMatrixAt(i, m4);
  });
  return inst;
}

/* ------------------------------------------------------------------ địa danh */
export function CityHallTower({ map }: { map: NguyenHueMap }) {
  // tháp đồng hồ đặt giữa mặt tiền khối chính (khối lớn nhất), hướng ra phố đi bộ (−Z) – MINH HỌA, chưa đối chiếu ảnh
  const spec = useMemo(() => {
    const halls = map.buildings.filter(isCityHall).sort((a, b) => polygonArea(b.pts) - polygonArea(a.pts));
    if (!halls.length) return null;
    const main = halls[0];
    const c = centroid(main.pts);
    const minZ = Math.min(...main.pts.map((p) => p[1]));
    return { x: c[0], z: minZ + 5.5 };
  }, [map]);
  if (!spec) return null;
  return (
    <group position={[spec.x, 0, spec.z]}>
      <mesh castShadow position={[0, 10.5, 0]}>
        <boxGeometry args={[9, 21, 9]} />
        <meshStandardMaterial color="#F0CF73" roughness={0.75} />
      </mesh>
      <mesh castShadow position={[0, 21.4, 0]}>
        <boxGeometry args={[9.8, 0.8, 9.8]} />
        <meshStandardMaterial color="#FFF8E6" />
      </mesh>
      <mesh castShadow position={[0, 24.5, 0]}>
        <boxGeometry args={[6.4, 5.6, 6.4]} />
        <meshStandardMaterial color="#F0CF73" roughness={0.75} />
      </mesh>
      <mesh position={[0, 24.6, -3.25]}>
        <circleGeometry args={[1.7, 32]} />
        <meshStandardMaterial color="#FFFDF4" />
      </mesh>
      <mesh position={[0, 24.6, -3.27]}>
        <ringGeometry args={[1.55, 1.75, 32]} />
        <meshStandardMaterial color="#3B3A36" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 24.6, -3.28]} rotation-z={0.6}>
        <boxGeometry args={[0.12, 1.1, 0.02]} />
        <meshStandardMaterial color="#2B2A27" />
      </mesh>
      <mesh position={[0, 24.6, -3.28]} rotation-z={-1.9}>
        <boxGeometry args={[0.1, 0.8, 0.02]} />
        <meshStandardMaterial color="#2B2A27" />
      </mesh>
      <mesh castShadow position={[0, 29.8, 0]}>
        <sphereGeometry args={[3.4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#5D6B7A" roughness={0.5} />
      </mesh>
      <mesh castShadow position={[0, 34.2, 0]}>
        <coneGeometry args={[0.35, 2.6, 10]} />
        <meshStandardMaterial color="#C9A44C" metalness={0.5} roughness={0.35} />
      </mesh>
    </group>
  );
}

export function Fountain({ map }: { map: NguyenHueMap }) {
  const spec = useMemo(() => {
    const w = map.areas.find((a) => a.name === "Bùng binh Cây Liễu");
    if (!w) return null;
    const c = centroid(isClosed(w.pts) ? w.pts.slice(0, -1) : w.pts);
    const r = Math.sqrt(polygonArea(w.pts) / Math.PI);
    return { x: c[0], z: c[1], r };
  }, [map]);
  const jets = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    jets.current?.children.forEach((m, i) => {
      m.scale.y = 0.8 + 0.25 * Math.sin(t * 2.2 + i * 0.9);
    });
  });
  if (!spec) return null;
  const n = 10;
  return (
    <group position={[spec.x, 0, spec.z]}>
      <mesh receiveShadow position={[0, 0.3, 0]}>
        <cylinderGeometry args={[spec.r, spec.r + 0.25, 0.6, 48]} />
        <meshStandardMaterial color="#E9E4DA" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.58, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[spec.r - 0.45, 48]} />
        <meshStandardMaterial color="#5FB6CF" roughness={0.12} metalness={0.1} transparent opacity={0.92} />
      </mesh>
      <group ref={jets}>
        {Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2;
          const rr = spec.r * 0.55;
          return (
            <mesh key={i} position={[Math.cos(a) * rr, 0.6, Math.sin(a) * rr]}>
              <coneGeometry args={[0.18, 2.4, 10, 1, true]} />
              <meshStandardMaterial color="#DDF6FF" transparent opacity={0.55} roughness={0.1} />
            </mesh>
          );
        })}
        <mesh position={[0, 0.6, 0]}>
          <coneGeometry args={[0.35, 4.2, 12, 1, true]} />
          <meshStandardMaterial color="#E8FAFF" transparent opacity={0.6} roughness={0.1} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ đèn của nhiệm vụ (sống theo mô phỏng) */
/** Vị trí trụ đèn của nhiệm vụ (2 trụ đèn người đi bộ + 1 trụ đèn xe) – dùng chung cho cảnh và camera tránh vật chắn. */
function sliceSignalPoles(): [number, number][] {
  const { from, to } = SLICE.crosswalk;
  return [
    [from.x - 0.4 * OUTWARD, from.z + 2.7],
    [to.x + 0.4 * OUTWARD, to.z + 2.7],
    [SLICE.westLanes[0] + 2.4 * OUTWARD, SLICE.stopLineZ + 1.2],
    [SLICE.westLanes[0] + 2.4 * OUTWARD, RIDE.stopLineZ + 1.2],
  ];
}

function CarLightPole({ traffic, at, light }: { traffic: MutableRefObject<StreetTraffic>; at: P2; light: (t: number) => CarLight }) {
  const mats = useRef<THREE.MeshStandardMaterial[]>([]);
  useFrame(() => {
    const c = light(traffic.current.time);
    mats.current.forEach((m, i) => (m.emissiveIntensity = ["red", "yellow", "green"][i] === c ? 1.8 : 0.05));
  });
  return (
    <group position={[at[0], 0, at[1]]}>
      <mesh castShadow position={[0, 2.1, 0]}>
        <cylinderGeometry args={[0.08, 0.1, 4.2, 8]} />
        <meshStandardMaterial color="#2D3542" />
      </mesh>
      <mesh castShadow position={[0, 3.9, 0]}>
        <boxGeometry args={[0.38, 1.05, 0.3]} />
        <meshStandardMaterial color="#1E242E" />
      </mesh>
      {["#FF4B3E", "#FFC23A", "#41DB6E"].map((c, i) => (
        <mesh key={c} position={[0, 4.22 - i * 0.32, 0.16]}>
          <circleGeometry args={[0.11, 18]} />
          <meshStandardMaterial
            ref={(m: THREE.MeshStandardMaterial | null) => {
              if (m) mats.current[i] = m;
            }}
            color={c}
            emissive={c}
            emissiveIntensity={0.05}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

function CrossingSignals({ traffic }: { traffic: MutableRefObject<StreetTraffic> }) {
  const ped = useRef<THREE.MeshStandardMaterial[]>([]);
  useFrame(() => {
    const p = pedestrianSignalAt(traffic.current.time).pedestrian;
    ped.current.forEach((m, i) => (m.emissiveIntensity = (i % 2 === 0 ? p === "wait" : p === "walk") ? 1.6 : 0.05));
  });
  const reg = (arr: MutableRefObject<THREE.MeshStandardMaterial[]>, i: number) => (m: THREE.MeshStandardMaterial | null) => {
    if (m) arr.current[i] = m;
  };
  const { from, to } = SLICE.crosswalk;
  // đặt ở mép phía Bắc lối qua đường (không chắn camera đứng sau người chơi)
  const pedPoles: [number, number, number][] = [
    [from.x - 0.4 * OUTWARD, from.z + 2.7, (OUTWARD * Math.PI) / 2],
    [to.x + 0.4 * OUTWARD, to.z + 2.7, (-OUTWARD * Math.PI) / 2],
  ];
  return (
    <>
      {pedPoles.map(([x, z, r], k) => (
        <group key={k} position={[x, 0, z]} rotation-y={r}>
          <mesh castShadow position={[0, 1.6, 0]}>
            <cylinderGeometry args={[0.07, 0.09, 3.2, 8]} />
            <meshStandardMaterial color="#2D3542" />
          </mesh>
          <mesh castShadow position={[0, 2.75, 0.12]}>
            <boxGeometry args={[0.42, 0.82, 0.22]} />
            <meshStandardMaterial color="#1E242E" />
          </mesh>
          <mesh position={[0, 2.95, 0.24]}>
            <circleGeometry args={[0.13, 20]} />
            <meshStandardMaterial ref={reg(ped, k * 2)} color="#FF5A4E" emissive="#FF3B2F" emissiveIntensity={0.05} />
          </mesh>
          <mesh position={[0, 2.57, 0.24]}>
            <circleGeometry args={[0.13, 20]} />
            <meshStandardMaterial ref={reg(ped, k * 2 + 1)} color="#4EE07A" emissive="#2BD15C" emissiveIntensity={0.05} />
          </mesh>
        </group>
      ))}
      {/* đèn cho xe, đặt bên phải chiều xe chạy (xe đi −Z), trước vạch dừng; đèn thứ hai: đoạn chạy xe gắn máy (pha MINH HỌA) */}
      <CarLightPole traffic={traffic} at={[SLICE.westLanes[0] + 2.4 * OUTWARD, SLICE.stopLineZ + 1.2]} light={carLightAt} />
      <CarLightPole traffic={traffic} at={[SLICE.westLanes[0] + 2.4 * OUTWARD, RIDE.stopLineZ + 1.2]} light={routeLightAt} />
    </>
  );
}

/* ------------------------------------------------------------------ dòng xe (đồ chơi Hành trình, LOD gọn) */
export const CAR_COLORS = ["#E85D4A", "#4B81C4", "#F2F2EE", "#2F3640", "#F6C945", "#7AC27A", "#C0C6CF", "#8E5CC2"];

function TrafficLayer({ traffic, active = true }: { traffic: MutableRefObject<StreetTraffic>; active?: boolean }) {
  const root = useRef<THREE.Group>(null);
  const live = useRef(new Map<number, LiveVehicle>());
  // kho xe đã dựng (theo loại): xe ra khỏi đường thì cất lại, xe mới lấy ra dùng – không dựng người lái / gộp thân xe giữa
  // lúc đang chạy (trước đây gây khựng 100–190 ms trên máy yếu mỗi khi có xe mới)
  const pool = useRef(new Map<StreetVehicle["kind"], LiveVehicle[]>());
  useEffect(() => {
    const map = live.current;
    const cancel = prewarmVehicles(pool.current);
    return () => {
      cancel();
      map.forEach((v) => v.root.removeFromParent());
      map.clear();
    };
  }, []);
  useFrame(({ camera }) => {
    const g = root.current;
    if (!g || !active) return;
    const seen = new Set<number>();
    for (const v of traffic.current.vehicles) {
      seen.add(v.id);
      let e = live.current.get(v.id);
      if (!e) {
        e = pool.current.get(v.kind)?.pop() ?? makeVehicleShell(v.kind, v.id);
        dressVehicle(e, v);
        live.current.set(v.id, e);
        g.add(e.root);
      }
      e.root.position.set(v.x, 0, v.z);
      // người lái ở xa > 70 m: ẩn (nhỏ hơn vài điểm ảnh, đỡ ~10k tam giác / người)
      e.rider.root.visible = Math.hypot(v.x - camera.position.x, v.z - camera.position.z) < 70;
    }
    live.current.forEach((e, id) => {
      if (!seen.has(id)) {
        e.root.removeFromParent();
        live.current.delete(id);
        const list = pool.current.get(e.kind) ?? pool.current.set(e.kind, []).get(e.kind)!;
        list.push(e);
      }
    });
  });
  return (
    <group ref={root}>
      {/* "làm nóng" vật liệu thân xe + kính: có sẵn trong cảnh để compileAsync biên dịch trước (nằm sâu dưới đất, không thấy) */}
      <mesh geometry={WARM_TRI} material={VEHICLE_BODY} position={[0, -200, 0]} />
      <mesh geometry={WARM_TRI} material={TINTED_GLASS} position={[0, -200, 0]} />
    </group>
  );
}

export const WARM_TRI = new THREE.BufferGeometry()
  .setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0.01, 0, 0, 0, 0.01, 0], 3))
  .setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3))
  .setAttribute("color", new THREE.Float32BufferAttribute([1, 1, 1, 1, 1, 1, 1, 1, 1], 3));

/** Kính xe cho GameStudio V2 – chỉ đổi ở đây, không sửa vật liệu dùng chung của Hành trình (V1). */
export const TINTED_GLASS = (() => {
  const m = new THREE.MeshStandardMaterial({ color: "#3E5F78", roughness: 0.06, metalness: 0.35, transparent: true, opacity: 0.8, depthWrite: false });
  m.userData.glass = true;
  return m;
})();

export interface LiveVehicle {
  kind: StreetVehicle["kind"];
  root: THREE.Group;
  body: THREE.Mesh;
  glass: THREE.Mesh;
  rider: BakedToy;
}

/** Vật liệu thân xe gộp: màu từng khối đã nướng vào màu đỉnh (flattenVehicle). */
export const VEHICLE_BODY = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.05 });

/**
 * Thân xe đã gộp theo kiểu xe + màu (ART-06, 04/12/2026): mỗi xe đồ chơi gồm hàng chục khối (bánh, đèn, ghế…) → trước đây
 * ~25 lệnh vẽ / xe, dòng xe ~30 xe ≈ 700 lệnh vẽ mỗi khung. Gộp thành 1 khối thân (+ 1 khối kính) và dùng chung giữa các xe
 * cùng kiểu, cùng màu. Bánh xe không quay nữa (khó thấy khi xe chạy) – đổi lấy khung hình mượt trên máy yếu.
 */
const BODY_CACHE = new Map<string, { body: THREE.BufferGeometry; glass: THREE.BufferGeometry | null; seat: THREE.Vector3 }>();
function vehicleBody(v: StreetVehicle) {
  const color = CAR_COLORS[v.color % CAR_COLORS.length];
  const variant = v.kind === "car" ? (v.color % 3 === 0 ? "suv" : "sedan") : v.kind === "motorbike" ? String(v.color % 4 === 0) : "";
  const key = v.kind === "bus" ? "bus" : `${v.kind}:${color}:${variant}`;
  let c = BODY_CACHE.get(key);
  if (!c) {
    const obj = withLod(0, () =>
      v.kind === "bus" ? toyBus("#2E7D4F") : v.kind === "car" ? toyCar(color, variant as "suv" | "sedan") : toyScooter(color, variant === "true"),
    );
    // kính ô tô / xe buýt: màu xanh đậm, ít trong hơn (kính trong suốt của Hành trình làm xe trông như xe mui trần)
    obj.root.traverse((n) => {
      const m = n as THREE.Mesh;
      if (m.isMesh && (m.material as THREE.Material).userData?.glass) m.material = TINTED_GLASS;
    });
    // xe đồ chơi dựng đầu xe hướng +Z; flattenVehicle (gốc ở tâm xe) nướng sẵn phép quay 180° – làn phía Tây chạy −Z
    const flat = flattenVehicle(obj, false, false);
    const body = mergeGeometries([flat.paint, flat.fixed], false)!;
    flat.paint.dispose();
    flat.fixed.dispose();
    body.computeBoundingSphere();
    const s0 = obj.seats[0];
    c = { body, glass: flat.glass, seat: new THREE.Vector3(-s0.x, s0.y, -s0.z) };
    BODY_CACHE.set(key, c);
  }
  return c;
}

const NO_GEOMETRY = new THREE.BufferGeometry();

/** Vỏ xe (thân + kính + người lái) – hình thân xe gắn sau bằng dressVehicle. */
export function makeVehicleShell(kind: StreetVehicle["kind"], id: number): LiveVehicle {
  const root = new THREE.Group();
  const body = new THREE.Mesh(NO_GEOMETRY, VEHICLE_BODY);
  body.castShadow = true;
  const glass = new THREE.Mesh(NO_GEOMETRY, TINTED_GLASS);
  // người lái xe máy đội mũ bảo hiểm; tài xế ô tô / xe buýt ngồi ghế lái (ghế 0: bên trái xe – xe chạy bên phải)
  const rider =
    kind === "motorbike"
      ? bakedToy({ ...pedLook(id), helmet: ["#F2F2EE", "#E85D4A", "#2F3640", "#4B81C4"][id % 4] }, "low")
      : bakedToy({ ...pedLook(id + 7), helmet: undefined, nonla: false }, "low");
  rider.pose(0, 0, 1, 0);
  // khung bao người đồ chơi đã đặt sẵn (bake.ts) → cho phép loại khỏi khung hình (mặc định tắt cho người đi bộ đổi tư thế)
  rider.mesh.frustumCulled = true;
  root.add(body, glass, rider.root);
  return { kind, root, body, glass, rider };
}

/** Gắn thân xe (đã gộp, dùng chung) theo kiểu + màu của xe `v`, đặt người lái vào ghế. */
export function dressVehicle(e: LiveVehicle, v: StreetVehicle): void {
  const c = vehicleBody(v);
  e.body.geometry = c.body;
  e.glass.geometry = c.glass ?? NO_GEOMETRY;
  e.glass.visible = !!c.glass;
  e.rider.root.position.set(c.seat.x, c.seat.y - e.rider.hipSit, c.seat.z);
}

/** Dựng sẵn thân xe mọi kiểu / màu + vài chục vỏ xe lúc trình duyệt rảnh (vd. khi đang xem phần mở đầu). */
export function prewarmVehicles(pool: Map<StreetVehicle["kind"], LiveVehicle[]>): () => void {
  const jobs: (() => void)[] = [];
  const kinds: [StreetVehicle["kind"], number][] = [
    ["motorbike", 16],
    ["car", 12],
    ["bus", 3],
  ];
  for (const [kind] of kinds) for (let color = 0; color < CAR_COLORS.length; color++) jobs.push(() => void vehicleBody({ kind, color } as StreetVehicle));
  let id = 1000;
  for (const [kind, n] of kinds)
    for (let i = 0; i < n; i++) {
      const vid = id++;
      jobs.push(() => {
        const list = pool.get(kind) ?? pool.set(kind, []).get(kind)!;
        list.push(makeVehicleShell(kind, vid));
      });
    }
  let stopped = false;
  const idle = (cb: () => void) => (typeof requestIdleCallback === "function" ? requestIdleCallback(cb, { timeout: 400 }) : window.setTimeout(cb, 16));
  const step = () => {
    if (stopped) return;
    const t0 = performance.now();
    while (jobs.length && performance.now() - t0 < 8) jobs.shift()!();
    if (jobs.length) idle(step);
  };
  idle(step);
  return () => {
    stopped = true;
  };
}

/* ------------------------------------------------------------------ đám đông */
function CrowdLayer({ crowd, active = true }: { crowd: MutableRefObject<CrowdPerson[]>; active?: boolean }) {
  const root = useRef<THREE.Group>(null);
  const people = useMemo(() => crowd.current.map((p) => bakedToy(pedLook(p.look + 3), "low")), [crowd]);
  const phase = useRef<number[]>([]);
  useEffect(() => {
    const g = root.current;
    people.forEach((p) => g?.add(p.root));
    return () => people.forEach((p) => p.root.removeFromParent());
  }, [people]);
  useFrame((_, dt) => {
    if (!active) return;
    crowd.current.forEach((c, i) => {
      const t = people[i];
      if (!t) return;
      t.root.position.set(c.x, 0, c.z);
      t.root.rotation.y = c.heading + Math.PI; // toy nhìn −Z, heading 0 = +Z
      const sp = c.moving ? c.speed : 0;
      phase.current[i] = (phase.current[i] ?? i) + dt * sp * 4.2;
      t.pose(phase.current[i], c.moving ? Math.min(1, sp / 1.3) : 0, 0, 0);
    });
  });
  return <group ref={root} />;
}

/* ------------------------------------------------------------------ bầu trời */
export function SkyDome() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { top: { value: new THREE.Color("#5EA8E8") }, mid: { value: new THREE.Color("#A9D6F5") }, bottom: { value: new THREE.Color("#EAF4F8") } },
        vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader:
          "uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h > 0.18 ? mix(mid, top, smoothstep(0.18, 0.75, h)) : mix(bottom, mid, smoothstep(-0.05, 0.18, h)); gl_FragColor = vec4(c, 1.0); }",
      }),
    [],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ camera }) => ref.current?.position.copy(camera.position));
  return (
    <mesh ref={ref} material={mat} renderOrder={-1}>
      <sphereGeometry args={[380, 32, 16]} />
    </mesh>
  );
}

/**
 * Máy cảm ứng yếu (≤ 4 nhân hoặc ≤ 3 GB RAM – cùng tiêu chí tắt bóng đổ của SafeCanvas): thu vùng nhà chi tiết 210 → 130 m,
 * ngoài vùng đó là khối hộp (ART-06: bớt tam giác cho điện thoại).
 */
const WEAK_DEVICE = (() => {
  try {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const touch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    return touch && ((nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 3);
  } catch {
    return false;
  }
})();

/* ------------------------------------------------------------------ cảnh tổng */
/** Kế hoạch thành phố GĐ2 cho một vùng (tất định; tính một lần mỗi bản đồ). */
export function useCityPlan(map: NguyenHueMap | null, view: ViewRect): CityPlan | null {
  return useMemo(
    () => {
      if (!map) return null;
      // nhà trong khuôn viên trường TĐN dựng riêng (GĐ4) – không thay bằng nhà phố
      const school = new Set(schoolLayout(map)?.buildings.map((x) => x.id) ?? []);
      return planCity(map.buildings, map.roads, map.levelHeightInferred, (b) => inViewRect(b.pts, view), school);
    },
    [map, view], // view: hằng VIEW hoặc giá trị đã ghi nhớ ở nơi gọi
  );
}

/** Phần tĩnh của thành phố (mặt đất, đường, vạch, công viên, nhà, cây, đèn) + dãy nhà phố GĐ2. */
export function CityStatic({
  map,
  view,
  onStats,
  detailRadius,
}: {
  map: NguyenHueMap;
  view: ViewRect;
  onStats?: (s: City["stats"]) => void;
  detailRadius?: number;
}) {
  const plan = useCityPlan(map, view);
  const city = useMemo(() => buildCity(map, { view, plan }), [map, view, plan]);
  useEffect(() => {
    onStats?.(city.stats);
    return () => city.dispose();
  }, [city, onStats]);
  return (
    <>
      <primitive object={city.group} />
      {plan && <CityLayer houses={plan.houses} backs={plan.backs} detailRadius={detailRadius} />}
    </>
  );
}

export function NguyenHueScene({
  traffic,
  crowd,
  onStats,
  active = true,
}: {
  traffic: MutableRefObject<StreetTraffic>;
  crowd: MutableRefObject<CrowdPerson[]>;
  onStats?: (s: City["stats"]) => void;
  /** false: người chơi đang làm nhiệm vụ ở xa – ẩn phố đi bộ, không cập nhật dòng xe / đám đông (giữ dựng sẵn để quay lại nhanh) */
  active?: boolean;
}) {
  const map = useNguyenHueMap();
  return (
    <>
      <SkyDome />
      <fog attach="fog" args={["#DCEBF3", 70, 360]} />
      <group visible={active}>
        {map && <CityStatic map={map} view={VIEW} onStats={onStats} detailRadius={WEAK_DEVICE ? 130 : undefined} />}
        {map && <CityHallTower map={map} />}
        {map && <Fountain map={map} />}
        <CrossingSignals traffic={traffic} />
        <TrafficLayer traffic={traffic} active={active} />
        <CrowdLayer crowd={crowd} active={active} />
      </group>
    </>
  );
}
