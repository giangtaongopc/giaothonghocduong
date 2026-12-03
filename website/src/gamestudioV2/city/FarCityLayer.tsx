import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { TileStore, type Tile } from "@/journey/tiles";
import { cartoonFacadeTexture } from "../environment/textures";
import type { P2 } from "../world/mapData";
import { journeyToLocal, localToJourney, planFarTile, planStream, type MapFrame, type StreamConfig } from "./farCity";
import { buildFarTileGeometry } from "./farCityGeometry";
import { LANDMARKS, frameFromRect } from "./landmarks";
import { buildLandmarkModel, makeLandmarkMaterials } from "./landmarkModels";
import { minAreaRect } from "./worldGen";

/**
 * THÀNH PHỐ GĐ3 – lớp vùng xa tải theo ô (400 m) quanh điểm nhìn, bán kính 10 km quanh trường TĐN.
 *  - mỗi 0,4 s chọn ô cần có (gần trước) / ô bỏ (ngoài bán kính giải phóng) – farCity.planStream;
 *  - tải tối đa 6 ô song song (TileStore có bộ nhớ đệm), mỗi khung dựng tối đa 1 ô (≤ ~8 ms) để không giật;
 *  - ô gần dựng LOD 0 (đủ nhà, mọi đường), ô xa LOD 1 (bỏ nhà nhỏ thấp, hẻm); đổi LOD có trễ;
 *  - Landmark 81 (OSM "Vincom Center" 622296615) thay bằng mô hình biểu tượng khi ô của nó được tải.
 */
export interface FarCityStats {
  tiles: number;
  pending: number;
  buildings: number;
  vertices: number;
}

const TILE_BASE = "/journey/tdn";
const MAX_FETCH = 6;
const LANDMARK_IDS = new Map(LANDMARKS.flatMap((l) => (l.osmIds ?? []).map((id) => [id, l] as const)));

interface Loaded {
  lod: 0 | 1;
  obj: THREE.Group;
  buildings: number;
  vertices: number;
}

