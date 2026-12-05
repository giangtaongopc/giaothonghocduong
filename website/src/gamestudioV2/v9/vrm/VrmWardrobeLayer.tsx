import { useEffect, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { VRMSpringBoneJoint, VRMUtils, type VRM } from "@pixiv/three-vrm";
import { applyCustomization } from "./vrmCustomize";
import { wardrobeParts, wardrobePath, wardrobeProfile, type WardrobeChoice, type WardrobePart } from "./vrmWardrobe";

type Profile = NonNullable<ReturnType<typeof wardrobeProfile>>;
type Anchor = { bone: THREE.Object3D; inverseRest: THREE.Matrix4; position: THREE.Vector3 };
type BodyMesh = { mesh: THREE.Mesh; matrix: THREE.Matrix4 };
type BindPose = {
  head: Anchor; neck: Anchor; legs: Anchor[]; hair: THREE.Material[];
  bottoms: THREE.Material[]; ties: THREE.Material[]; body: BodyMesh[];
};
const poses = new WeakMap<VRM, BindPose>();

export function captureWardrobeBindPose(vrm: VRM) {
  const head = vrm.humanoid.getRawBoneNode("head");
  const neck = vrm.humanoid.getRawBoneNode("neck");
  if (!head || !neck) return;
  vrm.scene.updateMatrixWorld(true);
  const inverseScene = vrm.scene.matrixWorld.clone().invert();
  const anchor = (bone: THREE.Object3D) => {
    const rest = inverseScene.clone().multiply(bone.matrixWorld);
    return { bone, position: new THREE.Vector3().setFromMatrixPosition(rest), inverseRest: rest.invert() };
  };
  const legNodes = (["hips", "leftUpperLeg", "leftLowerLeg", "leftFoot", "rightUpperLeg", "rightLowerLeg", "rightFoot"] as const)
    .map((name) => vrm.humanoid.getRawBoneNode(name));
  const hair = new Set<THREE.Material>();
  const bottoms = new Set<THREE.Material>();
  const ties = new Set<THREE.Material>();
  const body: BodyMesh[] = [];
  vrm.scene.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (mesh.isMesh) {
      for (const mat of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        if (/hair/i.test(mat.name)) hair.add(mat);
        if (/bottoms/i.test(mat.name)) bottoms.add(mat);
        if (/Accessory_Tie/i.test(mat.name)) ties.add(mat);
        if (/Body_00_SKIN/i.test(mat.name) && !body.some((entry) => entry.mesh === mesh)) {
          body.push({ mesh, matrix: inverseScene.clone().multiply(mesh.matrixWorld) });
        }
      }
    }
  });
  const legs = legNodes.every((bone) => bone !== null) ? legNodes.map((bone) => anchor(bone!)) : [];
  poses.set(vrm, { head: anchor(head), neck: anchor(neck), legs, hair: [...hair], bottoms: [...bottoms], ties: [...ties], body });
}

function maskCoveredSkin(pose: BindPose) {
  const hips = pose.legs[0].position;
  const lowerEdge = Math.min(pose.legs[3].position.y, pose.legs[6].position.y) + .20;
  const upperEdge = hips.y + .042;
  const point = new THREE.Vector3();
  const restore: (() => void)[] = [];
  for (const { mesh, matrix } of pose.body) {
    const geometry = mesh.geometry;
    const source = geometry.getIndex();
    if (!source) continue;
    const position = geometry.getAttribute("position");
    const original = source.array.slice();
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const groups = geometry.groups.length ? geometry.groups : [{ start: 0, count: source.count, materialIndex: 0 }];
    for (const { start, count, materialIndex } of groups) {
      if (!/Body_00_SKIN/i.test(materials[materialIndex ?? 0]?.name ?? "")) continue;
      const covered = (index: number) => {
        point.fromBufferAttribute(position, index).applyMatrix4(matrix);
        return point.y > lowerEdge && point.y < upperEdge && Math.abs(point.x - hips.x) < .30;
      };
      for (let i = start; i < start + count; i += 3) {
        const a = source.getX(i);
        if (covered(a) && covered(source.getX(i + 1)) && covered(source.getX(i + 2))) {
          source.setX(i + 1, a);
          source.setX(i + 2, a);
        }
      }
    }
    source.needsUpdate = true;
    restore.push(() => {
      source.array.set(original);
      source.needsUpdate = true;
    });
  }
  return () => restore.forEach((reset) => reset());
}

