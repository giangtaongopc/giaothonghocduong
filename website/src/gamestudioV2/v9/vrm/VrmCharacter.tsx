/**
 * Nhân vật VRM (VRoid Studio / VRM 0.x – 1.0) chạy trên hệ thống V9: một nhân vật V9 ẨN làm người điều khiển (clip, ngón tay,
 * Hand IK, Foot IK, Facial Animation Engine giữ nguyên) → adapter chép tư thế + biểu cảm + ánh nhìn sang VRM mỗi khung.
 * three-vrm (MIT, pixiv) nạp VRM, shader MToon, lò xo tóc / áo (spring bone), biểu cảm, lookAt.
 */
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { VRMLoaderPlugin, VRMUtils, type VRM } from "@pixiv/three-vrm";
import type { FaceEngine, FaceFrame } from "../face/faceEngine";
import type { HandPose } from "../handPoses";
import { V9Character, type V9CharacterApi } from "../V9Character";
import { applyDeltas, arkitToVrmExpressions, pinLimb, sourceDeltas, transferHips, VRM_TO_V9, type PoseSource, type PoseTarget } from "./vrmAdapter";
import { applyCustomization, downscaleTextures, type Customization } from "./vrmCustomize";
import { evaluateVrmLicense, type LicenseReport } from "./vrmLicense";
import { captureWardrobeBindPose, VrmWardrobeLayer } from "./VrmWardrobeLayer";
import { wardrobeProfile, type WardrobeChoice } from "./vrmWardrobe";

export interface VrmStats {
  name: string;
  authors: string;
  license: string;
  metaVersion: string;
  tris: number;
  bones: number;
  meshes: number;
  materials: number;
  textures: number;
  textureMB: number;
  expressions: string[];
  springBones: number;
  height: number;
  license_report: LicenseReport;
  /** Bộ nhớ texture trước / sau khi giảm độ phân giải (MB). */
  texBefore?: number;
  texAfter?: number;
}

/** Ghim tay / chân VRM vào đúng đầu chi của người điều khiển V9 (bù chênh tỉ lệ). */
export interface PinOptions {
  hands?: boolean;
  feet?: boolean;
}

