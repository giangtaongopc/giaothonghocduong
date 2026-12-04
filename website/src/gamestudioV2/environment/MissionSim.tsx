/**
 * NHIỆM VỤ TỪ NHÀ – M2 (lớp chạy trong cảnh 3D): nạp nhà quanh người chơi, chặn đi xuyên nhà, dòng xe trên đường thật,
 * cột đèn ở nút có đèn (OSM; pha đèn minh họa), chấm lỗi. Logic thuần ở world/missionStreet, missionTraffic, missionRules.
 */
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { V2Actor } from "../walkSim";
import { journeyToLocal, localToJourney, type MapFrame } from "../city/farCity";
import type { MissionData } from "../world/missionData";
import type { TravelOption } from "../world/missionPlan";
import { StreetModel, signalAxis, signalLight, type Light } from "../world/missionStreet";
import { createMissionTraffic, stepMissionTraffic, type TrafficKind } from "../world/missionTraffic";
import { createRules, lightAhead, stepRules, type MissionFault } from "../world/missionRules";
import { dressVehicle, makeVehicleShell, type LiveVehicle } from "./NguyenHueScene";
import type { StreetVehicle } from "../world/streetTraffic";

const MAX_POLES = 10;
const LAMP_ON: Record<Light, string> = { red: "#FF3B2F", yellow: "#FFC21A", green: "#2BD15C" };
const LAMP_OFF = "#3A3F47";
const POLE_MAT = new THREE.MeshStandardMaterial({ color: "#3B434D", roughness: 0.6 });

interface Pole {
  root: THREE.Group;
  lamps: Record<Light, THREE.MeshStandardMaterial>;
}
function makePole(): Pole {
  const root = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 3.4, 8), POLE_MAT);
  post.position.y = 1.7;
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.1, 0.32), POLE_MAT);
  box.position.y = 3.6;
  root.add(post, box);
  const lamps = {} as Record<Light, THREE.MeshStandardMaterial>;
  (["red", "yellow", "green"] as const).forEach((c, i) => {
    const m = new THREE.MeshStandardMaterial({ color: LAMP_OFF, emissive: LAMP_ON[c], emissiveIntensity: 0 });
    const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.12, 16), m);
    lamp.position.set(0, 3.95 - i * 0.34, 0.165);
    root.add(lamp);
    lamps[c] = m;
  });
  return { root, lamps };
}

export interface MissionLightInfo {
  light: Light;
  dist: number;
}

