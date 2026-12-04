/**
 * Nhân vật GameStudio V9.0 (Human Skeleton V2) – một component cho cả góc nhìn thứ ba (toàn thân) và góc nhìn thứ nhất
 * (ẩn lưới đầu, giữ nguyên tay/thân → hai góc nhìn luôn cùng màu da, trang phục, trạng thái tay và vật đang cầm).
 * Thứ tự mỗi khung: AnimationMixer → tư thế ngón (HandPoseBlender, mượt) → `afterAnimate` (Hand IK của cảnh gọi).
 */
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { HAND_POSES, HandPoseBlender, type HandPose } from "./handPoses";
import { applyHandPose, buildHandRig, buildLegRig, type HandRig, type LegRig } from "./handRig";
import { V9_CHARACTERS, type V9CharacterId } from "./assets";
import { applyFace, bindFace, gazeTo, type FaceBinding } from "./face/applyFace";
import type { FaceEngine, FaceFrame } from "./face/faceEngine";

export interface V9CharacterApi {
  rest: { b: THREE.Bone; q: THREE.Quaternion; p: THREE.Vector3 }[];
  root: THREE.Group;
  skeleton: THREE.Skeleton;
  hands: { l: HandRig; r: HandRig };
  legs: { l: LegRig; r: LegRig };
  head: THREE.Object3D | null;
  bone: (name: string) => THREE.Bone;
  mixer: THREE.AnimationMixer;
  clips: string[];
  /** Morph khuôn mặt ARKit đã gắn (count = số blendshape có trên mô hình). */
  face: FaceBinding;
  /** Khung khuôn mặt vừa áp (để Face Lab hiển thị). */
  lastFace: FaceFrame | null;
  tris: number;
}

export interface V9CharacterProps {
  id?: V9CharacterId;
  clip?: string | null;
  speed?: number;
  /** Tư thế ngón mỗi tay (null = để clip điều khiển ngón). */
  handPose?: { l?: HandPose | null; r?: HandPose | null };
  handWeight?: number;
  hideHead?: boolean;
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  apiRef?: MutableRefObject<V9CharacterApi | null>;
  afterAnimate?: (api: V9CharacterApi, dt: number) => void;
  castShadow?: boolean;
  /** Facial Animation Engine dùng chung (null = mặt đứng yên). */
  face?: FaceEngine | null;
  /** Điểm cần nhìn (thế giới) – giao tiếp mắt; null = đảo mắt tự nhiên. */
  lookAt?: () => THREE.Vector3 | null;
  /** Ẩn lưới (vẫn cập nhật xương) – dùng làm "người điều khiển" cho nhân vật VRM. */
  hidden?: boolean;
  /** Gọi cuối mỗi khung, sau clip + ngón + IK + khuôn mặt (vd. chép tư thế sang VRM). */
  afterAll?: (api: V9CharacterApi, dt: number, face: FaceFrame | null) => void;
}

