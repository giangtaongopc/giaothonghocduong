import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { elbowPosition } from "./armIk";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { CHARACTER_ASSETS, DEFAULT_CHARACTER, ONCE_CLIPS, type CharacterClip, type CharacterModel } from "../assets/registry";
import { CLIP_SPEED, chooseLocomotion } from "./locomotion";
import { BRAKE_LEAN_DEG, signalArmDirection, type RiderGestures } from "./riderGestures";

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _qw = new THREE.Quaternion();
const _qp = new THREE.Quaternion();

/**
 * Tư thế gốc (trước lớp cử chỉ) của các xương đã bị chỉnh – khôi phục đầu khung sau. Cần vì clip có thể không có khoá cho
 * xương đó (vd. "spine" khi đạp xe): không khôi phục thì phép xoay cộng dồn mỗi khung (lỗi ngả người lật ngửa).
 */
type Saved = Map<THREE.Object3D, THREE.Quaternion>;

/** Xoay xương `bone` (trong thế giới) thêm `delta`, pha trộn theo trọng số w với tư thế clip. */
function addWorldRotation(bone: THREE.Object3D, delta: THREE.Quaternion, w: number, saved?: Saved) {
  if (saved && !saved.has(bone)) saved.set(bone, bone.quaternion.clone());
  bone.getWorldQuaternion(_qw);
  bone.parent!.getWorldQuaternion(_qp);
  const target = _qp.invert().multiply(delta.clone().multiply(_qw));
  bone.quaternion.slerp(target, w);
  bone.updateMatrixWorld(true);
}

/** Hướng xương `bone` → `child` về `dir` (thế giới), trọng số w. */
function aimBone(bone: THREE.Object3D, child: THREE.Object3D, dir: THREE.Vector3, w: number, saved?: Saved) {
  bone.getWorldPosition(_v1);
  child.getWorldPosition(_v2);
  const cur = _v2.sub(_v1).normalize();
  _q.setFromUnitVectors(cur, dir);
  addWorldRotation(bone, _q, w, saved);
}

const _t = new THREE.Vector3();
const _pole = new THREE.Vector3();
const _s = new THREE.Vector3();
const _e = new THREE.Vector3();
const _h = new THREE.Vector3();
const _d = new THREE.Vector3();

function reachTwoBone(up: THREE.Object3D, fore: THREE.Object3D, hand: THREE.Object3D, target: THREE.Vector3, poleDir: THREE.Vector3, w: number, saved: Saved) {
  up.getWorldPosition(_s);
  fore.getWorldPosition(_e);
  hand.getWorldPosition(_h);
  const l1 = _s.distanceTo(_e);
  const l2 = _e.distanceTo(_h);
  const elbow = elbowPosition(_s, target, l1, l2, poleDir, new THREE.Vector3());
  aimBone(up, fore, elbow.sub(_s).normalize(), w, saved);
  fore.getWorldPosition(_e);
  aimBone(fore, hand, _d.copy(target).sub(_e).normalize(), w, saved);
}

/** Trạng thái vị trí tối thiểu mà nhân vật đọc mỗi khung hình (không gây render lại React). */
export interface CharacterPose {
  x: number;
  z: number;
  heading: number;
  speed: number;
}

const FADE = 0.25;
/** Góc quay đầu tối đa khi nhìn hai phía (rad, ~60°). */
const HEAD_YAW = 1.05;

/**
 * Nhân vật học sinh GLB (V8.8 ART-01): skeleton + AnimationMixer, chọn clip theo vận tốc thật để chân không trượt.
 * `sequence` phát lần lượt các clip một lần (vd. nhìn trái → nhìn phải) rồi về Idle; `clip` ép một clip lặp.
 */
