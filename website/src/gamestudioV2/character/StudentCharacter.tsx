import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { CHARACTER_ASSETS, type CharacterClip, type CharacterModel } from "../assets/registry";
import { CLIP_SPEED, chooseLocomotion } from "./locomotion";

/** Trạng thái vị trí tối thiểu mà nhân vật đọc mỗi khung hình (không gây render lại React). */
export interface CharacterPose {
  x: number;
  z: number;
  heading: number;
  speed: number;
}

const ONCE: ReadonlySet<CharacterClip> = new Set(["LookLeft", "LookRight", "LookBehind", "TurnLeft", "TurnRight"]);
const FADE = 0.25;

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
      if (ONCE.has(c.name as CharacterClip)) {
        a.setLoop(THREE.LoopOnce, 1);
        a.clampWhenFinished = true;
      }
      map.set(c.name, a);
    }
    return map;
  }, [gltf.animations, mixer]);
  const current = useRef<string | null>(null);
  const seq = useRef<{ list: readonly CharacterClip[]; index: number; until: number } | null>(null);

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
    mixer.update(Math.min(dt, 0.1));
  });

  return (
    <group ref={root}>
      <primitive object={object} scale={scale} />
    </group>
  );
}

export function preloadCharacters() {
  for (const a of Object.values(CHARACTER_ASSETS)) useGLTF.preload(a.url);
}
