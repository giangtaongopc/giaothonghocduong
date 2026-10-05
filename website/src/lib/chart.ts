// Tiện ích nhỏ cho biểu đồ/ô số liệu ở trang quản trị.

const nf = new Intl.NumberFormat("vi-VN");

/** 1284 → "1.284" (kiểu Việt Nam). */
export const formatNumber = (n: number) => nf.format(Number(n) || 0);

/** Vạch trục tròn số (bước 1/2/5 × 10ⁿ), số nguyên, vạch cuối ≥ giá trị lớn nhất. */
export function niceTicks(max: number, count = 4): number[] {
  if (!(max > 0)) return [0, 1];
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = Math.max(1, Math.round([1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag));
  const top = Math.ceil(max / step) * step;
  return Array.from({ length: top / step + 1 }, (_, i) => i * step);
}

/** "2026-10-05" → "5/10" */
export function shortDay(isoDay: string): string {
  const [, m, d] = isoDay.split("-").map(Number);
  return `${d}/${m}`;
}

/** Thời điểm theo giờ Việt Nam: "05/10/2026 08:15" */
export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}