export function VrmCharacter({
  url,
  clip = "Idle",
  speed = 1,
  handPose,
  face = null,
  lookAt,
  position = [0, 0, 0],
  onStats,
  onError,
  vrmRef,
  afterAnimate,
  pin,
  onPinError,
  firstPerson = false,
  customization,
  wardrobe,
  onWardrobeStatus,
  maxTexture = 0,
  driverRef,
  rotationY = 0,
}: {
  /** Đường dẫn .vrm trên web, hoặc nội dung tệp (ArrayBuffer) chọn từ máy. */
  url: string | ArrayBuffer;
  clip?: string | null;
  speed?: number;
  handPose?: { l?: HandPose | null; r?: HandPose | null };
  face?: FaceEngine | null;
  lookAt?: () => THREE.Vector3 | null;
  position?: [number, number, number];
  onStats?: (s: VrmStats) => void;
  onError?: (msg: string) => void;
  vrmRef?: MutableRefObject<VRM | null>;
  /** IK / chỉnh tư thế trên người điều khiển V9 (trước khi chép sang VRM). */
  afterAnimate?: (api: V9CharacterApi, dt: number) => void;
  pin?: PinOptions;
  onPinError?: (e: { l: number; r: number; fl: number; fr: number }) => void;
  /** Bật hệ First Person của VRM (ẩn đầu với camera góc nhìn thứ nhất qua layer). */
  firstPerson?: boolean;
  customization?: Customization;
  wardrobe?: WardrobeChoice;
  onWardrobeStatus?: (status: "loading" | "ready" | "error") => void;
  /** Cạnh texture tối đa (px) – 0 = giữ nguyên. */
  maxTexture?: number;
  driverRef?: MutableRefObject<V9CharacterApi | null>;
  rotationY?: number;
}) {
  const [vrm, setVrm] = useState<VRM | null>(null);
  const cb = useRef({ onStats, onError, onPinError });
  cb.current = { onStats, onError, onPinError };

  useEffect(() => {
    let alive = true;
    let loaded: VRM | null = null;
    const loader = new GLTFLoader();
    // ảnh nhúng trong VRM: nạp bằng thẻ <img> (TextureLoader) thay vì fetch (ImageBitmapLoader) – CSP của web chỉ cho
    // connect-src 'self' + Supabase, còn img-src có blob:
    loader.register((parser) => {
      (parser as unknown as { textureLoader: THREE.Loader }).textureLoader = new THREE.TextureLoader(parser.options.manager);
      return { name: "gs2_img_texture_loader" };
    });
    loader.register((parser) => new VRMLoaderPlugin(parser));
    // tệp chọn từ máy: đọc thẳng ArrayBuffer (parseAsync) – không tạo blob: URL, không fetch
    (typeof url === "string" ? loader.loadAsync(url) : loader.parseAsync(url, ""))
      .then((gltf) => {
        const v = gltf.userData.vrm as VRM | undefined;
        if (!v) throw new Error("Tệp không phải VRM (thiếu phần mở rộng VRM / VRMC_vrm).");
        VRMUtils.removeUnnecessaryVertices(gltf.scene);
        VRMUtils.combineSkeletons(gltf.scene);
        VRMUtils.rotateVRM0(v);
        v.scene.userData.gs2BaseQuat = v.scene.quaternion.clone(); // VRM 0.x đã quay 180°
        v.firstPerson?.setup();
        if (wardrobeProfile(url)) captureWardrobeBindPose(v);
        const tex = maxTexture > 0 ? downscaleTextures(v.scene, maxTexture) : null;
        v.scene.traverse((o) => {
          o.frustumCulled = false;
          if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true;
        });
        if (!alive) return VRMUtils.deepDispose(v.scene);
        loaded = v;
        setVrm(v);
        cb.current.onStats?.({ ...statsOf(v), texBefore: tex?.before, texAfter: tex?.after });
      })
      .catch((e: unknown) => alive && cb.current.onError?.(e instanceof Error ? e.message : String(e)));
    return () => {
      alive = false;
      if (loaded) VRMUtils.deepDispose(loaded.scene);
      setVrm(null);
    };
  }, [url, maxTexture]);

  useEffect(() => {
    if (vrm) applyCustomization(vrm.scene, customization ?? {});
  }, [vrm, customization]);

  // góc nhìn thứ nhất: camera không thấy lớp "chỉ góc nhìn thứ ba" (đầu, tóc) của VRM
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    if (!vrm?.firstPerson) return;
    const fp = vrm.firstPerson;
    if (firstPerson) {
      camera.layers.enable(fp.firstPersonOnlyLayer);
      camera.layers.disable(fp.thirdPersonOnlyLayer);
    } else {
      camera.layers.disable(fp.firstPersonOnlyLayer);
      camera.layers.enable(fp.thirdPersonOnlyLayer);
    }
    return () => {
      camera.layers.disable(fp.firstPersonOnlyLayer);
      camera.layers.enable(fp.thirdPersonOnlyLayer);
    };
  }, [vrm, firstPerson, camera]);

  useEffect(() => {
    if (vrmRef) vrmRef.current = vrm;
  }, [vrm, vrmRef]);

  const target = useMemo<PoseTarget | null>(() => {
    if (!vrm) return null;
    const hips = vrm.humanoid.getNormalizedBoneNode("hips");
    if (!hips) return null;
    return {
      node: (n) => vrm.humanoid.getNormalizedBoneNode(n as Parameters<typeof vrm.humanoid.getNormalizedBoneNode>[0]) ?? null,
      hipsRest: hips.position.clone(),
      vrm0: vrm.meta?.metaVersion === "0",
      hipScale: 1,
    };
  }, [vrm]);

  const src = useRef<{ api: V9CharacterApi; s: PoseSource } | null>(null);
  const transfer = (api: V9CharacterApi, dt: number, fr: FaceFrame | null) => {
    if (!vrm || !target) return;
    if (src.current?.api !== api) {
      const bind = new Map<string, THREE.Quaternion>();
      const bones = new Map<string, THREE.Bone>();
      const sk = api.skeleton;
      let pelvisRest = new THREE.Vector3();
      for (const v9 of Object.values(VRM_TO_V9)) {
        const b = sk.getBoneByName(v9);
        if (!b) continue;
        const m = sk.boneInverses[sk.bones.indexOf(b)].clone().invert();
        const p = new THREE.Vector3();
        const q = new THREE.Quaternion();
        m.decompose(p, q, new THREE.Vector3());
        bind.set(v9, q);
        bones.set(v9, b);
        if (v9 === "pelvis") pelvisRest = p;
      }
      src.current = { api, s: { bind, bones, root: api.root, pelvisRest } };
      target.hipScale = target.hipsRest.y / Math.max(0.1, pelvisRest.y);
    }
    // gốc VRM đi theo gốc người điều khiển (gameplay dời gốc để hông khớp yên xe…)
    vrm.scene.position.copy(api.root.position);
    vrm.scene.quaternion.copy(api.root.quaternion).multiply(vrm.scene.userData.gs2BaseQuat ?? new THREE.Quaternion());
    applyDeltas(sourceDeltas(src.current.s), target);
    transferHips(src.current.s, target);
    if (pin?.hands || pin?.feet) {
      vrm.scene.updateMatrixWorld(true);
      // ghim cả chân (ngồi xe, chống chân): hông VRM trùng ĐÚNG hông người điều khiển (điểm ngồi yên) – không theo tỉ lệ chiều cao
      const hips = target.node("hips");
      if (pin.feet && hips?.parent) {
        hips.position.copy(hips.parent.worldToLocal(api.bone("pelvis").getWorldPosition(new THREE.Vector3())));
        hips.updateMatrixWorld(true);
      }
      const N = (n: string) => target.node(n);
      const W = (b: string) => api.bone(b).getWorldPosition(new THREE.Vector3());
      const err = { l: 0, r: 0, fl: 0, fr: 0 };
      const pinAll = () => {
        for (const [side, s] of [
          ["left", "l"],
          ["right", "r"],
        ] as const) {
          if (pin.hands) {
            const u = N(`${side}UpperArm`);
            const lo = N(`${side}LowerArm`);
            const h = N(`${side}Hand`);
            if (u && lo && h) err[s] = pinLimb(u, lo, h, W(`hand_${s}`), W(`lowerarm_${s}`), N(`${side}Shoulder`));
          }
          if (pin.feet) {
            const u = N(`${side}UpperLeg`);
            const lo = N(`${side}LowerLeg`);
            const f = N(`${side}Foot`);
            if (u && lo && f) err[s === "l" ? "fl" : "fr"] = pinLimb(u, lo, f, W(`foot_${s}`), W(`calf_${s}`));
          }
        }
      };
      pinAll();
      // tay vẫn chưa tới (VRM thấp / tay ngắn hơn người điều khiển) → chồm thân thêm rồi ghim lại
      const spine = N("spine");
      for (let pass = 0; pass < 2 && pin.hands && spine && Math.max(err.l, err.r) > 0.008; pass++) {
        const miss = Math.max(err.l, err.r);
        const side = new THREE.Vector3(1, 0, 0).applyQuaternion(vrm.scene.getWorldQuaternion(new THREE.Quaternion()));
        const lean = Math.min(0.25, miss / 0.38);
        const wq = spine.getWorldQuaternion(new THREE.Quaternion()).premultiply(new THREE.Quaternion().setFromAxisAngle(side, lean));
        spine.quaternion.copy(spine.parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(wq));
        spine.updateMatrixWorld(true);
        pinAll();
      }
      cb.current.onPinError?.(err);
    }
    if (fr && vrm.expressionManager) {
      const ex = arkitToVrmExpressions(fr);
      for (const [k, val] of Object.entries(ex)) if (vrm.expressionManager.getExpression(k)) vrm.expressionManager.setValue(k, val);
    }
    if (fr && vrm.lookAt) {
      vrm.lookAt.target = undefined;
      vrm.lookAt.yaw = THREE.MathUtils.radToDeg(fr.eyes.yaw);
      vrm.lookAt.pitch = THREE.MathUtils.radToDeg(fr.eyes.pitch);
    }
    vrm.update(dt);
  };

  const profile = wardrobeProfile(url);
  return (
    <group position={position} rotation-y={rotationY}>
      <V9Character
        hidden
        apiRef={driverRef}
        clip={clip}
        speed={speed}
        handPose={handPose}
        face={face}
        lookAt={lookAt}
        afterAnimate={afterAnimate}
        afterAll={transfer}
        castShadow={false}
      />
      {vrm && <primitive object={vrm.scene} />}
      {vrm && profile && wardrobe && (
        <VrmWardrobeLayer vrm={vrm} profile={profile} choice={wardrobe} hairColor={customization?.hair} onStatus={onWardrobeStatus} />
      )}
    </group>
  );
}

