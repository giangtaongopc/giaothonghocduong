// Gắn CẢNH BÁO NGUY HIỂM vào một khung cảnh: fire("crash" | "near") → khung DangerAlert (viền đỏ / cam + chữ + tiếng +
// rung điện thoại) và rung khung cảnh (nếu được phép). Đặt `shakeRef` lên khung có position relative chứa cảnh,
// rồi render `overlay` bên trong khung đó. Rung bằng CSS trên khung (không gắn lại canvas – không mất cảnh 3D).
import { useCallback, useRef, useState } from "react";
import { DangerAlert, shakeAllowed, type DangerLevel } from "./DangerAlert";

export function useDangerFx() {
  const [alert, setAlert] = useState<{ level: DangerLevel; detail?: string; key: number } | null>(null);
  const shakeRef = useRef<HTMLDivElement | null>(null);

  const fire = useCallback((level: DangerLevel, detail?: string) => {
    setAlert({ level, detail, key: performance.now() });
    const el = shakeRef.current;
    if (level === "crash" && el && shakeAllowed()) {
      el.classList.remove("fx-shake");
      void el.offsetWidth; // chạy lại hiệu ứng từ đầu
      el.classList.add("fx-shake");
    }
  }, []);
  const clear = useCallback(() => setAlert(null), []);

  const overlay = alert ? <DangerAlert key={alert.key} level={alert.level} detail={alert.detail} onDone={clear} /> : null;
  return { fire, clear, overlay, shakeRef };
}
