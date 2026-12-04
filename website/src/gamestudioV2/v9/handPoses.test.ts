import { describe, expect, it } from "vitest";
import { HAND_POSE_IDS, HAND_POSES, HandPoseBlender, blendPoses, brakePose, throttleWristAngle, withinLimits } from "./handPoses";
import { BONE_MAP_V1_TO_V2, SKELETON_V2_BONES, allFingerBones } from "./skeletonV2";

describe("Thư viện tư thế bàn tay H01–H20", () => {
  it("đủ 20 tư thế, có tên tiếng Việt, mọi khớp trong giới hạn (không gập ngược)", () => {
    expect(HAND_POSE_IDS).toHaveLength(20);
    for (const id of HAND_POSE_IDS) {
      expect(HAND_POSES[id].name.length).toBeGreaterThan(3);
      expect(withinLimits(HAND_POSES[id].pose), id).toBe(true);
    }
  });

  it("nắm tay lái gập nhiều hơn thả lỏng, nắm chặt gập nhiều nhất", () => {
    const sum = (id: (typeof HAND_POSE_IDS)[number]) => HAND_POSES[id].pose.middle.curl.reduce((a, b) => a + b, 0);
    expect(sum("H04")).toBeGreaterThan(sum("H02"));
    expect(sum("H03")).toBeGreaterThan(sum("H04"));
  });

  it("trộn tư thế: t=0 → a, t=1 → b, giữa nằm giữa", () => {
    const a = HAND_POSES.H01.pose;
    const b = HAND_POSES.H03.pose;
    expect(blendPoses(a, b, 0)).toEqual(a);
    expect(blendPoses(a, b, 1).index.curl[1]).toBeCloseTo(b.index.curl[1]);
    const m = blendPoses(a, b, 0.5).ring.curl[0];
    expect(m).toBeGreaterThan(a.ring.curl[0]);
    expect(m).toBeLessThan(b.ring.curl[0]);
  });

  it("bóp phanh: ngón trỏ + giữa kéo cần, ngón út giữ nguyên tay nắm", () => {
    const off = brakePose(0);
    const on = brakePose(1);
    expect(on.index.curl[0]).toBeGreaterThan(off.index.curl[0] + 0.4);
    expect(on.middle.curl[0]).toBeGreaterThan(off.middle.curl[0] + 0.4);
    expect(on.pinky).toEqual(off.pinky);
    expect(throttleWristAngle(1)).toBeLessThan(0);
    expect(throttleWristAngle(2)).toBe(throttleWristAngle(1));
  });

  it("bộ chuyển tư thế mượt: không nhảy tức thời, tới đích sau thời gian chuyển", () => {
    const bl = new HandPoseBlender(HAND_POSES.H04.pose, 0.2);
    bl.set(HAND_POSES.H07.pose);
    const first = bl.update(0.02);
    expect(first.index.curl[0]).toBeLessThan(HAND_POSES.H04.pose.index.curl[0]);
    expect(first.index.curl[0]).toBeGreaterThan(HAND_POSES.H07.pose.index.curl[0]);
    for (let i = 0; i < 20; i++) bl.update(0.02);
    expect(bl.pose).toEqual(HAND_POSES.H07.pose);
  });
});

describe("Human Skeleton V2", () => {
  it("15 xương ngón điều khiển mỗi tay, bảng ghép xương cũ trỏ tới xương có thật", () => {
    expect(allFingerBones("l")).toHaveLength(15);
    expect(allFingerBones("r")).toHaveLength(15);
    for (const v of Object.values(BONE_MAP_V1_TO_V2)) expect(SKELETON_V2_BONES).toContain(v);
  });
});