function fitTrousers(vrm: VRM, pose: BindPose, profile: Profile, piece: THREE.Group) {
  const mesh = piece.children.find((node): node is THREE.Mesh => (node as THREE.Mesh).isMesh);
  if (!mesh || pose.legs.length !== 7) throw new Error("Thiếu lưới quần hoặc xương chân");
  const geo = mesh.geometry;
  const p = geo.getAttribute("position");
  geo.computeBoundingBox();
  const box = geo.boundingBox!;
  const ids = new Uint16Array(p.count * 4);
  const weights = new Float32Array(p.count * 4);
  const hips = pose.legs[0].position;
  const front = profile.version === "0" ? -1 : 1;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const t = (p.getY(i) - box.min.y) / (box.max.y - box.min.y);
    const thigh = x * front >= 0 ? 1 : 4;
    const [upper, knee, foot] = pose.legs.slice(thigh, thigh + 3).map((a) => a.position);
    const center = new THREE.Vector3();
    const kneeT = .43;
    const thighT = .84;
    if (t <= kneeT) {
      center.copy(foot);
      center.y += .018;
      center.lerp(knee, t / kneeT);
    } else if (t <= thighT) center.copy(knee).lerp(upper, (t - kneeT) / (thighT - kneeT));
    else center.copy(upper).lerp(new THREE.Vector3(hips.x, hips.y + .07, hips.z), (t - thighT) / (1 - thighT));
    const absX = Math.abs(x);
    const sourceCenter = THREE.MathUtils.lerp(.201, .104, THREE.MathUtils.smoothstep(t, .18, .56));
    const legX = center.x + Math.sign(x) * front * (absX - sourceCenter) * .90;
    const waistX = hips.x + x * front * 1.10;
    const joined = THREE.MathUtils.smoothstep(t, .58, .82);
    const sourceZ = THREE.MathUtils.lerp(.014, .029, t);
    const depth = (p.getZ(i) - sourceZ) * THREE.MathUtils.lerp(1.20, 1.64, joined);
    p.setXYZ(i, THREE.MathUtils.lerp(legX, waistX, joined), center.y, center.z + depth * front);
    const hipWeight = THREE.MathUtils.smoothstep(t, .70, .96);
    const upperWeight = THREE.MathUtils.smoothstep(t, kneeT - .09, kneeT + .10);
    ids.set([0, thigh, thigh + 1, 0], 4 * i);
    weights.set([hipWeight, (1 - hipWeight) * upperWeight, (1 - hipWeight) * (1 - upperWeight), 0], 4 * i);
  }
  p.needsUpdate = true;
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(ids, 4));
  geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(weights, 4));
  geo.computeVertexNormals();
  const material = mesh.material as THREE.MeshStandardMaterial;
  material.color.set("#637598");
  const skinned = new THREE.SkinnedMesh(geo, material);
  skinned.frustumCulled = false;
  skinned.castShadow = true;
  const skeleton = new THREE.Skeleton(pose.legs.map((a) => a.bone as THREE.Bone), pose.legs.map((a) => a.inverseRest.clone()));
  piece.remove(mesh);
  piece.add(skinned);
  vrm.scene.add(piece);
  skinned.bind(skeleton, new THREE.Matrix4());
  const restoreSkin = maskCoveredSkin(pose);
  return () => {
    restoreSkin();
    piece.removeFromParent();
    skeleton.dispose();
  };
}

function springPonytail(vrm: VRM, root: THREE.Object3D) {
  const manager = vrm.springBoneManager;
  const mesh = root.children.find((node): node is THREE.Mesh => (node as THREE.Mesh).isMesh);
  if (!manager || !mesh) return;
  const position = mesh.geometry.getAttribute("position");
  const indices = new Uint16Array(position.count * 4);
  const weights = new Float32Array(position.count * 4);
  for (let i = 0; i < position.count; i++) {
    // Cố định phần ôm sọ. Chuyển trọng số dần từ nút buộc về đuôi phía sau gáy.
    const amount = THREE.MathUtils.smoothstep(-position.getY(i), .15, .28) *
      THREE.MathUtils.smoothstep(-position.getZ(i), .025, .095);
    indices[4 * i + 1] = 1;
    weights[4 * i] = 1 - amount;
    weights[4 * i + 1] = amount;
  }
  mesh.geometry.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(indices, 4));
  mesh.geometry.setAttribute("skinWeight", new THREE.Float32BufferAttribute(weights, 4));
  const cap = new THREE.Bone();
  const tie = new THREE.Bone();
  tie.position.set(0, -.115, -.073);
  const tip = new THREE.Object3D();
  tip.position.set(0, -.17, -.035);
  tie.add(tip);
  cap.add(tie);
  const skinned = new THREE.SkinnedMesh(mesh.geometry, mesh.material);
  skinned.position.copy(mesh.position);
  skinned.quaternion.copy(mesh.quaternion);
  skinned.scale.copy(mesh.scale);
  skinned.layers.mask = mesh.layers.mask;
  skinned.castShadow = mesh.castShadow;
  skinned.frustumCulled = false;
  skinned.add(cap);
  root.remove(mesh);
  root.add(skinned);
  root.updateWorldMatrix(true, true);
  const skeleton = new THREE.Skeleton([cap, tie]);
  skinned.bind(skeleton);
  const colliders = manager.colliderGroups;
  const spring = new VRMSpringBoneJoint(tie, tip, { stiffness: 1.5, dragForce: .55, gravityPower: .035, hitRadius: .015 }, colliders);
  spring.setInitState();
  manager.addJoint(spring);
  return () => {
    manager.deleteJoint(spring);
    skeleton.dispose();
  };
}

