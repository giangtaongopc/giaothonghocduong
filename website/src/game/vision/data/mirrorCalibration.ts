// SINH TỰ ĐỘNG bằng npm run vision:calibrate (scripts/vision_calibrate.ts) – KHÔNG sửa tay.
// Hiệu chỉnh gương theo QCVN 33:2024/BGTVT Phụ lục A (phạm vi quan sát) + mục 2.1.3.2 (bán kính cong tối thiểu).
export interface MirrorCal {
  aim: [number, number, number];
  radius: number | null;
  coverage: number;
}
export const MIRROR_CALIBRATION: Partial<Record<string, Record<string, MirrorCal>>> = {
  container: {
    "left-main": {
      aim: [-0.0631, -0.9729, -0.2224],
      radius: 2,
      coverage: 1,
    },
    "right-main": {
      aim: [0.0538, -0.9806, -0.1883],
      radius: 3,
      coverage: 1,
    },
    "left-wide": {
      aim: [-0.3775, -0.8771, -0.297],
      radius: 0.4,
      coverage: 1,
    },
    "right-wide": {
      aim: [0.4496, -0.8527, -0.2661],
      radius: 0.4,
      coverage: 1,
    },
    "right-close": {
      aim: [0.2501, -0.5281, -0.8115],
      radius: 0.6,
      coverage: 1,
    },
    front: {
      aim: [-0.6317, 0.5953, -0.4965],
      radius: 0.2,
      coverage: 0.548,
    },
  },
  "xe-tai": {
    "left-main": {
      aim: [-0.0636, -0.9801, -0.1882],
      radius: 2,
      coverage: 1,
    },
    "right-main": {
      aim: [0.088, -0.9782, -0.1883],
      radius: 2,
      coverage: 1,
    },
    "left-wide": {
      aim: [-0.3814, -0.8861, -0.2635],
      radius: 0.4,
      coverage: 1,
    },
    "right-wide": {
      aim: [0.6046, -0.7795, -0.1639],
      radius: 0.3,
      coverage: 1,
    },
    "right-close": {
      aim: [0.3714, -0.4868, -0.7907],
      radius: 0.5,
      coverage: 0.95,
    },
    front: {
      aim: [-0.4907, 0.4959, -0.7165],
      radius: 0.2,
      coverage: 0.85,
    },
  },
  "xe-tron-be-tong": {
    "left-main": {
      aim: [-0.0291, -0.9745, -0.2224],
      radius: 2,
      coverage: 1,
    },
    "right-main": {
      aim: [0.0535, -0.9735, -0.2224],
      radius: 3,
      coverage: 1,
    },
    "left-wide": {
      aim: [-0.3775, -0.8771, -0.297],
      radius: 0.4,
      coverage: 1,
    },
    "right-wide": {
      aim: [0.4105, -0.849, -0.3327],
      radius: 0.4,
      coverage: 1,
    },
    "right-close": {
      aim: [0.2378, -0.5022, -0.8314],
      radius: 0.6,
      coverage: 1,
    },
    front: {
      aim: [-0.644, 0.6069, -0.4659],
      radius: 0.2,
      coverage: 0.429,
    },
  },
  "xe-bon-xang-dau": {
    "left-main": {
      aim: [-0.0631, -0.9729, -0.2224],
      radius: 2,
      coverage: 1,
    },
    "right-main": {
      aim: [0.0538, -0.9806, -0.1883],
      radius: 3,
      coverage: 1,
    },
    "left-wide": {
      aim: [-0.3775, -0.8771, -0.297],
      radius: 0.4,
      coverage: 1,
    },
    "right-wide": {
      aim: [0.4105, -0.849, -0.3327],
      radius: 0.4,
      coverage: 1,
    },
    "right-close": {
      aim: [0.2501, -0.5281, -0.8115],
      radius: 0.6,
      coverage: 0.967,
    },
    front: {
      aim: [-0.4212, 0.4897, -0.7634],
      radius: 0.2,
      coverage: 0.857,
    },
  },
  "xe-buyt": {
    "left-main": {
      aim: [-0.0295, -0.9877, -0.1538],
      radius: 2,
      coverage: 1,
    },
    "right-main": {
      aim: [0.088, -0.9782, -0.1883],
      radius: 3,
      coverage: 1,
    },
    "left-wide": {
      aim: [-0.3814, -0.8861, -0.2635],
      radius: 0.4,
      coverage: 1,
    },
    "right-wide": {
      aim: [0.3806, -0.8628, -0.3327],
      radius: 0.4,
      coverage: 1,
    },
    "right-close": {
      aim: [0.1695, -0.4337, -0.885],
      radius: 0.4,
      coverage: 1,
    },
    front: {
      aim: [-0.2754, 0.2595, -0.9256],
      radius: 0.2,
      coverage: 0.975,
    },
  },
  "xe-giuong-nam": {
    "left-main": {
      aim: [-0.0293, -0.9817, -0.1882],
      radius: 2,
      coverage: 1,
    },
    "right-main": {
      aim: [0.0538, -0.9806, -0.1883],
      radius: 3,
      coverage: 1,
    },
    "left-wide": {
      aim: [-0.3775, -0.8771, -0.297],
      radius: 0.4,
      coverage: 1,
    },
    "right-wide": {
      aim: [0.4105, -0.849, -0.3327],
      radius: 0.4,
      coverage: 1,
    },
    "right-close": {
      aim: [0.2279, -0.4408, -0.8682],
      radius: 0.4,
      coverage: 1,
    },
    front: {
      aim: [-0.1671, 0.2241, -0.9601],
      radius: 0.3,
      coverage: 1,
    },
  },
};
