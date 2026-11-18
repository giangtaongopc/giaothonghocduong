// HIỆU ỨNG TRẢ LỜI dùng chung (GĐ3 bản sắc giao thông – người dùng chốt 19/11: GIỮ dấu ✓/✗, thêm tiếng + hiệu ứng):
//   đúng → tiếng "ting" + pháo giấy nhỏ bắn ra từ ô vừa chọn;  sai → tiếng "bụp" + ô vừa chọn rung nhẹ.
// Không dùng thư viện (DOM + CSS, tự dọn sau 1 giây). Máy bật "giảm chuyển động" → chỉ còn tiếng, không pháo giấy / rung.
// Quản trị tắt pháo giấy ở /admin/am-thanh-hieu-ung (fx_settings.confetti).
import { playSound } from "@/fx/sound";
import { fxActivityStart, getFxSettings } from "@/fx/store";
import { reducedMotion } from "./TrafficLight";

const COLORS = ["#E5383B", "#FFC20E", "#2BA84A", "#1E6FD9", "#FFFFFF"];

/** Pháo giấy nhỏ tại một điểm trên màn hình (toạ độ khung nhìn). */
export function burstConfetti(x: number, y: number, n = 18): void {
  if (typeof document === "undefined" || reducedMotion() || !getFxSettings().confetti) return;
  const root = document.createElement("div");
  root.setAttribute("aria-hidden", "true");
  root.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:0;height:0;pointer-events:none;z-index:60`;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (i % 3) * 0.35; // toả đều, hơi lệch cho tự nhiên (không cần số ngẫu nhiên)
    const d = 46 + (i % 4) * 16;
    const p = document.createElement("span");
    p.className = "fx-confetti";
    p.style.setProperty("--dx", `${Math.cos(a) * d}px`);
    p.style.setProperty("--dy", `${Math.sin(a) * d - 30}px`);
    p.style.setProperty("--rot", `${(i % 2 ? 1 : -1) * (180 + i * 37)}deg`);
    p.style.background = COLORS[i % COLORS.length];
    if (i % COLORS.length === 4) p.style.boxShadow = "0 0 0 1px #1F2A44";
    root.appendChild(p);
  }
  document.body.appendChild(root);
  window.setTimeout(() => root.remove(), 1000);
}

/** Rung nhẹ một phần tử (ô đáp án sai). */
export function nudge(el: Element | null | undefined): void {
  if (!el || reducedMotion()) return;
  el.classList.remove("fx-nudge");
  void (el as HTMLElement).offsetWidth;
  el.classList.add("fx-nudge");
}

/**
 * Gọi ngay khi học sinh chọn đáp án (trong hàm xử lý bấm). `target`: ô vừa chọn (pháo giấy bắn từ giữa ô / ô rung).
 * `sound=false` khi màn hình đã tự phát tiếng riêng.
 */
export function answerFx(correct: boolean, target?: Element | null, sound = true): void {
  fxActivityStart();
  if (sound) playSound(correct ? "ui.correct" : "ui.wrong");
  if (correct) {
    const r = target?.getBoundingClientRect();
    if (r) burstConfetti(r.left + r.width / 2, r.top + r.height / 2);
    else if (typeof window !== "undefined") burstConfetti(window.innerWidth / 2, window.innerHeight / 2);
  } else nudge(target);
}