function dress(vrm: VRM, pose: BindPose, profile: Profile, pieces: Map<WardrobePart, THREE.Group>) {
  const coverHair = [...pieces.keys()].some((id) => id !== "scarf" && id !== "trousers");
  const removed = [...new Set([
    ...(coverHair ? pose.hair : []), ...(pieces.has("trousers") ? pose.bottoms : []), ...(pieces.has("scarf") ? pose.ties : []),
  ])]
    .map((material) => [material, material.visible] as const);
  const frames: THREE.Group[] = [];
  const springs: (() => void)[] = [];
  for (const [id, piece] of pieces) {
    if (id === "trousers") {
      springs.push(fitTrousers(vrm, pose, profile, piece));
      continue;
    }
    const scarf = id === "scarf";
    const anchor = scarf ? pose.neck : pose.head;
    const position = new THREE.Vector3(...(scarf ? profile.neck : profile.crown));
    const scale = new THREE.Vector3(...(scarf ? profile.scarfScale : profile.headScale));
    if (id === "helmet") scale.multiplyScalar(1.08);
    else if (!scarf) {
      scale.multiply(new THREE.Vector3(1.07, 1.03, 1.21));
      position.y += .009;
      position.z += profile.version === "0" ? -.012 : .012;
    }
    const orientation = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), profile.version === "0" ? Math.PI : 0);
    const frame = new THREE.Group();
    frame.matrixAutoUpdate = false;
    frame.matrix.copy(anchor.inverseRest).multiply(new THREE.Matrix4().compose(position, orientation, scale));
    frame.add(piece);
    anchor.bone.add(frame);
    frames.push(frame);
    piece.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        if (!scarf && vrm.firstPerson) mesh.layers.set(vrm.firstPerson.thirdPersonOnlyLayer);
        for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
          if (material instanceof THREE.MeshStandardMaterial && material.transparent) {
            material.transparent = false;
            material.alphaTest = .45;
            material.depthWrite = true;
            material.needsUpdate = true;
          }
        }
      }
    });
    if (id === "ponytail") {
      const stop = springPonytail(vrm, piece);
      if (stop) springs.push(stop);
    }
  }
  for (const [mat] of removed) mat.visible = false;
  return () => {
    springs.forEach((stop) => stop());
    frames.forEach((frame) => frame.removeFromParent());
    for (const piece of pieces.values()) VRMUtils.deepDispose(piece);
    for (const [mat, visible] of removed) mat.visible = visible;
  };
}

export function VrmWardrobeLayer({ vrm, profile, choice, hairColor, onStatus }: {
  vrm: VRM;
  profile: Profile;
  choice: WardrobeChoice;
  hairColor?: string;
  onStatus?: (s: "loading" | "ready" | "error") => void;
}) {
  const current = useRef<{ clear: () => void; hair?: THREE.Group } | undefined>(undefined);
  const callbacks = useRef({ onStatus, hairColor });
  callbacks.current = { onStatus, hairColor };
  const { hair, scarf, helmet, trousers } = choice;

  useLayoutEffect(() => () => {
    current.current?.clear();
    current.current = undefined;
  }, [vrm]);

  useEffect(() => {
    const pose = poses.get(vrm);
    if (!pose || vrm.meta.metaVersion !== profile.version) {
      callbacks.current.onStatus?.("error");
      return;
    }
    const ids = wardrobeParts({ hair, scarf, helmet, trousers, uniform: false });
    if (!ids.length) {
      current.current?.clear();
      current.current = undefined;
      callbacks.current.onStatus?.("ready");
      return;
    }
    let alive = true;
    callbacks.current.onStatus?.("loading");
    const loader = new GLTFLoader();
    loader.register((parser) => {
      (parser as unknown as { textureLoader: THREE.Loader }).textureLoader = new THREE.TextureLoader(parser.options.manager);
      return { name: "gs2_wardrobe_img_loader" };
    });
    void Promise.allSettled(ids.map((id) => loader.loadAsync(wardrobePath(id)))).then((results) => {
      const pieces = new Map<WardrobePart, THREE.Group>();
      results.forEach((result, i) => {
        if (result.status === "fulfilled") pieces.set(ids[i], result.value.scene);
      });
      const trousersPiece = pieces.get("trousers");
      const invalidTrousers = trousersPiece && (pose.legs.length !== 7 ||
        !trousersPiece.children.some((node) => (node as THREE.Mesh).isMesh));
      if (!alive || pieces.size !== ids.length || invalidTrousers) {
        for (const piece of pieces.values()) VRMUtils.deepDispose(piece);
        if (alive) callbacks.current.onStatus?.("error");
        return;
      }
      current.current?.clear();
      const replacement = hair === "original" ? undefined : pieces.get(hair);
      if (replacement) applyCustomization(replacement, { hair: callbacks.current.hairColor });
      current.current = { clear: dress(vrm, pose, profile, pieces), hair: replacement };
      callbacks.current.onStatus?.("ready");
    });
    return () => { alive = false; };
  }, [vrm, profile, hair, scarf, helmet, trousers]);

  useEffect(() => {
    if (current.current?.hair) applyCustomization(current.current.hair, { hair: hairColor });
  }, [hairColor]);
  return null;
}