export function FarCityLayer({
  frame,
  cfg,
  focus,
  levelH = 3.4,
  onStats,
}: {
  frame: MapFrame;
  cfg: StreamConfig;
  /** điểm nhìn (toạ độ cảnh); mặc định vị trí camera */
  focus?: () => P2 | null;
  levelH?: number;
  onStats?: (s: FarCityStats) => void;
}) {
  const root = useMemo(() => new THREE.Group(), []);
  const toLocal = useMemo(() => journeyToLocal(frame), [frame]);
  const toJourney = useMemo(() => localToJourney(frame), [frame]);
  const res = useMemo(() => {
    const tex = cartoonFacadeTexture("#FFFFFF", 0);
    return {
      tex,
      building: new THREE.MeshStandardMaterial({ vertexColors: true, map: tex, roughness: 0.88 }),
      ground: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }),
      lm: makeLandmarkMaterials(),
    };
  }, []);
  const st = useRef({
    store: null as TileStore | null,
    loaded: new Map<string, Loaded>(),
    /** đang tải: key → LOD sẽ dựng */
    fetching: new Map<string, 0 | 1>(),
    ready: [] as { key: string; lod: 0 | 1; tile: Tile }[],
    timer: 0,
    alive: true,
  });

  useEffect(() => {
    const s = st.current;
    s.alive = true;
    TileStore.open(TILE_BASE)
      .then((store) => {
        if (s.alive) s.store = store;
      })
      .catch(() => undefined);
    return () => {
      s.alive = false;
    };
  }, []);

  const disposeObj = (g: THREE.Object3D) =>
    g.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry.dispose();
    });

  useEffect(
    () => () => {
      const s = st.current;
      for (const l of s.loaded.values()) disposeObj(l.obj);
      s.loaded.clear();
      res.building.dispose();
      res.ground.dispose();
      res.tex.dispose();
      res.lm.dispose();
    },
    [res],
  );

  useFrame(({ camera }, dt) => {
    const s = st.current;
    if (!s.store) return;
    s.timer -= dt;
    if (s.timer <= 0) {
      s.timer = 0.4;
      const f = focus?.() ?? ([camera.position.x, camera.position.z] as P2);
      const at = toJourney(f);
      const cur = new Map<string, 0 | 1>([...s.loaded].map(([k, l]) => [k, l.lod]));
      const plan = planStream(s.store.index, at, cfg, cur);
      for (const k of plan.drop) {
        const l = s.loaded.get(k)!;
        root.remove(l.obj);
        disposeObj(l.obj);
        s.loaded.delete(k);
      }
      const wanted = new Set(plan.want.map((w) => w.key));
      s.ready = s.ready.filter((r) => wanted.has(r.key));
      for (const w of plan.want) {
        if (s.fetching.size >= MAX_FETCH) break;
        const have = s.loaded.get(w.key);
        if ((have && have.lod === w.lod) || s.fetching.has(w.key) || s.ready.some((r) => r.key === w.key && r.lod === w.lod)) continue;
        s.fetching.set(w.key, w.lod);
        s.store
          .get(w.key)
          .then((tile) => {
            const lod = s.fetching.get(w.key) ?? w.lod;
            s.fetching.delete(w.key);
            if (s.alive) s.ready.push({ key: w.key, lod, tile });
          })
          .catch(() => s.fetching.delete(w.key));
      }
      // thứ tự dựng: gần trước
      const order = new Map(plan.want.map((w, i) => [w.key, i]));
      s.ready.sort((a, b) => (order.get(a.key) ?? 1e9) - (order.get(b.key) ?? 1e9));
      if (onStats) {
        let b = 0;
        let v = 0;
        for (const l of s.loaded.values()) {
          b += l.buildings;
          v += l.vertices;
        }
        onStats({ tiles: s.loaded.size, pending: s.fetching.size + s.ready.length, buildings: b, vertices: v });
      }
    }
    // dựng tối đa 1 ô / khung (thêm ô thứ hai nếu còn dư thời gian)
    const t0 = performance.now();
    while (s.ready.length && performance.now() - t0 < 8) {
      const r = s.ready.shift()!;
      const plan = planFarTile(r.tile, toLocal, r.lod, levelH, new Set(LANDMARK_IDS.keys()));
      // bỏ phần nhà trùng mặt bằng toà biểu tượng (Overture nhân đôi chiều cao 461 m)
      if (plan.landmarks.length) {
        const inside = (p: P2, ring: P2[]) => {
          let c = false;
          for (let i = 0, j = ring.length - 1; i < ring.length; j = i++)
            if (ring[i][1] > p[1] !== ring[j][1] > p[1] && p[0] < ((ring[j][0] - ring[i][0]) * (p[1] - ring[i][1])) / (ring[j][1] - ring[i][1]) + ring[i][0])
              c = !c;
          return c;
        };
        plan.buildings = plan.buildings.filter((b) => {
          const c: P2 = [b.ring.reduce((a, p) => a + p[0], 0) / b.ring.length, b.ring.reduce((a, p) => a + p[1], 0) / b.ring.length];
          return !plan.landmarks.some((l) => inside(c, l.ring));
        });
      }
      const geo = buildFarTileGeometry(plan);
      const g = new THREE.Group();
      g.name = `far-${r.key}`;
      if (geo.buildings) {
        const m = new THREE.Mesh(geo.buildings, res.building);
        m.receiveShadow = true;
        g.add(m);
      }
      if (geo.ground) {
        const m = new THREE.Mesh(geo.ground, res.ground);
        m.receiveShadow = true;
        g.add(m);
      }
      for (const l of plan.landmarks) {
        const spec = LANDMARK_IDS.get(l.osmId)!;
        const fr = frameFromRect(minAreaRect(l.ring), spec.frontHint);
        const model = buildLandmarkModel(spec.key, fr.w, fr.d, spec.height, res.lm, { shadows: false });
        model.position.set(fr.x, 0, fr.z);
        model.rotation.y = fr.rotY;
        model.userData.landmark = spec.key;
        g.add(model);
      }
      const old = s.loaded.get(r.key);
      if (old) {
        root.remove(old.obj);
        disposeObj(old.obj);
      }
      root.add(g);
      s.loaded.set(r.key, { lod: r.lod, obj: g, buildings: geo.stats.buildings, vertices: geo.stats.vertices });
    }
  });

  return <primitive object={root} />;
}
