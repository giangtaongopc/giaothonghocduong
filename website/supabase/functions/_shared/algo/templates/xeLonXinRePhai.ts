// MẪU 1 – Xe tải phía trước xin rẽ phải, bạn (xe máy) đang chạy sát bên phải xe tải.
// Căn cứ: Luật 36/2024/QH15 Điều 12 khoản 3 điểm h (CC-L36-D12-K3-H, nguyên văn trong Kho căn cứ pháp lý): có tín hiệu
// xin đường của xe đi cùng chiều phía trước → phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.
// "Tài xế không thấy bạn", "thân xe quét vào bạn" là KẾT QUẢ MÔ PHỎNG của từng biến thể (isVisibleToDriver + va chạm),
// không phải trích dẫn văn bản.

import type { ScenTemplate } from "../scenario.ts";
import { ANH_SANG, DEN_XE, DIA_HINH, HUONG, KHE_XE_MAY, MEM, RANG_BUOC, TAC_NHAN, THOI_TIET, tacNhanPhu, U_XE_MAY } from "./common.ts";

export const XE_LON_XIN_RE_PHAI: ScenTemplate = {
  id: "xe-lon-xin-re-phai",
  version: 1,
  title: "Xe tải phía trước xin rẽ phải",
  lesson: "Xe lớn phía trước bật xi nhan rẽ phải: giảm tốc độ, lùi lại sau đuôi xe, chờ xe rẽ xong – không chạy song song, không vượt lên bên phải.",
  role: "motorbike",
  heavy: "xe-tai",
  tags: ["diem-mu", "xe-lon", "re-phai", "nga-tu"],
  basisType: "law",
  provisions: ["CC-L36-D12-K3-H"],
  question: "Xe tải ở làn bên trái, phía trước bạn một chút, đã bật xi nhan rẽ phải. Bạn xử lý thế nào?",
  options: [
    {
      id: "giam-toc-sau-duoi",
      text: "Giảm tốc độ, lùi lại phía sau đuôi xe tải, chờ xe tải rẽ xong rồi mới đi tiếp.",
      correct: true,
      explain:
        "Đúng. Xe đi cùng chiều phía trước đã có tín hiệu xin đường: phải quan sát, giảm tốc độ hoặc dừng lại. Lùi về sau đuôi xe, bạn ra khỏi vùng tài xế không thấy và không bị thân xe quét khi xe rẽ.",
      policy: { kind: "yield-behind", target: "xe_lon", gap: 2.5, decel: 3.5 },
    },
    {
      id: "vuot-len-phai",
      text: "Giữ nguyên tốc độ, vượt lên bên phải xe tải để đi thẳng qua ngã tư.",
      misconception: "HS_VUOT_PHAI_XE_LON_DANG_RE",
      explain: "Nguy hiểm. Xe tải giảm tốc để rẽ nên bạn trôi lên ngang đầu xe – chỗ tài xế không thấy – đúng lúc xe tải bắt đầu rẽ cắt ngang làn của bạn.",
      // giữ tốc độ đang có: xe tải chậm dần để vào cua → bạn tự vượt lên bên phải
      policy: { kind: "speed-up", dv: 0, accel: 0 },
    },
    {
      id: "song-song",
      text: "Chạy song song ngang xe tải để tài xế nhìn thấy mình.",
      misconception: "HS_SONG_SONG_VUNG_MU",
      explain:
        "Nguy hiểm. Ngang hông xe tải là vùng tài xế không thấy (cùng lắm chỉ hiện nhỏ trong gương cầu lồi); xe rẽ phải thì thân xe quét sang làn của bạn.",
      policy: { kind: "pace", target: "xe_lon" },
    },
  ],
  actors: [
    {
      id: "xe_lon",
      role: "xe_lon_re_phai",
      type: "heavy",
      lane: { approach: "same", index: 2 },
      front: { toLine: "d_vach" },
      speed: "v_xe_lon",
      turn: "right",
      signalAt: "t_xi_nhan",
      // Tài xế chỉ phản ứng với xe nhìn thấy được – xe máy trong vùng mù coi như không có
      behavior: { kind: "drive", perceive: "seen", react: { delay: 0.8, decel: 4 } },
      label: "Xe tải",
    },
    {
      id: "nguoi_choi",
      role: "xe_may_nguoi_choi",
      type: "motorbike",
      player: true,
      lane: { approach: "same", index: 3 },
      front: { from: "xe_lon", offset: "lech_xe_may" },
      u: U_XE_MAY,
      speed: "v_xe_lon",
      turn: "straight",
      behavior: { kind: "pace", target: "xe_lon", react: { delay: 1.0, decel: 5 } },
      label: "Bạn",
    },
  ],
  distractors: tacNhanPhu("xe_lon"),
  // Làn con sát xe tải: xe máy ngang hông xe hiện rõ trong gương phải lớn (không còn là vùng mù) → mẫu này chỉ dùng làn con
  // sát lề (miền phụ thuộc, kết quả mô phỏng tầm nhìn)
  layers: [
    DIA_HINH,
    HUONG,
    { ...KHE_XE_MAY, values: KHE_XE_MAY.values.map((v) => (v.id === "sat-le" ? v : { ...v, weight: 0 })) },
    TAC_NHAN,
    THOI_TIET,
    ANH_SANG,
    DEN_XE,
  ],
  params: [
    {
      name: "v_xe_lon",
      label: "Tốc độ xe tải lúc đầu",
      unit: "km/h",
      dist: "truncnorm",
      mean: 24,
      sd: 2.5,
      min: 19,
      max: 28,
      step: 0.5,
      bin: 4,
      overrides: [{ when: { layer: "thoi-tiet", in: ["mua"] }, max: 26, mean: 22 }],
    },
    { name: "d_vach", label: "Xe tải cách vạch dừng lúc đầu", unit: "m", dist: "uniform", min: 18, max: 40, step: 0.5, bin: 6 },
    {
      name: "lech_xe_may",
      label: "Đầu xe máy so với đầu xe tải",
      unit: "m",
      dist: "uniform",
      // dọc hông xe tải – tài xế chỉ thấy qua gương cầu lồi (bản đồ tầm nhìn của engine)
      min: -5.8,
      max: -3.4,
      step: 0.1,
      bin: 1.5,
    },
    { name: "t_xi_nhan", label: "Lúc xe tải bật xi nhan", unit: "s", dist: "uniform", min: 0.2, max: 1.2, step: 0.1, bin: 0 },
    { name: "t_q", label: "Lúc dừng hình để hỏi", unit: "s", dist: "uniform", min: 2.4, max: 3.6, step: 0.1, bin: 0.5 },
  ],
  constraints: {
    hard: RANG_BUOC,
    soft: MEM,
    params: [
      {
        note: "Xi nhan bật trước lúc hỏi ít nhất 1,5 s",
        terms: [
          { coef: 1, vars: ["t_q"] },
          { coef: -1, vars: ["t_xi_nhan"] },
        ],
        op: ">=",
        rhs: 1.5,
      },
      {
        note: "Lúc hỏi xe tải còn cách vạch dừng ít nhất 3 m (chưa rẽ)",
        terms: [
          { coef: 1, vars: ["d_vach"] },
          { coef: -1 / 3.6, vars: ["v_xe_lon", "t_q"] },
        ],
        op: ">=",
        rhs: 3,
      },
      {
        note: "Lúc hỏi xe tải đã tới gần ngã tư (cách vạch không quá 14 m)",
        terms: [
          { coef: 1, vars: ["d_vach"] },
          { coef: -1 / 3.6, vars: ["v_xe_lon", "t_q"] },
        ],
        op: "<=",
        rhs: 14,
      },
    ],
  },
  sim: { tq: "t_q", horizon: 9, player: "nguoi_choi", hazard: "xe_lon" },
  invariants: [
    { kind: "no-collision-before-tq" },
    { kind: "signal-lead", who: "xe_lon", min: 1.5 },
    { kind: "before-line-at-tq", who: "xe_lon", min: 3 },
    { kind: "near-at-tq", a: "nguoi_choi", b: "xe_lon", max: 3 },
    { kind: "hidden-at-tq", who: "nguoi_choi", driver: "xe_lon", allowConvex: true },
    { kind: "not-occluded", target: "xe_lon" },
  ],
  verdict: { safeGap: 0.8, dangerGap: 0.3, safeTtc: 1.5, dangerTtc: 0.8 },
  difficulty: { bias: -0.6, beta: { "cua-so": -0.3, "tac-nhan-phu": 0.25, "tam-nhin": 0.6, "dia-hinh": 0.5, "sat-than-xe": 0.2 } },
  dirLayer: "huong",
};