export function V9Character({
  id = "male",
  clip = "Idle",
  speed = 1,
  handPose,
  handWeight = 1,
  hideHead = false,
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  apiRef,
  afterAnimate,
  castShadow = true,
  face = null,
  lookAt,
  hidden = false,
  afterAll,
}: V9CharacterProps) {
  const asset = V9_CHARACTERS[id];
  const gltf = useGLTF(asset.url);
  const api = useMemo<V9CharacterApi>(() => {
    const root = cloneSkinned(gltf.scene) as THREE.Group;
    let skeleton: THREE.Skeleton | null = null;
    let head: THREE.Object3D | null = null;
    let tris = 0;
    root.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (m.isMesh) {
        m.castShadow = castShadow;
        m.frustumCulled = false; // lưới có xương: hộp bao lúc bind không theo tư thế
        const g = m.geometry;
        tris += (g.index ? g.index.count : g.attributes.position.count) / 3;
        if (m.isSkinnedMesh && !skeleton) skeleton = m.skeleton;
      }
    });
    if (!skeleton) throw new Error(`${asset.id}: không có skeleton`);
    // lưới đầu nhiều vật liệu → glTF tách thành nhóm "<id>_head" chứa nhiều lưới con: ẩn cả nhóm
    head = root.getObjectByName(`${asset.id}_head`) ?? null;
    const sk = skeleton as THREE.Skeleton;
    root.updateMatrixWorld(true);
    const hands = { l: buildHandRig(sk, "l"), r: buildHandRig(sk, "r") };
    const legs = { l: buildLegRig(sk, "l"), r: buildLegRig(sk, "r") };
    const mixer = new THREE.AnimationMixer(root);
    // tư thế nghỉ của mọi xương: clip đã tối ưu bỏ track của xương đứng yên → phải tự đặt lại mỗi khung, nếu không các
    // chỉnh sửa sau clip (chồm thân, vươn vai, IK) bị cộng dồn qua các khung
    const rest = sk.bones.map((b) => ({ b, q: b.quaternion.clone(), p: b.position.clone() }));
    return {
      rest,
      root,
      skeleton: sk,
      hands,
      legs,
      head,
      bone: (n) => {
        const b = sk.getBoneByName(n);
        if (!b) throw new Error(`thiếu xương ${n}`);
        return b;
      },
      mixer,
      clips: gltf.animations.map((a) => a.name),
      tris: Math.round(tris),
      face: bindFace(root, sk.getBoneByName("Head") ?? null, sk),
      lastFace: null,
    };
  }, [gltf, asset.id, castShadow]);

  useEffect(() => {
    if (apiRef) apiRef.current = api;
    return () => {
      api.mixer.stopAllAction();
      if (apiRef?.current === api) apiRef.current = null;
    };
  }, [api, apiRef]);

  // đổi clip: chuyển mượt 0,25 s
  const current = useRef<THREE.AnimationAction | null>(null);
  useEffect(() => {
    const a = clip ? gltf.animations.find((c) => c.name === clip) : null;
    const prev = current.current;
    if (!a) {
      prev?.fadeOut(0.2);
      current.current = null;
      return;
    }
    const act = api.mixer.clipAction(a);
    act.reset().setEffectiveWeight(1).play();
    if (prev && prev !== act) prev.crossFadeTo(act, 0.25, false);
    current.current = act;
  }, [clip, api, gltf.animations]);

  useEffect(() => {
    if (api.head) api.head.visible = !hideHead;
  }, [api, hideHead]);

  const blenders = useRef({ l: new HandPoseBlender(HAND_POSES.H02.pose), r: new HandPoseBlender(HAND_POSES.H02.pose) });
  const want = useRef(handPose);
  want.current = handPose;
  const after = useRef(afterAnimate);
  after.current = afterAnimate;
  const faceRef = useRef(face);
  faceRef.current = face;
  const lookRef = useRef(lookAt);
  lookRef.current = lookAt;
  const afterAllRef = useRef(afterAll);
  afterAllRef.current = afterAll;

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 20);
    for (const r of api.rest) {
      r.b.quaternion.copy(r.q);
      r.b.position.copy(r.p);
    }
    api.mixer.update(dt * speed);
    api.root.updateMatrixWorld(true);
    for (const side of ["l", "r"] as const) {
      const target = want.current?.[side];
      if (!target) continue;
      const bl = blenders.current[side];
      bl.set(target);
      applyHandPose(api.hands[side], bl.update(dt), handWeight);
    }
    after.current?.(api, dt);
    const fe = faceRef.current;
    if (fe && api.face.count > 0) {
      const target = lookRef.current?.() ?? null;
      let gaze = null;
      if (target && api.face.head) {
        const eye = api.face.head.getWorldPosition(new THREE.Vector3());
        eye.y += 0.09 * api.root.getWorldScale(new THREE.Vector3()).y; // tầm mắt trên gốc xương Head
        gaze = gazeTo(api.root, eye, target);
      }
      const fr = fe.update(dt, gaze);
      applyFace(api.face, fr, api.root);
      api.lastFace = fr;
    }
    afterAllRef.current?.(api, dt, fe && api.face.count > 0 ? api.lastFace : null);
  });

  return <primitive object={api.root} position={position} rotation-y={rotationY} scale={scale} visible={!hidden} />;
}

export function preloadV9(id: V9CharacterId = "male") {
  useGLTF.preload(V9_CHARACTERS[id].url);
}
