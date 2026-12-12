// "LUẬT CHẠY ĐƯỢC" GĐ3 – THƯ VIỆN VÍ DỤ CỦA LUẬT. Mỗi ví dụ = một khoản luật (trích NGUYÊN VĂN từ kho law36.ts – đã có test
// so từng chữ với tệp luật) + một cảnh dựng bằng bảng chọn của trang Tự dựng ngã tư để cho xe chạy.
//  - Lời giải, thứ tự đi, căn cứ đều do Thuật toán E sinh từ cảnh – không viết tay. Test lawExamples.test.ts bắt buộc: luật
//    giải ra đúng quy tắc `rule` của ví dụ, căn cứ có đúng khoản `law`, và động cơ chạy cho xe chạy được.
//  - `contrast`: đổi đúng một điều để thấy khi khoản luật này không còn áp dụng thì thứ tự đổi thế nào.
//  - "Câu trong đề thi cùng quy tắc": tự tìm trong các câu Chương VI bộ 600 câu mà máy giải khớp đáp án chính thức.
//  - Chưa có "tình huống thực tế": chỉ thêm khi có nguồn kiểm chứng (bài báo, văn bản, ảnh của nhóm) – trường `source`
//    bắt buộc; không tự bịa vụ việc.
import type { LawKey } from "@/content/law36";
import { ARMS, CONTROLS, KINDS, MOVES, type BuilderCfg } from "./builderModel";
import { cycleAt } from "./lightCycle";

export interface LawExample {
  id: string;
  /** Tên ngắn (tiếng Việt – dịch ở từ điển nhuongDuong). */
  title: string;
  /** Khoản luật minh hoạ (kho trích nguyên văn). */
  law: LawKey[];
  /** Mã quy tắc / mã tín hiệu Thuật toán E phải dùng trong lời giải. */
  rule: string;
  cfg: BuilderCfg;
  /** Màu đèn "Bắc–Nam|Đông–Tây" (bạn đi từ phía Nam, trục Bắc–Nam). */
  lightKey?: string;
  /** Đổi một điều: tên (tiếng Việt) + cảnh sau khi đổi. */
  contrast?: { label: string; cfg: BuilderCfg; lightKey?: string };
  /** Tình huống thực tế (khi có): nguồn kiểm chứng bắt buộc. */
  source?: { name: string; url?: string; date?: string };
}

const base = (p: Partial<BuilderCfg> & Pick<BuilderCfg, "veh">): BuilderCfg => ({
  kind: "nga-tu",
  control: "khong",
  main: "bn",
  meRoad: "nhanh",
  officer: { pose: "b", facing: "nam" },
  ...p,
});

const nhuongPhai = base({
  veh: [
    { kind: "xe-dap-dien", rel: "ban", move: "thang" },
    { kind: "xe-con", rel: "phai", move: "thang" },
  ],
});
const xeUuTien = base({
  veh: [
    { kind: "xe-dap-dien", rel: "ban", move: "thang" },
    { kind: "xe-cuu-thuong", rel: "trai", move: "thang" },
  ],
});
const reTrai = base({
  veh: [
    { kind: "xe-dap-dien", rel: "ban", move: "thang" },
    { kind: "xe-tai", rel: "truoc", move: "trai" },
  ],
});
const denDo = base({
  control: "den",
  veh: [
    { kind: "xe-dap-dien", rel: "ban", move: "thang" },
    { kind: "xe-con", rel: "trai", move: "thang" },
  ],
});
const nguoi = base({
  control: "nguoi",
  officer: { pose: "b", facing: "nam" },
  veh: [
    { kind: "xe-dap-dien", rel: "ban", move: "thang" },
    { kind: "xe-con", rel: "trai", move: "thang" },
  ],
});
const uuTien = base({
  control: "uu-tien",
  main: "dt",
  veh: [
    { kind: "xe-dap-dien", rel: "ban", move: "thang" },
    { kind: "xe-con", rel: "trai", move: "thang" },
  ],
});
const vongXuyen = base({
  kind: "vong-xuyen",
  control: "co-bien",
  veh: [
    { kind: "xe-dap-dien", rel: "ban", move: "thang" },
    { kind: "xe-con", rel: "trai", move: "thang" },
  ],
});