export function statsOf(v: VRM): VrmStats {
  let tris = 0;
  let meshes = 0;
  const bones = new Set<THREE.Object3D>();
  const mats = new Set<THREE.Material>();
  const tex = new Set<THREE.Texture>();
  v.scene.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isMesh) return;
    meshes++;
    const g = m.geometry;
    tris += (g.index ? g.index.count : g.attributes.position.count) / 3;
    if (m.isSkinnedMesh) m.skeleton.bones.forEach((b) => bones.add(b));
    for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
      mats.add(mat);
      for (const val of Object.values(mat as unknown as Record<string, unknown>)) if (val instanceof THREE.Texture) tex.add(val);
      // MToon (ShaderMaterial) giữ texture trong uniforms
      const uni = (mat as THREE.ShaderMaterial).uniforms;
      if (uni) for (const u of Object.values(uni)) if (u?.value instanceof THREE.Texture) tex.add(u.value);
    }
  });
  let bytes = 0;
  tex.forEach((t) => {
    const img = t.image as { width?: number; height?: number } | undefined;
    if (img?.width && img.height) bytes += img.width * img.height * 4 * 1.33;
  });
  const box = new THREE.Box3().setFromObject(v.scene);
  const meta = v.meta as unknown as Record<string, unknown>;
  const authors = Array.isArray(meta.authors) ? (meta.authors as string[]).join(", ") : String(meta.author ?? "");
  const license = String(meta.licenseUrl ?? meta.licenseName ?? meta.otherLicenseUrl ?? "");
  return {
    name: String(meta.name ?? meta.title ?? "VRM"),
    authors,
    license,
    metaVersion: String(v.meta?.metaVersion ?? "?"),
    tris: Math.round(tris),
    bones: bones.size,
    meshes,
    materials: mats.size,
    textures: tex.size,
    textureMB: Math.round((bytes / 1048576) * 10) / 10,
    expressions: v.expressionManager ? v.expressionManager.expressions.map((e) => e.expressionName) : [],
    springBones: v.springBoneManager ? v.springBoneManager.joints.size : 0,
    height: Math.round((box.max.y - box.min.y) * 100) / 100,
    license_report: evaluateVrmLicense(v.meta as unknown as Record<string, unknown>),
  };
}
