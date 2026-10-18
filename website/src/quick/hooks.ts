// Hook dùng chung cho Chơi nhanh: kênh realtime công khai (báo "có thay đổi") + hỏi lại dự phòng; tải lại đúng lúc hiện
// lựa chọn / hết giờ theo giờ máy chủ; đường dẫn hình / video của câu đang hiện.
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { quickMedia } from "@/lib/quickApi";
import { GRACE_MS } from "@/contest/roundView";
import { serverNow } from "@/contest/clock";
import type { MediaRef, RoundView } from "@/contest/types";

/** Nghe kênh của phòng (tin chỉ báo "đã đổi") → gộp + lệch 50–450 ms rồi gọi onChange; hỏi lại mỗi pollMs làm lưới an toàn. */
export function useQuickLive(channel: string | null, onChange: () => void, pollMs: number) {
  const cb = useRef(onChange);
  useEffect(() => {
    cb.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const id = window.setInterval(() => cb.current(), pollMs);
    const onVisible = () => document.visibilityState === "visible" && cb.current();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onVisible);
    };
  }, [pollMs]);

  useEffect(() => {
    if (!channel || !supabase) return;
    let timer: number | null = null;
    const fire = () => {
      if (timer !== null) return;
      timer = window.setTimeout(() => {
        timer = null;
        cb.current();
      }, 50 + Math.floor(Math.random() * 400));
    };
    // SECURITY: kênh công khai (người chơi không đăng nhập) – tên kênh có khoá ngẫu nhiên, tin không chứa dữ liệu
    const ch = supabase
      .channel(channel, { config: { private: false } })
      .on("broadcast", { event: "changed" }, fire)
      .subscribe((s) => s === "SUBSCRIBED" && fire());
    return () => {
      if (timer !== null) window.clearTimeout(timer);
      void supabase?.removeChannel(ch);
    };
  }, [channel]);
}

/** Tải lại đúng lúc: hết đếm ngược (hiện đề), hiện lựa chọn, hết giờ + ân hạn. */
export function useRoundTimers(round: RoundView | null | undefined, reload: () => void) {
  useEffect(() => {
    if (!round || round.phase === "closed" || round.phase === "voided") return;
    const now = serverNow();
    const marks = [Date.parse(round.read_at) + 100, Date.parse(round.revealed_at) + 150, Date.parse(round.deadline_at) + GRACE_MS + 300]
      .filter((t) => t > now);
    if (!marks.length) return;
    const t = window.setTimeout(reload, Math.max(150, marks[0] - now));
    return () => window.clearTimeout(t);
  }, [round, reload]);
}

/** Đường dẫn hình / video: hỏi máy chủ khi câu đang hiện có media R2 chưa có đường dẫn. */
export function useQuickMediaUrl(kind: "solo" | "host" | "player", id: string, ticket: string | null, round: RoundView | null | undefined) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const need = [round?.media, ...(round?.tiles ?? []).map((t) => t.media), round?.full_image]
    .filter((m): m is MediaRef => !!m && m.storage === "r2" && !!m.id && !urls[m.id!])
    .map((m) => m.id!)
    .join(",");
  useEffect(() => {
    if (!need || !ticket) return;
    let alive = true;
    quickMedia(kind, id, ticket)
      .then((u) => alive && setUrls((x) => ({ ...x, ...u })))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [need, kind, id, ticket]);
  return useCallback((m: MediaRef) => (m.storage === "bundle" ? `/${m.path}` : m.id ? urls[m.id] : undefined), [urls]);
}

/** Đồng hồ hiển thị (giờ máy chủ). */
export function useNow(ms = 250) {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const t = window.setInterval(() => setNow(serverNow()), ms);
    return () => window.clearInterval(t);
  }, [ms]);
  return now;
}

/** Khoá idempotency cho một lượt (gửi lại khi mất mạng dùng đúng khoá cũ). */
export function idemFor(round: string): string {
  const k = `tdm.quick.idem.${round}`;
  try {
    const v = sessionStorage.getItem(k);
    if (v) return v;
    const id = crypto.randomUUID();
    sessionStorage.setItem(k, id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}