export function StudentCharacter({
  model,
  pose,
  scale = 1.3,
  clip,
  sequence,
  helmet = false,
  strapped = false,
  phase = null,
  pushing = false,
  riding = null,
  gestures = null,
  lookAround = false,
  lookBack = false,
  grips = null,
}: {
  model: CharacterModel;
  pose: MutableRefObject<CharacterPose>;
  scale?: number;
  clip?: CharacterClip | null;
  sequence?: readonly CharacterClip[] | null;
  helmet?: boolean;
  strapped?: boolean;
  /** Pha 0…1 điều khiển trực tiếp clip đang phát (vd. BikePedal khớp đùi đĩa xe). */
  phase?: MutableRefObject<number> | null;
  /** Đang dắt xe: dùng BikeWalkPush theo vận tốc (dừng thì giữ khung, tay vẫn trên tay lái). */
  pushing?: boolean;
  /** Đang ngồi trên xe khi chơi: chạy thì phát clip này (BikePedal khớp pha đùi đĩa / BikeSit cho xe điện), dừng thì chống chân. */
  riding?: CharacterClip | null;
  /** Cử chỉ người đi xe (ART-02 phần 2): tay báo rẽ, ngả người khi phanh – áp sau clip. */
  gestures?: MutableRefObject<RiderGestures> | null;
  /** Đang dắt xe đứng chờ: tay vẫn giữ tay lái, chỉ quay đầu nhìn trái – phải – trái (thay cho clip LookLeft/LookRight cả người). */
  lookAround?: boolean;
  /** Ngoái nhìn phía sau qua vai trái (xe đạp không có gương) – quay đầu + vặn nhẹ thân. */
  lookBack?: boolean;
  /**
   * Dắt xe nặng: điểm hai tay phải nắm (toạ độ cục bộ nhân vật, chưa nhân `scale`; +X = bên trái nhân vật, +Z = phía trước).
   * Có thì hai cánh tay được kéo tới tay nắm (IK hai đoạn) sau clip – không dắt một tay như xe đạp.
   */
  grips?: { left: readonly [number, number, number]; right: readonly [number, number, number] } | null;
}) {
  const asset = CHARACTER_ASSETS[model];
  const gltf = useGLTF(asset.url);
  const root = useRef<THREE.Group>(null);
  const object = useMemo(() => {
    const o = cloneSkinned(gltf.scene);
    o.traverse((n) => {
      const m = n as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = false;
        m.frustumCulled = false; // khung bao của SkinnedMesh không theo tư thế
      }
    });
    return o;
  }, [gltf.scene]);
  const mixer = useMemo(() => new THREE.AnimationMixer(object), [object]);
  const actions = useMemo(() => {
    const map = new Map<string, THREE.AnimationAction>();
    for (const c of gltf.animations) {
      const a = mixer.clipAction(c);
      if (ONCE_CLIPS.has(c.name as CharacterClip)) {
        a.setLoop(THREE.LoopOnce, 1);
        a.clampWhenFinished = true;
      }
      map.set(c.name, a);
    }
    return map;
  }, [gltf.animations, mixer]);
  const bones = useMemo(() => {
    const get = (n: string) => object.getObjectByName(n) ?? null;
    return {
      head: get("head"),
      spine: get("spine"),
      arm: {
        left: [get("upperarm_L"), get("forearm_L"), get("hand_L"), get("socket_hand_L")],
        right: [get("upperarm_R"), get("forearm_R"), get("hand_R"), get("socket_hand_R")],
      },
    };
  }, [object]);
  const saved = useRef<Saved>(new Map());
  const current = useRef<string | null>(null);
  const seq = useRef<{ list: readonly CharacterClip[]; index: number; until: number } | null>(null);
  const look = useRef({ t: 0, w: 0 });
  const gripW = useRef(0);
  const backW = useRef(0);

  useEffect(() => {
    for (const name of asset.accessories) {
      const node = object.getObjectByName(name);
      if (node) node.visible = name === "acc_helmet" ? helmet : helmet && strapped;
    }
  }, [object, asset.accessories, helmet, strapped]);

  useEffect(() => {
    seq.current = sequence && sequence.length ? { list: sequence, index: -1, until: 0 } : null;
  }, [sequence]);

  // Chỉ dừng action khi gỡ: không uncacheRoot vì StrictMode gỡ/gắn lại effect mà vẫn giữ các action đã memo.
  useEffect(() => {
    current.current = null;
    return () => {
      mixer.stopAllAction();
      current.current = null;
    };
  }, [mixer]);

  const play = (name: string, timeScale = 1, restart = false) => {
    const next = actions.get(name);
    if (!next) return;
    const prevName = current.current;
    if (prevName !== name || restart) {
      const prev = prevName && prevName !== name ? actions.get(prevName) : undefined;
      next.reset();
      next.enabled = true;
      next.setEffectiveWeight(1);
      next.play();
      if (prev) prev.crossFadeTo(next, FADE, false);
      else if (prevName !== name) next.fadeIn(FADE);
      current.current = name;
    }
    next.timeScale = timeScale;
  };

  useFrame((_, dt) => {
    const p = pose.current;
    if (root.current) {
      root.current.position.set(p.x, 0, p.z);
      root.current.rotation.y = p.heading;
    }
    const s = seq.current;
    const t = mixer.time;
    if (s) {
      if (s.index < 0 || t >= s.until) {
        s.index += 1;
        if (s.index < s.list.length) {
          const name = s.list[s.index];
          const dur = actions.get(name)?.getClip().duration ?? 1;
          play(name, 1, true); // luôn phát lại từ đầu, kể cả khi trùng clip trước
          s.until = t + dur;
        } else {
          seq.current = null;
        }
      }
    } else if (riding) {
      if (Math.abs(p.speed) > 0.05) play(riding, riding === "BikePedal" && phase ? 0 : 1);
      else play("BikeFootDown");
    } else if (clip) {
      play(clip, phase ? 0 : 1);
    } else if (pushing) {
      play("BikeWalkPush", Math.min(1.8, Math.abs(p.speed) / (CLIP_SPEED.Walk * scale)) * Math.sign(p.speed || 1));
    } else {
      const loco = chooseLocomotion(p.speed, scale);
      play(loco.clip, loco.timeScale);
    }
    if (phase && current.current && !s && (!riding || current.current === "BikePedal")) {
      const a = actions.get(current.current);
      if (a) a.time = (((phase.current % 1) + 1) % 1) * a.getClip().duration;
    }
    // khôi phục tư thế trước lớp cử chỉ của khung trước (rồi mixer ghi đè các xương có khoá)
    for (const [b, q] of saved.current) b.quaternion.copy(q);
    saved.current.clear();
    mixer.update(Math.min(dt, 0.1));
    // quay đầu nhìn hai phía khi đứng chờ (dắt xe): trái → phải → trái → phải rồi giữ nhìn phía xe làn gần tới (phải: xe đi −Z)
    const lk = look.current;
    lk.w += ((lookAround ? 1 : 0) - lk.w) * Math.min(1, dt * 4);
    lk.t = lookAround ? lk.t + Math.min(dt, 0.1) : 0;
    if (lk.w > 0.01 && bones.head && root.current) {
      root.current.updateMatrixWorld(true);
      const yaw = lk.t < 5.25 ? Math.sin((lk.t / 3) * Math.PI * 2) : -1; // +: quay sang trái nhân vật
      _q.setFromAxisAngle(_dir.set(0, 1, 0), HEAD_YAW * yaw * lk.w);
      addWorldRotation(bones.head, _q, 1, saved.current);
    }
    // ngoái nhìn sau qua vai trái (xe đạp / xe đạp điện không có gương)
    backW.current += ((lookBack ? 1 : 0) - backW.current) * Math.min(1, dt * 7);
    if (backW.current > 0.01 && root.current) {
      root.current.updateMatrixWorld(true);
      if (bones.spine) {
        _q.setFromAxisAngle(_dir.set(0, 1, 0), 0.45 * backW.current);
        addWorldRotation(bones.spine, _q, 1, saved.current);
      }
      if (bones.head) {
        _q.setFromAxisAngle(_dir.set(0, 1, 0), 1.25 * backW.current);
        addWorldRotation(bones.head, _q, 1, saved.current);
      }
    }
    // hai tay nắm tay lái xe nặng (xe gắn máy, xe đạp điện)
    gripW.current += ((grips ? 1 : 0) - gripW.current) * Math.min(1, dt * 6);
    if (grips && gripW.current > 0.01 && root.current) {
      root.current.updateMatrixWorld(true);
      for (const side of ["left", "right"] as const) {
        const [up, fore, hand] = bones.arm[side];
        if (!up || !fore || !hand) continue;
        const [gx, gy, gz] = grips[side];
        root.current.localToWorld(_t.set(gx * scale, gy * scale, gz * scale));
        // khuỷu tay chỉ xuống dưới, hơi ra ngoài và ra sau
        root.current.localToWorld(_pole.set((side === "left" ? 0.6 : -0.6) * scale, -1.2 * scale, -0.6 * scale)).sub(root.current.position);
        reachTwoBone(up, fore, hand, _t, _pole, gripW.current, saved.current);
      }
    }
    const g = gestures?.current;
    if (g && root.current && (g.brakeWeight > 0 || g.signalWeight > 0)) {
      root.current.updateMatrixWorld(true);
      const h = p.heading;
      if (g.brakeWeight > 0 && bones.spine) {
        // ngả lưng ra sau quanh trục phải của nhân vật (phải = −X cục bộ)
        _dir.set(-Math.cos(h), 0, Math.sin(h));
        _q.setFromAxisAngle(_dir, ((BRAKE_LEAN_DEG * Math.PI) / 180) * g.brakeWeight);
        addWorldRotation(bones.spine, _q, 1, saved.current);
      }
      if (g.signalWeight > 0 && g.armSide) {
        const chain = bones.arm[g.armSide];
        const [d0, d1, d2] = signalArmDirection(h, g.armSide);
        _dir.set(d0, d1, d2).normalize();
        for (let i = 0; i < 3; i++) {
          const b = chain[i];
          const c = chain[i + 1];
          if (b && c) aimBone(b, c, _dir.clone(), g.signalWeight, saved.current);
        }
      }
    }
  });

  return (
    <group ref={root}>
      <primitive object={object} scale={scale} />
    </group>
  );
}

/** Tải trước nhân vật: mặc định chỉ nhân vật ở sảnh; `all` = cả nhân vật còn lại (gọi sau khi đã vào sảnh). */
export function preloadCharacters(all = false) {
  for (const [k, a] of Object.entries(CHARACTER_ASSETS)) if (all || k === DEFAULT_CHARACTER) useGLTF.preload(a.url);
}
