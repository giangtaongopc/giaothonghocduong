// QUY TRÌNH TRƯỚC XUẤT PHÁT (đặc tả nâng cấp mục 6): gọi thí sinh → trang bị (mũ + quai) → chỉnh gương → lên xe, nổ máy
// → ngoái đầu trái / phải → bật xi nhan trái, chờ hiệu lệnh → hiệu lệnh: tắt xi nhan → xuất phát.
// Phần trước hiệu lệnh xe đứng yên (mô phỏng chưa chạy): StartCheck ghi lại thao tác; kết quả (PreStart) đưa vào SaSession,
// SaSession chấm lúc xe LĂN BÁNH (ngoái đầu / xi nhan sau hiệu lệnh mà trước lúc lăn bánh vẫn tính): thiếu ngoái đầu → đình
// chỉ (4.1); chưa từng bật xi nhan trái hoặc đi mà chưa tắt → −5 (3.2); không chỉnh gương → −5 (3.1).
// Thuần TypeScript, không phụ thuộc React / DOM.
import type { ControlCommand, Signal } from "./commands";

/** Kết quả các bước trước hiệu lệnh. enforce = false: đã bấm "Bỏ qua chuẩn bị" (Làm quen / Luyện tập) – không chấm. */
export interface PreStart {
  enforce: boolean;
  mirrors: boolean;
  lookedLeft: boolean;
  lookedRight: boolean;
  /** Xi nhan lúc có hiệu lệnh */
  signalAtGo: Signal;
}

export const SKIPPED_PRESTART: PreStart = { enforce: false, mirrors: true, lookedLeft: true, lookedRight: true, signalAtGo: "left" };

/** Thời gian của các bước (giây) */
export const PROCEDURE = {
  /** Thi thật: nổ máy xong bao lâu thì có hiệu lệnh (đủ thời gian ngoái hai bên + bật xi nhan) */
  signalDelayThi: 8,
  /** Luyện tập: có hiệu lệnh ngay khi làm đủ các bước (sau ít nhất ngần này giây), hoặc chậm nhất sau signalDelayMax */
  signalDelayMin: 1.5,
  signalDelayMax: 20,
};

/** Ghi thao tác lúc đứng chờ ở vạch xuất phát (trước hiệu lệnh). */
export class StartCheck {
  engineOn = false;
  lookedLeft = false;
  lookedRight = false;
  signal: Signal = "off";
  /** Giây kể từ lúc nổ máy */
  sinceEngine = 0;

  constructor(readonly mirrors: boolean) {}

  observe(c: ControlCommand, dt: number): void {
    if (c.engine && !this.engineOn) this.sinceEngine = 0;
    this.engineOn = c.engine;
    if (this.engineOn) this.sinceEngine += dt;
    // nổ máy, ngoái đầu, xi nhan: thứ tự nào cũng được (người dùng góp ý 22/10 – bắt đúng thứ tự là rườm rà)
    if (c.look === "left") this.lookedLeft = true;
    if (c.look === "right") this.lookedRight = true;
    this.signal = c.signal;
  }

  /** Đủ các bước để chờ hiệu lệnh: đã nổ máy, ngoái hai bên, đang bật xi nhan trái */
  get ready(): boolean {
    return this.engineOn && this.lookedLeft && this.lookedRight && this.signal === "left";
  }

  /** Đã tới lúc phát hiệu lệnh. Thi thật: sau signalDelayThi giây kể từ nổ máy, dù đã làm đủ hay chưa (thiếu thì bị chấm). */
  signalDue(strict: boolean): boolean {
    if (!this.engineOn) return false;
    if (strict) return this.sinceEngine >= PROCEDURE.signalDelayThi;
    return (this.ready && this.sinceEngine >= PROCEDURE.signalDelayMin) || this.sinceEngine >= PROCEDURE.signalDelayMax;
  }

  result(): PreStart {
    return { enforce: true, mirrors: this.mirrors, lookedLeft: this.lookedLeft, lookedRight: this.lookedRight, signalAtGo: this.signal };
  }
}
