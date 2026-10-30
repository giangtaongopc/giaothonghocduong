// Phần dùng chung của các mẫu tình huống điểm mù ở ngã tư: lớp địa hình / hướng / môi trường, ràng buộc kết hợp,
// kho tác nhân phụ gây nhiễu. Thời điểm, tốc độ, khoảng cách là THÔNG SỐ TRÒ CHƠI, không phải trích dẫn quy định.

import type { DistractorSpec, HardConstraint, LayerSpec, SoftConstraint } from "../scenario.ts";

export const DIA_HINH: LayerSpec = {
  name: "dia-hinh",
  label: "Địa hình",
  kind: "one",
  values: [
    { id: "nga-tu-den", label: "Ngã tư có đèn tín hiệu", weight: 1, f: { "dia-hinh": 0.3 } },
    { id: "nga-tu-khu-dan-cu", label: "Ngã tư khu dân cư", weight: 1, f: { "dia-hinh": 0.5 } },
    { id: "nga-tu-cong-truong", label: "Ngã tư gần cổng trường", weight: 1, f: { "dia-hinh": 0.8 } },
  ],
};

/** Hướng người chơi đi vào ngã tư – xoay cả cảnh, không tính là biến thể khác. */
export const HUONG: LayerSpec = {
  name: "huong",
  label: "Hướng đi vào ngã tư",
  kind: "one",
  noHash: true,
  values: [
    { id: "B", label: "Lên phía Bắc", weight: 1 },
    { id: "D", label: "Sang phía Đông", weight: 1 },
    { id: "N", label: "Xuống phía Nam", weight: 1 },
    { id: "T", label: "Sang phía Tây", weight: 1 },
  ],
};

/** Làn con của xe máy trong làn sát lề: sát thân xe tải hay sát mép đường. */
export const KHE_XE_MAY: LayerSpec = {
  name: "khe-xe-may",
  label: "Vị trí xe máy trong làn",
  kind: "one",
  values: [
    { id: "sat-xe-tai", label: "Làn con sát xe tải", weight: 1, f: { "sat-than-xe": 1 } },
    { id: "sat-le", label: "Làn con sát lề", weight: 1 },
  ],
};
export const U_XE_MAY = { layer: "khe-xe-may", map: { "sat-xe-tai": -0.85, "sat-le": 0.85 } } as const;

export const THOI_TIET: LayerSpec = {
  name: "thoi-tiet",
  label: "Thời tiết",
  kind: "one",
  values: [
    { id: "kho-rao", label: "Khô ráo", weight: 3 },
    { id: "mua", label: "Mưa", weight: 1, f: { "tam-nhin": 0.3 } },
  ],
};

export const ANH_SANG: LayerSpec = {
  name: "anh-sang",
  label: "Ánh sáng",
  kind: "one",
  values: [
    { id: "ban-ngay", label: "Ban ngày", weight: 3 },
    { id: "nguoc-nang", label: "Ngược nắng sáng sớm", weight: 1, f: { "tam-nhin": 0.4 } },
    { id: "chieu-toi", label: "Chiều tối", weight: 1, f: { "tam-nhin": 0.3 } },
    { id: "dem", label: "Ban đêm có đèn đường", weight: 1, f: { "tam-nhin": 0.5 } },
  ],
};

/**
 * Tác nhân phụ gây nhiễu: không cắt ngang tình huống chính (đi thẳng ở làn khác, đứng chờ đèn, đứng trên vỉa hè).
 * xeLon: mã tác nhân xe lớn của mẫu – ô tô làn trong đặt quanh xe này.
 */
