// MẪU – Xe tải từ phía sau bên trái đang vượt lên ngang bạn (xe máy) và bật xi nhan rẽ phải.
// Căn cứ: Luật 36/2024/QH15 Điều 12 khoản 3 điểm h (CC-L36-D12-K3-H, nguyên văn trong Kho căn cứ pháp lý): khi cho xe đi
// phía sau vượt; khi có tín hiệu xin đường của xe đi cùng chiều phía trước → phải quan sát, giảm tốc độ hoặc dừng lại để
// bảo đảm an toàn. Vị trí của bạn trong vùng tài xế không thấy, va chạm khi xe tải rẽ là KẾT QUẢ MÔ PHỎNG của từng biến
// thể, không phải trích dẫn văn bản.

import type { ScenTemplate } from "../scenario.ts";
import { ANH_SANG, DEN_XE, DIA_HINH, HUONG, KHE_XE_MAY, MEM, RANG_BUOC, TAC_NHAN, tacNhanPhu, THOI_TIET, U_XE_MAY } from "./common.ts";

export const XE_LON_VUOT_LEN_RE_PHAI: ScenTemplate = {
  id: "xe-lon-vuot-len-re-phai",
  version: 1,
  title: "Xe tải vượt lên rồi xin rẽ phải",
  lesson: "Xe lớn từ phía sau vượt lên và xin rẽ phải: giảm tốc độ, để xe lớn đi trước và rẽ xong – đừng giữ tốc độ, đừng chạy song song.",
  role: "motorbike",
  heavy: "xe-tai",
  tags: ["diem-mu", "xe-lon", "re-phai", "nga-tu", "vuot-xe"],
  basisType: "law",
  provisions: ["CC-L36-D12-K3-H"],
  question: "Bạn đang đi thẳng ở làn sát lề. Một xe tải từ phía sau bên trái chạy nhanh hơn, đã lên ngang bạn và bật xi nhan rẽ phải. Bạn xử lý thế nào?",
  options: [
    {
      id: "giam-toc-nhuong",
      text: "Giảm tốc độ, để xe tải vượt lên và rẽ xong rồi mới đi tiếp.",
      correct: true,
      explain:
        "Đúng. Khi cho xe phía sau vượt và khi xe đi cùng chiều phía trước có tín hiệu xin đường, phải quan sát, giảm tốc độ hoặc dừng lại. Chậm lại, bạn ra khỏi hông xe tải – vùng tài xế không thấy – trước lúc xe rẽ.",
      policy: { kind: "yield-behind", target: "xe_lon", gap: 2.5, decel: 3.5 },
    },
    {
      id: "giu-toc",
      text: "Giữ nguyên tốc độ đi thẳng – xe tải phía sau phải nhường mình.",
      misconception: "HS_XE_SAU_PHAI_NHUONG",
      explain: "Nguy hiểm. Xe tải đã lên ngang và che lấp bạn khỏi tầm nhìn của tài xế; khi xe rẽ phải, thân xe cắt ngang làn đúng chỗ bạn đang đi tới.",
      policy: { kind: "continue" },
    },
    {
      id: "song-song",
      text: "Tăng tốc chạy song song ngang xe tải để tài xế nhìn thấy mình.",
      misconception: "HS_SONG_SONG_VUNG_MU",
      explain:
        "Nguy hiểm. Ngang hông xe tải là vùng tài xế không thấy (cùng lắm chỉ hiện nhỏ trong gương cầu lồi); xe rẽ phải thì thân xe quét sang làn của bạn.",
      policy: { kind: "pace", target: "xe_lon" },
    },
  ],
  actors: [
    {
      id: "nguoi_choi",
      role: "xe_may_nguoi_choi",
      type: "motorbike",
      player: true,
      lane: { approach: "same", index: 3 },
      front: { toLine: "d_vach" },
      u: U_XE_MAY,
      speed: "v_xe_may",
      turn: "straight",
      behavior: { kind: "drive", perceive: "all", react: { delay: 1.0, decel: 5 } },
      label: "Bạn",
    },
    {
      id: "xe_lon",
      role: "xe_lon_vuot_len_re_phai",
      type: "heavy",
      lane: { approach: "same", index: 2 },
      front: { from: "nguoi_choi", offset: "lech_xe_tai" },
      speed: { param: "v_xe_may", plus: "dv_xe_tai" },
      turn: "right",
      signalAt: "t_xi_nhan",
      // Tài xế chỉ phản ứng với xe nhìn thấy được – xe máy trong vùng mù coi như không có
      behavior: { kind: "drive", perceive: "seen", react: { delay: 0.8, decel: 4 } },
      label: "Xe tải",
    },
  ],
  distractors: tacNhanPhu("xe_lon"),
  // Làn con sát xe tải: tài xế thấy xe máy ngang hông trong gương phải lớn → mẫu này chỉ dùng làn con sát lề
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
      name: "v_xe_may",
      label: "Tốc độ xe máy",
      unit: "km/h",
      dist: "truncnorm",
      mean: 21,
      sd: 2,
      min: 18,
      max: 25,
      step: 0.5,
      bin: 4,
      overrides: [{ when: { layer: "thoi-tiet", in: ["mua"] }, max: 23, mean: 20 }],
    },
    { name: "dv_xe_tai", label: "Xe tải nhanh hơn xe máy", unit: "km/h", dist: "uniform", min: 4, max: 9, step: 0.5, bin: 2 },
    { name: "d_vach", label: "Xe máy cách vạch dừng lúc đầu", unit: "m", dist: "uniform", min: 22, max: 40, step: 0.5, bin: 6 },
    { name: "lech_xe_tai", label: "Đầu xe tải so với đầu xe máy lúc đầu", unit: "m", dist: "uniform", min: -8, max: -2, step: 0.1, bin: 1.5 },
    { name: "t_xi_nhan", label: "Lúc xe tải bật xi nhan", unit: "s", dist: "uniform", min: 0.2, max: 1.2, step: 0.1, bin: 0 },
    { name: "t_q", label: "Lúc dừng hình để hỏi", unit: "s", dist: "uniform", min: 2.4, max: 3.6, step: 0.1, bin: 0.5 },
  ],
  constraints: {
    hard: RANG_BUOC,
    soft: MEM,
    params: [
      {
        note: "Xi nhan xe tải bật trước lúc hỏi ít nhất 1,5 s",
        terms: [
          { coef: 1, vars: ["t_q"] },
          { coef: -1, vars: ["t_xi_nhan"] },
        ],
        op: ">=",
        rhs: 1.5,
      },
      {
        note: "Lúc hỏi xe tải đã lên ngang: đầu xe tải vượt đầu xe máy 0,5–4 m",
        terms: [
          { coef: 1, vars: ["lech_xe_tai"] },
          { coef: 1 / 3.6, vars: ["dv_xe_tai", "t_q"] },
        ],
        op: ">=",
        rhs: 0.5,
      },
      {
        note: "Lúc hỏi xe tải đã lên ngang: đầu xe tải vượt đầu xe máy 0,5–4 m",
        terms: [
          { coef: 1, vars: ["lech_xe_tai"] },
          { coef: 1 / 3.6, vars: ["dv_xe_tai", "t_q"] },
        ],
        op: "<=",
        rhs: 4,
      },
      {
        note: "Lúc hỏi xe tải còn cách vạch dừng ít nhất 3 m (chưa rẽ)",
        terms: [
          { coef: 1, vars: ["d_vach"] },
          { coef: -1, vars: ["lech_xe_tai"] },
          { coef: -1 / 3.6, vars: ["v_xe_may", "t_q"] },
          { coef: -1 / 3.6, vars: ["dv_xe_tai", "t_q"] },
        ],
        op: ">=",
        rhs: 3,
      },
      {
        note: "Lúc hỏi xe tải đã tới gần ngã tư (cách vạch không quá 14 m)",
        terms: [
          { coef: 1, vars: ["d_vach"] },
          { coef: -1, vars: ["lech_xe_tai"] },
          { coef: -1 / 3.6, vars: ["v_xe_may", "t_q"] },
          { coef: -1 / 3.6, vars: ["dv_xe_tai", "t_q"] },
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
  difficulty: { bias: -0.3, beta: { "cua-so": -0.3, "tac-nhan-phu": 0.25, "tam-nhin": 0.6, "dia-hinh": 0.5 } },
  dirLayer: "huong",
};