export const LAW_EXAMPLES: readonly LawExample[] = [
  {
    id: "den-do",
    title: "Đèn đỏ là cấm đi",
    law: ["D11_K4_C"],
    rule: "DEN-DO",
    cfg: denDo,
    lightKey: "do|xanh",
    contrast: { label: "Đèn đổi pha: hướng của bạn xanh", cfg: denDo, lightKey: "xanh|do" },
  },
  {
    id: "den-vang",
    title: "Đèn vàng phải dừng trước vạch",
    law: ["D11_K4_B"],
    rule: "DEN-VANG",
    cfg: denDo,
    lightKey: "vang|do",
    contrast: { label: "Đèn đổi pha: hướng của bạn xanh", cfg: denDo, lightKey: "xanh|do" },
  },
  {
    id: "nguoi-dieu-khien",
    title: "Theo hiệu lệnh người điều khiển giao thông",
    law: ["D11_K3"],
    rule: "NGUOI-DIEU-KHIEN",
    cfg: nguoi,
    contrast: { label: "Người điều khiển quay sang hướng khác", cfg: { ...nguoi, officer: { pose: "b", facing: "dong" } } },
  },
  {
    id: "duong-uu-tien",
    title: "Xe trên đường không ưu tiên nhường xe trên đường ưu tiên",
    law: ["D22_K1"],
    rule: "BIEN-DUONG-UU-TIEN",
    cfg: uuTien,
    contrast: { label: "Đường của bạn là đường ưu tiên", cfg: { ...uuTien, main: "bn" } },
  },
  {
    id: "nhuong-ben-phai",
    title: "Không có báo hiệu: nhường xe đến từ bên phải",
    law: ["D22_K2"],
    rule: "BEN-PHAI",
    cfg: nhuongPhai,
    contrast: {
      label: "Xe con đến từ bên trái bạn",
      cfg: { ...nhuongPhai, veh: [nhuongPhai.veh[0], { ...nhuongPhai.veh[1], rel: "trai" }] },
    },
  },
  {
    id: "vong-xuyen",
    title: "Vòng xuyến có báo hiệu: nhường xe đến từ bên trái",
    law: ["D22_K3"],
    rule: "VONG-XUYEN-BEN-TRAI",
    cfg: vongXuyen,
    contrast: { label: "Bỏ biển vòng xuyến R.303", cfg: { ...vongXuyen, control: "khong-bien" } },
  },
  {
    id: "chuyen-huong",
    title: "Xe rẽ nhường xe đi ngược chiều",
    law: ["D15_K3"],
    rule: "CHUYEN-HUONG-NHUONG-NGUOC-CHIEU",
    cfg: reTrai,
    contrast: {
      label: "Xe tải đi thẳng",
      cfg: { ...reTrai, veh: [reTrai.veh[0], { ...reTrai.veh[1], move: "thang" }] },
    },
  },
  {
    id: "xe-uu-tien",
    title: "Nhường đường cho xe ưu tiên",
    law: ["D27_K2"],
    rule: "XE-UU-TIEN",
    cfg: xeUuTien,
    contrast: {
      label: "Thay xe cứu thương bằng xe con",
      cfg: { ...xeUuTien, veh: [xeUuTien.veh[0], { ...xeUuTien.veh[1], kind: "xe-con" }] },
    },
  },
];

// ---- mở ví dụ trong trang Tự dựng ngã tư (?dung=…) ----
/** Một giây (giữa pha) của chu kỳ đèn có đúng màu "Bắc–Nam|Đông–Tây" (0 nếu không có đèn). */
export function tForLight(lightKey?: string): number {
  if (!lightKey) return 0;
  // giữa pha (đèn không đổi ngay khi vừa mở)
  const ok = (t: number) => {
    const l = cycleAt(t, "bn").light;
    return `${l.bn}|${l.dt}` === lightKey;
  };
  let t = 0;
  while (t < 240 && !ok(t)) t += 0.5;
  if (t >= 240) return 0;
  let e = t;
  while (e < t + 240 && ok(e + 0.5)) e += 0.5;
  return Math.floor((t + e) / 2);
}
export const dungParam = (cfg: BuilderCfg, lightKey?: string) => JSON.stringify({ cfg, t: tForLight(lightKey) });
/** Đọc tham số ?dung= (đã kiểm từng trường – đường dẫn do người khác gửi có thể sai). */
export function parseDung(raw: string | null): { cfg: BuilderCfg; t: number } | null {
  if (!raw) return null;
  try {
    const x = JSON.parse(raw) as { cfg?: BuilderCfg; t?: unknown };
    const c = x.cfg;
    if (!c || !(c.kind in CONTROLS) || !CONTROLS[c.kind].some((k) => k.v === c.control)) return null;
    if (c.main !== "bn" && c.main !== "dt") return null;
    if (c.meRoad !== "nhanh" && c.meRoad !== "chinh") return null;
    if (!c.officer || !["a", "b", "c"].includes(c.officer.pose) || !ARMS.some((a) => a.id === c.officer.facing)) return null;
    if (!Array.isArray(c.veh) || c.veh.length < 1 || c.veh.length > 6) return null;
    for (const v of c.veh)
      if (!KINDS.some((k) => k.v === v.kind) || !["ban", "trai", "phai", "truoc", "sau"].includes(v.rel) || !MOVES.some((m) => m.v === v.move)) return null;
    const t = typeof x.t === "number" && Number.isFinite(x.t) ? Math.max(0, Math.min(1000, x.t)) : 0;
    return {
      cfg: {
        kind: c.kind,
        control: c.control,
        main: c.main,
        meRoad: c.meRoad,
        officer: { pose: c.officer.pose, facing: c.officer.facing },
        veh: c.veh.map((v) => ({ kind: v.kind, rel: v.rel, move: v.move })),
      },
      t,
    };
  } catch {
    return null;
  }
}