export const tacNhanPhu = (xeLon: string): readonly DistractorSpec[] => [
  {
    id: "o-to-lan-trong",
    label: "Ô tô làn trong",
    type: "car",
    speed: [22, 30],
    turn: "straight",
    behavior: { kind: "drive", perceive: "all", react: { delay: 0.8, decel: 5 } },
    slots: [{ lane: { approach: "same", index: 1 }, near: xeLon, offset: [-14, 8] }],
  },
  {
    id: "xe-buyt-nguoc-chieu",
    label: "Xe buýt chiều ngược lại",
    type: "bus",
    speed: [22, 32],
    turn: "straight",
    behavior: { kind: "drive", perceive: "all", react: { delay: 0.8, decel: 4 } },
    slots: [{ lane: { approach: "oncoming", index: 2 }, toLine: [45, 90] }],
  },
  {
    id: "o-to-cho-den",
    label: "Ô tô đường ngang dừng chờ",
    type: "car",
    speed: [0, 0],
    turn: "straight",
    behavior: { kind: "stopped" },
    slots: [
      { lane: { approach: "from-left", index: 2 }, toLine: [0.5, 2] },
      { lane: { approach: "from-right", index: 2 }, toLine: [0.5, 2] },
    ],
  },
  {
    id: "xe-may-cho-den",
    label: "Xe máy đường ngang dừng chờ",
    type: "motorbike",
    speed: [0, 0],
    turn: "straight",
    behavior: { kind: "stopped" },
    slots: [
      { lane: { approach: "from-left", index: 3 }, toLine: [0.5, 3], u: -0.85 },
      { lane: { approach: "from-right", index: 3 }, toLine: [0.5, 3], u: 0.85 },
    ],
  },
  {
    id: "hoc-sinh-cho-qua",
    label: "Học sinh đứng chờ qua đường",
    type: "pedestrian",
    speed: [0, 0],
    turn: "straight",
    behavior: { kind: "static" },
    slots: [{ spot: "goc-trai-gan" }, { spot: "goc-phai-xa" }, { spot: "goc-trai-xa" }],
  },
];

export const TAC_NHAN: LayerSpec = {
  name: "tac-nhan",
  label: "Tác nhân phụ",
  kind: "subset",
  count: [0, 2],
  values: [
    { id: "o-to-lan-trong", label: "Ô tô làn trong", weight: 2 },
    { id: "xe-buyt-nguoc-chieu", label: "Xe buýt chiều ngược lại", weight: 1 },
    { id: "o-to-cho-den", label: "Ô tô đường ngang dừng chờ", weight: 1 },
    { id: "xe-may-cho-den", label: "Xe máy đường ngang dừng chờ", weight: 1 },
    { id: "hoc-sinh-cho-qua", label: "Học sinh đứng chờ qua đường", weight: 1 },
  ],
};

export const RANG_BUOC: readonly HardConstraint[] = [
  {
    kind: "forbid",
    a: { layer: "thoi-tiet", in: ["mua"] },
    b: { layer: "anh-sang", in: ["nguoc-nang"] },
    note: "Mưa không đi cùng ngược nắng",
  },
  {
    kind: "imply",
    if: { layer: "dia-hinh", in: ["nga-tu-cong-truong"] },
    then: { layer: "tac-nhan", in: ["hoc-sinh-cho-qua"] },
    note: "Gần cổng trường thì có học sinh đi bộ",
  },
  {
    kind: "forbid",
    a: { layer: "dia-hinh", in: ["nga-tu-cong-truong"] },
    b: { layer: "anh-sang", in: ["dem"] },
    note: "Cổng trường: cảnh giờ đi học, không phải ban đêm",
  },
  {
    kind: "forbid",
    a: { layer: "dia-hinh", in: ["nga-tu-khu-dan-cu"] },
    b: { layer: "tac-nhan", in: ["o-to-cho-den", "xe-may-cho-den"] },
    note: "Ngã tư khu dân cư không có đèn – không có xe đứng chờ đèn",
  },
];

/** Đèn xe của các xe trong cảnh – lớp cuối của môi trường (ràng buộc mềm theo ánh sáng). */
export const DEN_XE: LayerSpec = {
  name: "den-xe",
  label: "Đèn xe",
  kind: "one",
  values: [
    { id: "tat", label: "Không bật đèn", weight: 3 },
    { id: "bat", label: "Bật đèn", weight: 1 },
  ],
};

export const MEM: readonly SoftConstraint[] = [
  {
    when: { layer: "dia-hinh", in: ["nga-tu-den"] },
    layer: "tac-nhan",
    value: "o-to-cho-den",
    factor: 2,
    note: "Ngã tư có đèn: hay có xe đứng chờ đèn đỏ ở đường ngang",
  },
  {
    when: { layer: "anh-sang", in: ["dem", "chieu-toi"] },
    layer: "den-xe",
    value: "bat",
    factor: 8,
    note: "Chiều tối, ban đêm: xe bật đèn",
  },
];
