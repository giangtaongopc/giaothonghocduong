import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { beforeAll, describe, expect, it } from "vitest";
import { HAND_POSES, blendPoses } from "./handPoses";
import { applyHandPose, buildHandRig, fingerTipWorld, handWorldRotation, solveArmIK } from "./handRig";
import { FINGERS, SKELETON_V2_BONES } from "./skeletonV2";

const GLB = resolve(__dirname, "../../../public/gs2/assets/v9/CHAR-STUDENT-MALE-V9-001.glb");

let scene: THREE.Group;
let skeleton: THREE.Skeleton;
let clips: THREE.AnimationClip[];

beforeAll(async () => {
  const buf = readFileSync(GLB);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const gltf = await new GLTFLoader().parseAsync(ab, "");
  scene = gltf.scene;
  clips = gltf.animations;
  scene.updateMatrixWorld(true);
  let sk: THREE.Skeleton | null = null;
  scene.traverse((o) => {
    if ((o as THREE.SkinnedMesh).isSkinnedMesh && !sk) sk = (o as THREE.SkinnedMesh).skeleton;
  });
  skeleton = sk!;
});

function resetPose() {
  skeleton.pose();
  scene.updateMatrixWorld(true);
}

describe("CHAR-STUDENT-MALE-V9-001 trên Human Skeleton V2", () => {
  it("có đủ 67 xương (65 + 2 xương mắt), 15 xương ngón mỗi tay và các clip giao thông", () => {
    const names = skeleton.bones.map((b) => b.name);
    expect(names.length).toBe(67);
    for (const n of SKELETON_V2_BONES) expect(names).toContain(n);
    expect(new Set(SKELETON_V2_BONES).size).toBe(67);
    const clipNames = clips.map((c) => c.name);
    for (const c of ["Idle", "Walk", "BikeSit", "BikePedal", "BikeFootDown", "DriveCar", "LookBehind"]) expect(clipNames).toContain(c);
  });

  it("cao khoảng 1,68 m (nam sinh THPT)", () => {
    resetPose();
    const box = new THREE.Box3().setFromObject(scene);
    // tư thế bind là chữ T; chiều cao theo trục Y
    expect(box.max.y - box.min.y).toBeGreaterThan(1.6);
    expect(box.max.y - box.min.y).toBeLessThan(1.76);
  });
});

describe("Hand rig – trục gập tính từ tư thế bind", () => {
  for (const side of ["l", "r"] as const) {
    it(`tay ${side === "l" ? "trái" : "phải"}: gập dương đưa đầu ngón về phía lòng bàn tay, không gập ngược`, () => {
      resetPose();
      const rig = buildHandRig(skeleton, side);
      const hand = rig.hand.getWorldPosition(new THREE.Vector3());
      const handRot = rig.hand.getWorldQuaternion(new THREE.Quaternion());
      const back = rig.bindBasis.n.clone().applyQuaternion(rig.bindHandRot.clone().invert()).applyQuaternion(handRot);
      const open = Object.fromEntries(FINGERS.map((f) => [f, fingerTipWorld(skeleton, f, side).sub(hand).dot(back)]));
      const palm = rig.hand.localToWorld(rig.palmContactLocal.clone());
      const thumbOpen = fingerTipWorld(skeleton, "thumb", side).distanceTo(palm);
      applyHandPose(rig, blendPoses(HAND_POSES.H01.pose, HAND_POSES.H03.pose, 0.3), 1); // gập vừa: vùng đơn điệu
      scene.updateMatrixWorld(true);
      // ngón cái: tư thế nghỉ đã ở dưới lòng bàn tay → khi nắm phải vòng VÀO tâm lòng bàn tay
      expect(fingerTipWorld(skeleton, "thumb", side).distanceTo(palm)).toBeLessThan(thumbOpen - 0.01);
      for (const f of ["index", "middle", "ring", "pinky"] as const) {
        const closed = fingerTipWorld(skeleton, f, side).sub(hand).dot(back);
        // đầu ngón đi về phía lòng bàn tay (ngược hướng mu)
        expect(closed, f).toBeLessThan(open[f] - 0.01);
      }
    });
  }

  it("nắm chặt (H03): đầu bốn ngón về gần lòng bàn tay (< 6 cm)", () => {
    resetPose();
    const rig = buildHandRig(skeleton, "l");
    applyHandPose(rig, HAND_POSES.H03.pose, 1);
    scene.updateMatrixWorld(true);
    const s = rig.hand.getWorldScale(new THREE.Vector3()).x;
    const palmWorld = rig.hand.localToWorld(rig.palmContactLocal.clone());
    for (const f of ["index", "middle", "ring", "pinky"] as const) {
      expect(fingerTipWorld(skeleton, f, "l").distanceTo(palmWorld) / s, f).toBeLessThan(0.065);
    }
  });

  it("trộn trọng số 0 giữ nguyên tư thế clip", () => {
    resetPose();
    const rig = buildHandRig(skeleton, "r");
    const before = rig.fingers.index[1].bone.quaternion.clone();
    applyHandPose(rig, HAND_POSES.H03.pose, 0);
    expect(rig.fingers.index[1].bone.quaternion.angleTo(before)).toBeLessThan(1e-6);
  });
});

describe("Hand IK", () => {
  it("đưa điểm tiếp xúc lòng bàn tay tới điểm nắm, bàn tay đúng hướng", () => {
    resetPose();
    const rig = buildHandRig(skeleton, "l");
    const shoulder = rig.upper.getWorldPosition(new THREE.Vector3());
    const target = shoulder.clone().add(new THREE.Vector3(0.1, -0.2, 0.24)); // trong tầm với (tay ~0,5 m)
    const d = new THREE.Vector3(0, -0.3, 1).normalize();
    const n = new THREE.Vector3(0, 1, 0.2).normalize();
    const rot = handWorldRotation(rig, d, n);
    for (let i = 0; i < 3; i++) solveArmIK(rig, target, rot, new THREE.Vector3(1, -0.5, -0.3));
    scene.updateMatrixWorld(true);
    const contact = rig.hand.localToWorld(rig.palmContactLocal.clone());
    expect(contact.distanceTo(target)).toBeLessThan(0.01);
    expect(rig.hand.getWorldQuaternion(new THREE.Quaternion()).angleTo(rot)).toBeLessThan(1e-3);
    // khuỷu không gập ngược: khuỷu nằm phía pole so với đường vai – cổ tay
    const elbow = rig.lower.getWorldPosition(new THREE.Vector3());
    const wrist = rig.hand.getWorldPosition(new THREE.Vector3());
    const axis = wrist.clone().sub(shoulder).normalize();
    const off = elbow.clone().sub(shoulder);
    off.addScaledVector(axis, -off.dot(axis));
    expect(off.dot(new THREE.Vector3(1, -0.5, -0.3))).toBeGreaterThan(0);
  });
});
