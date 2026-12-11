// Nhật ký hiệu năng của một lượt lái (GĐ6): FPS từng giây lúc đang chơi, draw call (khi bật đếm), các lần đổi bậc
// chất lượng, thông tin máy. Dùng để thầy cô ĐO TRÊN ĐIỆN THOẠI THẬT rồi sao chép kết quả (nghiệm thu GĐ6) và để
// phát hiện máy quá yếu (đã ở bậc thấp mà vẫn giật) → mời xem chế độ dự phòng.
// Phần tính toán thuần TypeScript; deviceInfo() đọc thông tin trình duyệt.

import { QUALITY, type QualityTier } from "./quality";

/** Máy quá yếu: đã ở bậc thấp mà FPS dưới mức này liên tục chừng này giây. */
export const WEAK_FPS = 15;
export const WEAK_WINDOW = 5;

export interface PerfLog {
  /** FPS trung bình từng giây (chỉ lúc đang chơi). */
  fps: number[];
  /** Draw call mỗi khung hình, mẫu từng giây (chỉ khi bật đếm). */
  calls: number[];
  /** Bậc chất lượng lúc bắt đầu và sau mỗi lần đổi. */
  tiers: QualityTier[];
  /** Tên GPU / trình vẽ WebGL (nếu trình duyệt cho đọc). */
  gpu: string;
}

export function newPerfLog(tier: QualityTier): PerfLog {
  return { fps: [], calls: [], tiers: [tier], gpu: "" };
}

export interface PerfStats {
  seconds: number;
  avg: number;
  min: number;
  median: number;
  /** Tỉ lệ số giây đạt ≥ 30 FPS (0–1). */
  okShare: number;
  calls: number | null;
}

export function perfStats(log: PerfLog): PerfStats | null {
  const xs = log.fps.filter((x) => Number.isFinite(x) && x > 0);
  if (xs.length === 0) return null;
  const sorted = [...xs].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const calls = log.calls.length > 0 ? log.calls.reduce((a, b) => a + b, 0) / log.calls.length : null;
  return {
    seconds: xs.length,
    avg: xs.reduce((a, b) => a + b, 0) / xs.length,
    min: sorted[0],
    median,
    okShare: xs.filter((x) => x >= 29.5).length / xs.length,
    calls,
  };
}

export interface DeviceInfo {
  userAgent: string;
  cores: number | null;
  memoryGb: number | null;
  screen: string;
  viewport: string;
  dpr: number;
}

export function deviceInfo(): DeviceInfo {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return {
    userAgent: nav.userAgent,
    cores: nav.hardwareConcurrency ?? null,
    memoryGb: nav.deviceMemory ?? null,
    screen: `${window.screen.width}×${window.screen.height}`,
    viewport: `${window.innerWidth}×${window.innerHeight}`,
    dpr: Math.round((window.devicePixelRatio || 1) * 100) / 100,
  };
}

const r0 = (x: number) => Math.round(x).toString();

function fmtDate(d: Date): string {
  const p = (n: number) => n.toString().padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Bản tóm tắt dạng chữ để sao chép (dán vào sổ ghi chép / gửi nhóm). */
export function perfReport(log: PerfLog, ctx: { role: string; date: Date; device: DeviceInfo }): string {
  const st = perfStats(log);
  const tiers = log.tiers.map((t) => QUALITY[t].label);
  const tierLine = tiers.length > 1 ? `${tiers[tiers.length - 1]} (đã đổi: ${tiers.join(" → ")})` : tiers[0];
  const d = ctx.device;
  const lines = [
    `Giao Thông Học Đường – hiệu năng chế độ lái · ${ctx.role} · ${fmtDate(ctx.date)}`,
    `Bậc đồ hoạ: ${tierLine}`,
    st
      ? `FPS: trung bình ${r0(st.avg)} · thấp nhất ${r0(st.min)} · trung vị ${r0(st.median)} · ${Math.round(st.okShare * 100)}% số giây đạt ≥ 30 FPS · đo ${st.seconds} giây`
      : "FPS: chưa đo được (chưa chơi đủ 1 giây)",
    st && st.calls !== null ? `Draw call: trung bình ${r0(st.calls)} mỗi khung hình` : "Draw call: chưa đo (bật “Hiện số khung hình/giây” trong menu Tạm dừng để đo)",
    `Máy: ${d.cores ?? "?"} nhân CPU · RAM ${d.memoryGb ?? "?"} GB · màn hình ${d.screen} · khung ${d.viewport} · mật độ điểm ảnh ${d.dpr}`,
    `GPU: ${log.gpu || "trình duyệt không cho đọc"}`,
    `Trình duyệt: ${d.userAgent}`,
  ];
  return lines.join("\n");
}
