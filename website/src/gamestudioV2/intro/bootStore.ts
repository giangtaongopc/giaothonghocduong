/**
 * Theo dõi tải THẬT cho màn mở đầu GameStudio V2 (thuần TS, không phụ thuộc React / Three – nằm trong gói nhẹ của màn mở đầu).
 *
 * - Mỗi tài nguyên là một mục: gói mã game, bản đồ, từng tệp GLB/ảnh/DRACO mà THREE.DefaultLoadingManager báo, bước dựng cảnh
 *   (biên dịch shader + khung hình đầu). Thanh tải = số mục đã xong / số mục đã biết – không có phần trăm giả.
 * - Các mục thiết yếu cho sảnh Nguyễn Huệ được khai báo trước (biết tổng ngay từ đầu, thanh không nhảy lùi).
 * - `handoff`: màn mở đầu giao camera cho cảnh 3D (tâm khung hình cuối + tỉ lệ m/điểm ảnh) để bay xuống liền mạch.
 */
export type BootState = "loading" | "done" | "failed";

export interface BootItem {
  id: string;
  label: string;
  state: BootState;
  /** thiết yếu: phải xong mới vào được sảnh */
  essential: boolean;
}

export interface BootSnapshot {
  items: readonly BootItem[];
  done: number;
  total: number;
  failed: number;
  /** mọi mục thiết yếu đã xong */
  ready: boolean;
}

export interface IntroHandoff {
  /** tâm khung hình cuối (toạ độ cảnh: x, z) */
  x: number;
  z: number;
  /** mét trên một điểm ảnh CSS ở khung hình cuối */
  metersPerPx: number;
  /** performance.now() lúc bắt đầu giao */
  at: number;
}

type Listener = () => void;

export function createBoot() {
  const items = new Map<string, BootItem>();
  const listeners = new Set<Listener>();
  let snap: BootSnapshot | null = null;
  const emit = () => {
    snap = null;
    listeners.forEach((l) => l());
  };
  const boot = {
    /** Khai báo mục (gọi lại với cùng id thì giữ trạng thái cũ, chỉ cập nhật nhãn / thiết yếu). */
    add(id: string, label: string, essential = true) {
      const old = items.get(id);
      items.set(id, { id, label, essential: old ? old.essential || essential : essential, state: old?.state ?? "loading" });
      emit();
    },
    done(id: string, label?: string) {
      const old = items.get(id);
      items.set(id, { id, label: label ?? old?.label ?? id, essential: old?.essential ?? false, state: "done" });
      emit();
    },
    fail(id: string, label?: string) {
      const old = items.get(id);
      items.set(id, { id, label: label ?? old?.label ?? id, essential: old?.essential ?? false, state: "failed" });
      emit();
    },
    /** Theo dõi một promise như một mục. */
    track<T>(id: string, label: string, p: Promise<T>, essential = true): Promise<T> {
      boot.add(id, label, essential);
      p.then(
        () => boot.done(id),
        () => boot.fail(id),
      );
      return p;
    },
    has(id: string) {
      return items.has(id);
    },
    snapshot(): BootSnapshot {
      if (snap) return snap;
      const list = [...items.values()];
      const done = list.filter((i) => i.state === "done").length;
      const failed = list.filter((i) => i.state === "failed").length;
      const ess = list.filter((i) => i.essential);
      snap = { items: list, done, total: list.length, failed, ready: ess.length > 0 && ess.every((i) => i.state === "done") };
      return snap;
    },
    subscribe(l: Listener) {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    /** giao camera cho cảnh 3D – CameraRig đọc mỗi khung hình */
    handoff: null as IntroHandoff | null,
    /** màn mở đầu đang che cảnh 3D (cảnh giữ camera trên cao, không chạy hoạt cảnh sảnh) */
    covering: false,
    reset() {
      items.clear();
      boot.handoff = null;
      boot.covering = false;
      emit();
    },
  };
  return boot;
}

export type Boot = ReturnType<typeof createBoot>;

/** Kho dùng chung giữa màn mở đầu (gói nhẹ) và cảnh game (gói nặng). */
export const gs2Boot = createBoot();

/** Chuẩn hoá đường dẫn tài nguyên (bỏ origin, query) để khớp mục khai báo trước với URL loader báo. */
export function assetKey(url: string): string {
  try {
    const u = new URL(url, "http://x");
    return u.pathname;
  } catch {
    return url.split("?")[0];
  }
}

/** Nhãn dễ hiểu cho tệp tài nguyên. */
export function assetLabel(url: string): string {
  const p = assetKey(url);
  if (/CHAR-STUDENT-MALE/.test(p)) return "Nhân vật nam sinh + chuyển động";
  if (/CHAR-STUDENT-FEMALE/.test(p)) return "Nhân vật nữ sinh + chuyển động";
  if (/VEH-BICYCLE/.test(p)) return "Xe đạp";
  if (/VEH-EBIKE/.test(p)) return "Xe đạp điện";
  if (/VEH-MOTO/.test(p)) return "Xe gắn máy";
  if (/CITY-BLD/.test(p)) return "Thư viện nhà phố";
  if (/draco/i.test(p)) return "Bộ giải nén mô hình";
  if (/nguyen-hue\.json$/.test(p)) return "Bản đồ phố đi bộ Nguyễn Huệ";
  const name = p.split("/").pop() ?? p;
  return `Tài nguyên ${name}`;
}
