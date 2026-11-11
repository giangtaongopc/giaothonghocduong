// SINH TỰ ĐỘNG bằng npm run vision:calibrate (scripts/vision_calibrate.ts) – KHÔNG sửa tay.
// Hiệu chỉnh gương theo QCVN 33:2024/BGTVT Phụ lục A (phạm vi quan sát) + mục 2.1.3.2 (bán kính cong tối thiểu).
export interface MirrorCal {
  aim: [number, number, number];
  radius: number | null;
  coverage: number;
}
export const MIRROR_CALIBRATION: Partial<Record<string, Record<string, MirrorCal>>> = {
  "container": {
    "left-main": {
      "aim": [
        -0.0291,
        -0.9745,
        -0.2224
      ],
      "radius": 3,
      "coverage": 1
    },
    "right-main": {
      "aim": [
        0.0535,
        -0.9735,
        -0.2224
      ],
      "radius": 3,
      "coverage": 1
    },
    "left-wide": {
      "aim": [
        -0.3775,
        -0.8771,
        -0.297
      ],
      "radius": 0.4,
      "coverage": 1
    },
    "right-wide": {
      "aim": [
        0.3994,
        -0.8261,
        -0.3977
      ],
      "radius": 0.4,
      "coverage": 1
    },
    "right-close": {
      "aim": [
        0.2501,
        -0.5281,
        -0.8115
      ],
      "radius": 0.6,
      "coverage": 1
    },
    "front": {
      "aim": [
        -0.2035,
        0.1917,
        -0.9601
      ],
      "radius": 0.3,
      "coverage": 0.5
    }
  },
  "xe-tai": {
    "left-main": {
      "aim": [
        -0.0631,
        -0.9729,
        -0.2224
      ],
      "radius": 3,
      "coverage": 1
    },
    "right-main": {
      "aim": [
        0.0538,
        -0.9806,
        -0.1883
      ],
      "radius": 3,
      "coverage": 1
    },
    "left-wide": {
      "aim": [
        -0.3775,
        -0.8771,
        -0.297
      ],
      "radius": 0.4,
      "coverage": 1
    },
    "right-wide": {
      "aim": [
        0.4052,
        -0.838,
        -0.3654
      ],
      "radius": 0.4,
      "coverage": 1
    },
    "right-close": {
      "aim": [
        0.3326,
        -0.5462,
        -0.7688
      ],
      "radius": 0.5,
      "coverage": 0.95
    },
    "front": {
      "aim": [
        -0.3542,
        0.3579,
        -0.864
      ],
      "radius": 0.2,
      "coverage": 0.825
    }
  },
  "xe-tron-be-tong": {
    "left-main": {
      "aim": [
        -0.0291,
        -0.9745,
        -0.2224
      ],
      "radius": 3,
      "coverage": 1
    },
    "right-main": {
      "aim": [
        0.0535,
        -0.9735,
        -0.2224
      ],
      "radius": 3,
      "coverage": 1
    },
    "left-wide": {
      "aim": [
        -0.3732,
        -0.867,
        -0.3301
      ],
      "radius": 0.4,
      "coverage": 1
    },
    "right-wide": {
      "aim": [
        0.3703,
        -0.8395,
        -0.3977
      ],
      "radius": 0.4,
      "coverage": 1
    },
    "right-close": {
      "aim": [
        0.2378,
        -0.5022,
        -0.8314
      ],
      "radius": 0.6,
      "coverage": 1
    },
    "front": {
      "aim": [
        -0.2035,
        0.1917,
        -0.9601
      ],
      "radius": 0.4,
      "coverage": 0.31
    }
  },
  "xe-bon-xang-dau": {
    "left-main": {
      "aim": [
        -0.0291,
        -0.9745,
        -0.2224
      ],
      "radius": 3,
      "coverage": 1
    },
    "right-main": {
      "aim": [
        0.0535,
        -0.9735,
        -0.2224
      ],
      "radius": 3,
      "coverage": 1
    },
    "left-wide": {
      "aim": [
        -0.3732,
        -0.867,
        -0.3301
      ],
      "radius": 0.4,
      "coverage": 1
    },
    "right-wide": {
      "aim": [
        0.3757,
        -0.8517,
        -0.3654
      ],
      "radius": 0.4,
      "coverage": 1
    },
    "right-close": {
      "aim": [
        0.2201,
        -0.5101,
        -0.8314
      ],
      "radius": 0.6,
      "coverage": 0.967
    },
    "front": {
      "aim": [
        -0.3443,
        0.3244,
        -0.881
      ],
      "radius": 0.2,
      "coverage": 0.857
    }
  },
  "xe-buyt": {
    "left-main": {
      "aim": [
        -0.0293,
        -0.9817,
        -0.1882
      ],
      "radius": 3,
      "coverage": 1
    },
    "right-main": {
      "aim": [
        0.0194,
        -0.9748,
        -0.2224
      ],
      "radius": 2,
      "coverage": 1
    },
    "left-wide": {
      "aim": [
        -0.4079,
        -0.8634,
        -0.297
      ],
      "radius": 0.3,
      "coverage": 1
    },
    "right-wide": {
      "aim": [
        0.4052,
        -0.838,
        -0.3654
      ],
      "radius": 0.3,
      "coverage": 1
    },
    "right-close": {
      "aim": [
        0.1695,
        -0.4337,
        -0.885
      ],
      "radius": 0.4,
      "coverage": 1
    },
    "front": {
      "aim": [
        -0.2754,
        0.2595,
        -0.9256
      ],
      "radius": 0.2,
      "coverage": 0.975
    }
  },
  "xe-giuong-nam": {
    "left-main": {
      "aim": [
        -0.0291,
        -0.9745,
        -0.2224
      ],
      "radius": 3,
      "coverage": 1
    },
    "right-main": {
      "aim": [
        0.0194,
        -0.9748,
        -0.2224
      ],
      "radius": 2,
      "coverage": 1
    },
    "left-wide": {
      "aim": [
        -0.3732,
        -0.867,
        -0.3301
      ],
      "radius": 0.3,
      "coverage": 1
    },
    "right-wide": {
      "aim": [
        0.3703,
        -0.8395,
        -0.3977
      ],
      "radius": 0.3,
      "coverage": 1
    },
    "right-close": {
      "aim": [
        0.2279,
        -0.4408,
        -0.8682
      ],
      "radius": 0.4,
      "coverage": 1
    },
    "front": {
      "aim": [
        -0.1307,
        0.2843,
        -0.9498
      ],
      "radius": 0.25,
      "coverage": 1
    }
  }
};