export function MissionSim({
  frame,
  data,
  actor,
  option,
  seed,
  exempt,
  onFault,
  onLight,
}: {
  frame: MapFrame;
  data: MissionData;
  actor: MutableRefObject<V2Actor>;
  option: TravelOption;
  seed: number;
  /** cửa nhà + điểm đến (đông/bắc) – miễn chấm lỗi vỉa hè khi ra / vào */
  exempt: readonly { x: number; y: number }[];
  onFault: (text: string, faultsSoFar: string[], kinds: MissionFault[]) => void;
  onLight: (l: MissionLightInfo | null) => void;
}) {
  const toLocal = useMemo(() => journeyToLocal(frame), [frame]);
  const toJ = useMemo(() => localToJourney(frame), [frame]);
  const street = useMemo(() => new StreetModel(data.graph), [data.graph]);
  const traffic = useRef(createMissionTraffic(seed));
  const rules = useRef(createRules(option));
  const texts = useRef<string[]>([]);
  const prev = useRef<{ x: number; z: number } | null>(null);
  const area = useRef<{ x: number; y: number; loading: boolean } | null>(null);
  const live = useRef(new Map<number, LiveVehicle>());
  const pool = useRef(new Map<TrafficKind, LiveVehicle[]>());
  const root = useMemo(() => new THREE.Group(), []);
  const poles = useMemo(() => Array.from({ length: MAX_POLES }, makePole), []);
  const acc = useRef({ rules: 0, light: 0, lastLight: "" });
  useEffect(() => {
    poles.forEach((p) => {
      p.root.visible = false;
      root.add(p.root);
    });
    const liveMap = live.current;
    return () => {
      liveMap.forEach((v) => v.root.removeFromParent());
      liveMap.clear();
      poles.forEach((p) => p.root.removeFromParent());
    };
  }, [poles, root]);

  useFrame((_, dt) => {
    const a = actor.current;
    const [ex, ey] = toJ([a.x, a.z]);
    const p = { x: ex, y: ey };
    // nhà quanh người chơi: nạp lại khi đi xa 150 m
    const ar = area.current;
    if (!ar || (!ar.loading && Math.hypot(ar.x - p.x, ar.y - p.y) > 150)) {
      const next = { x: p.x, y: p.y, loading: true };
      area.current = next;
      void data
        .areaAt(p, 320)
        .then((d) => street.setBuildings(d.buildings))
        .catch(() => undefined)
        .finally(() => (next.loading = false));
    }
    // không đi xuyên nhà (tua nhanh / dịch chuyển xa thì bỏ qua một khung)
    const pv = prev.current;
    if (pv && Math.hypot(a.x - pv.x, a.z - pv.z) < 3 && street.blocked(p)) {
      a.x = pv.x;
      a.z = pv.z;
      a.speed = 0;
    } else prev.current = { x: a.x, z: a.z };
    // hướng người chơi theo đông/bắc
    const [fx, fy] = toJ([a.x + Math.sin(a.heading), a.z + Math.cos(a.heading)]);
    const h = Math.atan2(fy - ey, fx - ex);
    const tr = traffic.current;
    stepMissionTraffic(tr, data.graph, { x: ex, y: ey, h }, dt);
    // chấm lỗi 10 lần / giây
    acc.current.rules += dt;
    if (acc.current.rules >= 0.1) {
      for (const ev of stepRules(rules.current, { g: data.graph, street, traffic: tr, p, h, speed: Math.abs(a.speed), exempt }, acc.current.rules)) {
        if (!texts.current.includes(ev.text)) texts.current.push(ev.text);
        onFault(ev.text, texts.current.slice(), rules.current.faults.slice());
      }
      acc.current.rules = 0;
    }
    acc.current.light += dt;
    if (acc.current.light >= 0.5) {
      acc.current.light = 0;
      const la = lightAhead({ g: data.graph, street, traffic: tr, p, h });
      const k = la ? `${la.light}:${Math.round(la.dist / 5)}` : "";
      if (k !== acc.current.lastLight) {
        acc.current.lastLight = k;
        onLight(la);
      }
    }
    // xe
    const seen = new Set<number>();
    for (const v of tr.vehicles) {
      seen.add(v.id);
      let e = live.current.get(v.id);
      if (!e) {
        e = pool.current.get(v.kind)?.pop() ?? makeVehicleShell(v.kind, v.id);
        dressVehicle(e, { kind: v.kind, color: v.color } as StreetVehicle);
        live.current.set(v.id, e);
        root.add(e.root);
      }
      const [lx, lz] = toLocal([v.x, v.y]);
      const [hx, hz] = toLocal([v.x + Math.cos(v.h), v.y + Math.sin(v.h)]);
      e.root.position.set(lx, 0, lz);
      e.rider.root.visible = Math.hypot(lx - a.x, lz - a.z) < 70;
      // thân xe đã gộp hướng −Z → quay theo hướng chạy + 180°
      e.root.rotation.y = Math.atan2(hx - lx, hz - lz) + Math.PI;
    }
    live.current.forEach((e, id) => {
      if (seen.has(id)) return;
      e.root.removeFromParent();
      live.current.delete(id);
      const list = pool.current.get(e.kind as TrafficKind) ?? pool.current.set(e.kind as TrafficKind, []).get(e.kind as TrafficKind)!;
      list.push(e);
    });
    // cột đèn ở nút có đèn gần (≤ 160 m): đặt ở góc nút, mặt đèn quay về phía người chơi đang tới, hiện màu cho hướng đó
    const sigs = street.signalsNear(p, 160).slice(0, MAX_POLES);
    poles.forEach((pole, i) => {
      const n = sigs[i];
      if (n === undefined) {
        pole.root.visible = false;
        return;
      }
      const nx = data.graph.xs[n];
      const ny = data.graph.ys[n];
      const ax = signalAxis(data.graph, n);
      const hit = street.nearest({ x: nx, y: ny });
      const r = (hit?.seg.half ?? 4) + 1.2;
      // góc phải – phía trước theo hướng người chơi tới
      const cx = nx + (Math.cos(ax) + Math.cos(ax - Math.PI / 2)) * r * 0.7;
      const cy = ny + (Math.sin(ax) + Math.sin(ax - Math.PI / 2)) * r * 0.7;
      const [lx, lz] = toLocal([cx, cy]);
      pole.root.position.set(lx, 0, lz);
      pole.root.rotation.y = Math.atan2(a.x - lx, a.z - lz);
      pole.root.visible = true;
      const light = signalLight(data.graph, n, h, tr.time);
      (["red", "yellow", "green"] as const).forEach((c) => {
        const m = pole.lamps[c];
        m.color.set(c === light ? LAMP_ON[c] : LAMP_OFF);
        m.emissiveIntensity = c === light ? 0.9 : 0;
      });
    });
  });
  return <primitive object={root} />;
}
