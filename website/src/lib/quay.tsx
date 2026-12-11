// CHẾ ĐỘ QUAY VIDEO DỌC (?quay=1): trang mở lại bên trong một "điện thoại ảo" – iframe 540×960 điểm CSS, thu nhỏ bằng
// CSS transform cho vừa màn hình. Nhờ iframe có khung nhìn riêng, trang tự dàn theo bố cục điện thoại (sm:/md:/lg: tính theo
// 540 px chứ không theo màn hình máy tính) – canvas 3D vẽ ở dpr 2 nên video ra đúng 1080×1920. Ẩn menu, chân trang.
// - Trang xem cảnh: canvas phủ kín khung (SafeCanvas tự làm).
// - Màn chơi (inGame): giữ nguyên nút bấm / bảng điều khiển của màn để vẫn chơi được trong lúc quay.
// Module nhỏ, không nhập three – Layout dùng được mà không kéo 3D vào trang thường.

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export const QUAY_W = 540;
export const QUAY_H = 960;

/** Đang ở chế độ quay video dọc (?quay=1). */
export function isQuay(search?: string): boolean {
  if (search === undefined && typeof window === "undefined") return false;
  try {
    const v = new URLSearchParams(search ?? window.location.search).get("quay");
    return v === "1" || v === "true";
  } catch {
    return false;
  }
}

/** Trang đang chạy bên trong iframe (điện thoại ảo của chế độ quay). */
export function isQuayInner(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

/** Có khung quay bao ngoài trang không, và trang là màn chơi (giữ nút bấm) hay trang xem cảnh. */
export const QuayStageContext = createContext<{ inGame: boolean } | null>(null);
export const useQuayStage = () => useContext(QuayStageContext);

/** Tỉ lệ thu nhỏ để khung 540×960 vừa màn hình. */
export function useQuayFit(): number {
  const [k, setK] = useState(1);
  useEffect(() => {
    const fit = () => setK(Math.min(1, window.innerWidth / QUAY_W, window.innerHeight / QUAY_H));
    fit();
    window.addEventListener("resize", fit);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.classList.add("quay-video");
    return () => {
      window.removeEventListener("resize", fit);
      document.body.style.overflow = prev;
      document.documentElement.classList.remove("quay-video");
    };
  }, []);
  return k;
}

/** Trang ngoài: chỉ dựng điện thoại ảo (iframe cùng địa chỉ), không dựng trang thật để khỏi vẽ 3D hai lần. */
export function QuayHost() {
  const k = useQuayFit();
  const [src] = useState(() => window.location.href);
  return (
    <div className="fixed inset-0 z-[1000] grid place-items-center overflow-hidden bg-[#0E1424]">
      <iframe
        src={src}
        title="Khung quay video dọc 9:16"
        allow="fullscreen; autoplay"
        className="block border-0 bg-white"
        style={{ width: QUAY_W, height: QUAY_H, transform: `scale(${k})`, transformOrigin: "center", flex: "none" }}
      />
    </div>
  );
}

/** Trang trong iframe: khung nhìn đã là 540×960, chỉ cần ẩn menu/chân trang và báo cho SafeCanvas biết. */
export function QuayInner({ inGame, children }: { inGame: boolean; children: ReactNode }) {
  useEffect(() => {
    document.documentElement.classList.add("quay-video");
    return () => document.documentElement.classList.remove("quay-video");
  }, []);
  return (
    <div className="min-h-dvh bg-white">
      <QuayStageContext.Provider value={{ inGame }}>{children}</QuayStageContext.Provider>
    </div>
  );
}
