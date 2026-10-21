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
  /** Có hiệu lệnh ngay khi làm đủ các bước (sau ít nhất signalDelayMin giây kể từ nổ máy); chưa đủ thì chậm nhất sau
   *  signalDelayThi (Thi thật – thiếu bước nào bị chấm bước đó) / signalDelayMax (Luyện tập) giây. Người dùng 22/10: chờ lâu quá */
  signalDelayThi: 10,
  signalDelayMin: 1.5,
  signalDelayMax: 20,
  /** Làm đủ bước rồi chờ ngần này giây mới có hiệu lệnh (như giám khảo ra lệnh – người dùng 22/10: bật xi nhan là có
   *  hiệu lệnh ngay thì đột ngột quá) */
  readyHoldSec: 2.5,
};

/** Ghi thao tác lúc đứng chờ ở vạch xuất phát (trước hiệu lệnh). */
export class StartCheck {
  engineOn = false;
  lookedLeft = false;
  lookedRight = false;
  signal: Signal = "off";
  /** Giây kể từ lúc nổ máy; giây đã làm đủ bước liên tục */
  sinceEngine = 0;
  readyFor = 0;

  constructor(readonly mirrors: boolean) {}

  observe(c: ControlCommand, dt: number): void {
    if (c.engine && !this.engineOn) this.sinceEngine = 0;
    this.engineOn = c.engine;
    if (this.engineOn) this.sinceEngine += dt;
    // nổ máy, ngoái đầu, xi nhan: thứ tự nào cũng được (người dùng góp ý 22/10 – bắt đúng thứ tự là rườm rà)
    if (c.look === "left") this.lookedLeft = true;
    if (c.look === "right") this.lookedRight = true;
    this.signal = c.signal;
    this.readyFor = this.ready ? this.readyFor + dt : 0;
  }

  /** Đủ các bước để chờ hiệu lệnh: đã nổ máy, ngoái hai bên, đang bật xi nhan trái */
  get ready(): boolean {
    return this.engineOn && this.lookedLeft && this.lookedRight && this.signal === "left";
  }

  /** Đã tới lúc phát hiệu lệnh: làm đủ bước thì ngay; chưa đủ thì chậm nhất signalDelayThi (Thi thật) / signalDelayMax giây. */
  signalDue(strict: boolean): boolean {
    if (!this.engineOn) return false;
    if (this.readyFor >= PROCEDURE.readyHoldSec && this.sinceEngine >= PROCEDURE.signalDelayMin) return true;
    return this.sinceEngine >= (strict ? PROCEDURE.signalDelayThi : PROCEDURE.signalDelayMax);
  }

  result(): PreStart {
    return { enforce: true, mirrors: this.mirrors, lookedLeft: this.lookedLeft, lookedRight: this.lookedRight, signalAtGo: this.signal };
  }
}
