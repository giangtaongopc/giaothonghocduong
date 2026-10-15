// Đồng hồ theo GIỜ SERVER (đặc tả mục 3.3): đo lệch giờ với máy chủ vài lần, lấy lần có độ trễ khứ hồi (RTT) nhỏ nhất.
// Mọi mốc của trận (đếm ngược 3–2–1, mở câu, hết giờ) tính bằng serverNow() – sửa giờ trên máy không ảnh hưởng.

import { useEffect, useState } from "react";
import { serverTime } from "@/lib/contestRoomsApi";

export interface ClockSample {
  offsetMs: number;
  rttMs: number;
}

/** Ước lượng lệch giờ từ các lần đo: lấy mẫu RTT nhỏ nhất (ít bị trễ mạng làm lệch nhất). */
export function bestOffset(samples: readonly ClockSample[]): ClockSample | null {
  if (samples.length === 0) return null;
  return samples.reduce((a, b) => (b.rttMs < a.rttMs ? b : a));
}

/** Một lần đo: lệch = giờ server − điểm giữa lúc gửi và lúc nhận. */
export function sampleFrom(sentMs: number, serverIso: string, receivedMs: number): ClockSample {
  return { offsetMs: Date.parse(serverIso) - (sentMs + receivedMs) / 2, rttMs: receivedMs - sentMs };
}

let shared: ClockSample | null = null;
let pending: Promise<ClockSample | null> | null = null;

/** Đo 5 lần (cách nhau ngắn), lưu dùng chung cho cả trang. */
export function syncClock(force = false): Promise<ClockSample | null> {
  if (shared && !force) return Promise.resolve(shared);
  if (pending) return pending;
  pending = (async () => {
    const samples: ClockSample[] = [];
    for (let i = 0; i < 5; i++) {
      const sent = performance.now();
      const sentWall = Date.now();
      try {
        const iso = await serverTime();
        const rtt = performance.now() - sent;
        samples.push(sampleFrom(sentWall, iso, sentWall + rtt));
      } catch {
        /* lần đo lỗi → bỏ qua */
      }
    }
    shared = bestOffset(samples) ?? shared;
    pending = null;
    return shared;
  })();
  return pending;
}

/** Giờ server ước lượng (ms). Chưa đo được → giờ máy. */
export function serverNow(): number {
  return Date.now() + (shared?.offsetMs ?? 0);
}

/** Hook: đồng bộ giờ khi mở trang + mỗi 5 phút; trả về độ lệch hiện tại (để hiển thị / kiểm tra). */
export function useServerClock(): ClockSample | null {
  const [s, setS] = useState<ClockSample | null>(shared);
  useEffect(() => {
    let alive = true;
    const run = (force: boolean) => void syncClock(force).then((x) => alive && setS(x));
    run(false);
    const id = window.setInterval(() => run(true), 5 * 60 * 1000);
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, []);
  return s;
}

/** Số giây còn lại tới mốc (theo giờ server), làm tròn lên; ≤ 0 khi đã tới. */
export function secondsUntil(iso: string | null | undefined, nowMs = serverNow()): number {
  if (!iso) return 0;
  return Math.ceil((Date.parse(iso) - nowMs) / 1000);
}
