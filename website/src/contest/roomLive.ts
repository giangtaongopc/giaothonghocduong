// Phòng thi "sống": nghe kênh private contest:<room> (server báo "phòng có thay đổi" – không kèm dữ liệu) + hỏi lại định kỳ
// làm lưới an toàn khi rớt mạng / chưa được nghe kênh (học sinh còn ở phòng chờ chưa được nghe).
// Tải trước hình / video của phần thi (cổng sẵn sàng): dùng thẻ ảnh / video (CSP chỉ cho R2 ở img-src / media-src).

import { useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";

/** Gọi onChange khi server báo phòng đổi, và mỗi pollMs (lưới an toàn). */
export function useRoomLive(roomId: string | null, onChange: () => void, opts: { listen: boolean; pollMs: number }) {
  const cb = useRef(onChange);
  useEffect(() => {
    cb.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!roomId) return;
    const id = window.setInterval(() => cb.current(), opts.pollMs);
    const onVisible = () => document.visibilityState === "visible" && cb.current();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onVisible);
    };
  }, [roomId, opts.pollMs]);

  useEffect(() => {
    if (!roomId || !opts.listen || !supabase) return;
    // Tin dồn dập (vd. vài thao tác liền nhau) → gộp thành MỘT lần gọi lại; lệch ngẫu nhiên để 16 máy không cùng gọi
    // máy chủ trong một mili giây (GĐ8). Câu mới luôn có pha đọc đề nên trễ < 0,5 giây không ảnh hưởng.
    let timer: number | null = null;
    const onMsg = () => {
      if (timer !== null) return;
      timer = window.setTimeout(() => {
        timer = null;
        cb.current();
      }, liveJitterMs());
    };
    // SECURITY: kênh private – chỉ giáo viên chủ phòng + chỗ ĐÃ DUYỆT nghe được (policy trên realtime.messages);
    // tin chỉ báo "đã đổi", client tự gọi lại hàm trạng thái.
    const ch = supabase
      .channel(`contest:${roomId}`, { config: { private: true } })
      .on("broadcast", { event: "changed" }, onMsg)
      .subscribe((status) => {
        // Nối lại kênh (rớt mạng / máy ngủ dậy) → lấy lại trạng thái ngay (đặc tả 10.5)
        if (status === "SUBSCRIBED") onMsg();
      });
    return () => {
      if (timer !== null) window.clearTimeout(timer);
      void supabase?.removeChannel(ch);
    };
  }, [roomId, opts.listen]);
}

/** 50–450 ms ngẫu nhiên. */
export function liveJitterMs(rand: () => number = Math.random): number {
  return 50 + Math.floor(rand() * 400);
}

const isVideoUrl = (u: string) => /\.(mp4|webm)(\?|$)/i.test(new URL(u, window.location.href).pathname);

function preloadOne(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (isVideoUrl(url)) {
      const v = document.createElement("video");
      v.preload = "auto";
      v.muted = true;
      v.oncanplaythrough = () => resolve();
      v.onerror = () => reject(new Error("video"));
      v.src = url;
      v.load();
    } else {
      const img = new Image();
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("image"));
      img.src = url;
    }
  });
}

const URLS_KEY = "tdm.contest.media";

/** Tải trước toàn bộ hình / video (báo tiến độ); lưu đường dẫn đã ký trong phiên để lúc thi dùng lại (trúng cache). */
export async function preloadMedia(urls: Record<string, string>, onProgress: (done: number, total: number) => void): Promise<void> {
  const list = Object.entries(urls);
  let done = 0;
  onProgress(0, list.length);
  try {
    const old = JSON.parse(sessionStorage.getItem(URLS_KEY) ?? "{}") as Record<string, { url: string; at: number }>;
    for (const [id, url] of list) old[id] = { url, at: Date.now() };
    sessionStorage.setItem(URLS_KEY, JSON.stringify(old));
  } catch {
    /* không lưu được → lúc thi xin đường dẫn mới */
  }
  // Tải song song 4 tệp một lúc (điện thoại tầm trung, mạng trường)
  const queue = [...list];
  const worker = async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      await preloadOne(next[1]);
      done += 1;
      onProgress(done, list.length);
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, list.length) }, worker));
}
