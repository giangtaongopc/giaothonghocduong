// MẪU – Bạn lái xe tải sắp rẽ phải; một xe máy đi thẳng ở làn sát lề đang lại gần từ phía sau bên phải.
// Căn cứ: Luật 36/2024/QH15 Điều 15 khoản 2 (CC-L36-D15-K2 – trước khi chuyển hướng phải quan sát…; chỉ chuyển hướng khi
// bảo đảm an toàn, không gây trở ngại cho người và phương tiện khác) và khoản 3 (CC-L36-D15-K3 – chỉ chuyển hướng khi
// không gây trở ngại hoặc nguy hiểm cho người, phương tiện khác). Vị trí xe máy trong vùng tài xế không thấy, va chạm khi
// rẽ là KẾT QUẢ MÔ PHỎNG của từng biến thể, không phải trích dẫn văn bản.

import type { ScenTemplate } from "../scenario.ts";
import { ANH_SANG, DEN_XE, DIA_HINH, HUONG, KHE_XE_MAY, MEM, RANG_BUOC, TAC_NHAN, THOI_TIET, tacNhanPhu, U_XE_MAY } from "./common.ts";

export const TAI_XE_RE_PHAI: ScenTemplate = {
  id: "tai-xe-re-phai",
  version: 1,
  title: "Lái xe tải sắp rẽ phải",
  lesson: "Lái xe lớn sắp rẽ phải: bật xi nhan chưa đủ – phải giảm tốc, quan sát kỹ gương phải và gương cầu lồi, chờ xe máy bên phải đi qua rồi mới rẽ.",
  role: "truck-driver",
  heavy: "xe-tai",
  tags: ["diem-mu", "xe-lon", "re-phai", "nga-tu", "tai-xe"],
  basisType: "law",
  provisions: ["CC-L36-D15-K2", "CC-L36-D15-K3"],
  question: "Bạn lái xe tải, đã bật xi nhan và sắp rẽ phải ở ngã tư. Bạn làm gì trước khi rẽ?",
  options: [
    {
      id: "quan-sat-cho",
      text: "Giảm tốc độ, nhìn kỹ gương phải và gương cầu lồi, chờ xe máy bên phải đi qua rồi mới rẽ.",
      correct: true,
      explain:
        "Đúng. Trước khi chuyển hướng phải quan sát và chỉ chuyển hướng khi không gây nguy hiểm cho người, phương tiện khác. Xe máy đang ở sát hông phải – chỗ bạn hầu như không thấy – nên phải chờ nó đi qua.",
      policy: { kind: "wait-clear", watch: "xe_may", clear: 5, decel: 3 },
    },
    {
      id: "re-ngay",
      text: "Đã bật xi nhan rồi nên cứ thế rẽ.",
      misconception: "HS_XI_NHAN_LA_DU",
      explain: "Nguy hiểm. Bật xi nhan không làm xe máy biến mất: xe máy ở hông phải – vùng bạn không thấy – và đầu xe bạn rẽ cắt ngang đường của nó.",
      policy: { kind: "continue" },
    },
    {
      id: "re-nhanh",
      text: "Rẽ thật nhanh để xe máy phía sau kịp nhìn thấy mà dừng.",
      misconception: "HS_RE_NHANH_CHO_KIP",
      explain: "Nguy hiểm. Rẽ nhanh hơn chỉ làm thân xe quét sang làn xe máy sớm hơn – xe máy ở sát hông phải không kịp dừng.",
      policy: { kind: "turn-faster", dv: 6 },
    },
  ],
  actors: [
    {
      id: "nguoi_choi",
      role: "tai_xe_xe_tai_nguoi_choi",
      type: "heavy",
      player: true,
      lane: { approach: "same", index: 2 },
      front: { toLine: "d_vach" },
      speed: "v_xe_tai",
      turn: "right",
      signalAt: "t_xi_nhan",
      behavior: { kind: "drive", perceive: "seen", react: { delay: 0.8, decel: 4 } },
      label: "Bạn",
    },
    {
      id: "xe_may",
      role: "xe_may_di_thang_vung_mu",
      type: "motorbike",
      lane: { approach: "same", index: 3 },
      front: { from: "nguoi_choi", offset: "lech_xe_may" },
      u: U_XE_MAY,
      speed: { param: "v_xe_tai", plus: "dv_xe_may" },
      turn: "straight",
      behavior: { kind: "drive", perceive: "all", react: { delay: 1.0, decel: 5 } },
      label: "Xe máy",
    },
  ],
  distractors: tacNhanPhu("nguoi_choi"),
  // Làn con sát xe tải: tài xế thấy xe máy trong gương phải lớn (không còn là vùng mù) → chỉ dùng làn con sát lề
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
      name: "v_xe_tai",
      label: "Tốc độ xe tải lúc đầu",
      unit: "km/h",
      dist: "truncnorm",
      mean: 22,
      sd: 2,
      min: 19.5,
      max: 24.5,
      step: 0.5,
      bin: 4,
      overrides: [{ when: { layer: "thoi-tiet", in: ["mua"] }, max: 23, mean: 21 }],
    },
    { name: "dv_xe_may", label: "Xe máy nhanh hơn xe tải", unit: "km/h", dist: "uniform", min: 0, max: 2.5, step: 0.5, bin: 0 },
    { name: "d_vach", label: "Xe tải cách vạch dừng lúc đầu", unit: "m", dist: "uniform", min: 18, max: 34, step: 0.5, bin: 6 },
    { name: "lech_xe_may", label: "Đầu xe máy so với đầu xe tải", unit: "m", dist: "uniform", min: -7, max: -4, step: 0.1, bin: 1.5 },
    { name: "t_xi_nhan", label: "Lúc bật xi nhan", unit: "s", dist: "uniform", min: 0, max: 0.8, step: 0.1, bin: 0 },
    { name: "t_q", label: "Lúc dừng hình để hỏi", unit: "s", dist: "uniform", min: 1.8, max: 3, step: 0.1, bin: 0.5 },
  ],
  constraints: {
    hard: RANG_BUOC,
    soft: MEM,
    params: [
      {
        note: "Lúc hỏi xe máy ở dọc hông phải xe tải (đầu xe máy lùi ít nhất 3,8 m so với đầu xe tải)",
        terms: [
          { coef: 1, vars: ["lech_xe_may"] },
          { coef: 1 / 3.6, vars: ["dv_xe_may", "t_q"] },
        ],
        op: "<=",
        rhs: -3.8,
      },
      {
        note: "Xi nhan bật trước lúc hỏi ít nhất 1 s",
        terms: [
          { coef: 1, vars: ["t_q"] },
          { coef: -1, vars: ["t_xi_nhan"] },
        ],
        op: ">=",
        rhs: 1,
      },
      {
        note: "Lúc hỏi xe tải còn cách vạch dừng ít nhất 3 m (chưa rẽ)",
        terms: [
          { coef: 1, vars: ["d_vach"] },
          { coef: -1 / 3.6, vars: ["v_xe_tai", "t_q"] },
        ],
        op: ">=",
        rhs: 3,
      },
      {
        note: "Lúc hỏi xe tải đã tới gần ngã tư (cách vạch không quá 14 m)",
        terms: [
          { coef: 1, vars: ["d_vach"] },
          { coef: -1 / 3.6, vars: ["v_xe_tai", "t_q"] },
        ],
        op: "<=",
        rhs: 14,
      },
    ],
  },
  sim: { tq: "t_q", horizon: 9, player: "nguoi_choi", hazard: "xe_may" },
  invariants: [
    { kind: "no-collision-before-tq" },
    { kind: "signal-lead", who: "nguoi_choi", min: 1 },
    { kind: "before-line-at-tq", who: "nguoi_choi", min: 3 },
    { kind: "near-at-tq", a: "xe_may", b: "nguoi_choi", max: 3 },
    { kind: "hidden-at-tq", who: "xe_may", driver: "nguoi_choi", allowConvex: true },
    { kind: "not-occluded", target: "xe_may" },
  ],
  verdict: { safeGap: 0.8, dangerGap: 0.3, safeTtc: 1.5, dangerTtc: 0.8 },
  difficulty: { bias: -0.2, beta: { "cua-so": -0.3, "tac-nhan-phu": 0.25, "tam-nhin": 0.6, "dia-hinh": 0.5 } },
  dirLayer: "huong",
};
