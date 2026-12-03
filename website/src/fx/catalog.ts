// Danh mục ÂM THANH & HIỆU ỨNG dùng chung toàn web (thuần TypeScript – không React, không WebAudio).
//
// Quản trị đổi được trên /admin/am-thanh-hieu-ung (migration 066): tiếng của từng sự kiện, nhạc nền từng nơi, cài đặt
// cảnh báo / hiệu ứng. Danh sách MÃ ở đây phải khớp các hàm fx_*_ids() trong SQL (test supabase/tests/fxSettings.test.ts).
// Máy chủ chỉ đổi CÁCH TRÌNH BÀY (tiếng, chữ, màu, nhạc) – KHÔNG đổi kết quả đúng / sai, khoảng cách an toàn hay điểm số
// (những thứ đó nằm trong mô phỏng, có test riêng).
//
// Nguồn một tiếng (SoundSource):
//   "none"            – im lặng
//   "synth:<mã>"      – tiếng tạo bằng code (WebAudio, không cần tệp, không lo bản quyền) – xem SYNTH_PRESETS
//   "file:<mã>"       – tệp CC0 / phạm vi công cộng đi kèm web (public/audio/) – xem BUILTIN_SOUNDS (có ghi nguồn)
//   "asset:<uuid>"    – tệp quản trị tải lên kho site-audio (bắt buộc khai nguồn + giấy phép)

export type SoundSource = string;

export const SYNTH_PRESETS = [
  { id: "correct", name: "Ting – trả lời đúng" },
  { id: "wrong", name: "Bụp – trả lời sai" },
  { id: "tick", name: "Tít – đếm ngược" },
  { id: "go", name: "Tít dài – đèn xanh, xuất phát" },
  { id: "complete", name: "Hoàn thành (3 nốt đi lên)" },
  { id: "badge", name: "Lấp lánh – mở huy hiệu" },
  { id: "rankup", name: "Kèn nhỏ – lên hạng" },
  { id: "crash", name: "Phanh rít + va chạm" },
  { id: "near", name: "Hai tiếng bíp cảnh báo" },
  { id: "brake", name: "Phanh rít" },
  { id: "horn", name: "Còi (tổng hợp)" },
  { id: "bell", name: "Chuông (tổng hợp)" },
  { id: "tap", name: "Chạm nhẹ" },
  // tiếng LẶP (GĐ4 – tiếng đường phố trong cảnh 3D): phát liên tục, cao độ theo tốc độ xe
  { id: "amb-city", name: "(lặp) Tiếng phố nền" },
  { id: "engine-auto", name: "(lặp) Máy xe – tự chọn theo loại xe" },
  { id: "engine-electric", name: "(lặp) Máy xe điện rì rì" },
  { id: "engine-moto", name: "(lặp) Máy xe máy" },
  { id: "engine-car", name: "(lặp) Máy ô tô" },
  { id: "engine-truck", name: "(lặp) Máy xe tải gầm" },
  { id: "siren", name: "(lặp) Còi xe ưu tiên hai âm" },
] as const;
/** Tiếng tổng hợp dạng lặp (dùng cho tiếng máy xe / phố nền); phát ở sự kiện thường thì chỉ nghe thử 1,5 giây. */
export const LOOP_SYNTHS = new Set<string>(["amb-city", "engine-auto", "engine-electric", "engine-moto", "engine-car", "engine-truck", "siren"]);
export type SynthId = (typeof SYNTH_PRESETS)[number]["id"];

/** Tệp âm thanh đi kèm web – CHỈ CC0 / phạm vi công cộng, ghi nguồn đầy đủ (hiện ở trang /nguon). */
export const BUILTIN_SOUNDS = [
  {
    id: "horn-car",
    name: "Còi ô tô",
    file: "/audio/horn-car.mp3",
    author: "15HPanska_Ruttner_Jan – Freesound (cắt 2 tiếng còi, nén mp3)",
    license: "CC0 1.0",
    source: "https://freesound.org/people/15HPanska_Ruttner_Jan/sounds/461679/",
  },
  {
    id: "bell-bicycle",
    name: "Chuông xe đạp",
    file: "/audio/bell-bicycle.mp3",
    author: "marcolo91 – Freesound (nén mp3)",
    license: "CC0 1.0",
    source: "https://freesound.org/people/marcolo91/sounds/156064/",
  },
  {
    id: "bell-school",
    name: "Chuông trường",
    file: "/audio/bell-school.mp3",
    author: "ezwa – PDSounds, qua Wikimedia Commons (cắt khoảng lặng, nén mp3)",
    license: "Phạm vi công cộng (Public domain)",
    source: "https://commons.wikimedia.org/wiki/File:Old_school_bell_4.ogg",
  },
] as const;
export type BuiltinId = (typeof BUILTIN_SOUNDS)[number]["id"];

export type SoundGroup = "ui" | "alert" | "road";
export const SOUND_GROUPS: Record<SoundGroup, string> = {
  ui: "Giao diện (đúng / sai / đếm ngược / thành tích)",
  alert: "Cảnh báo nguy hiểm",
  road: "Tiếng đường phố",
};

export const SOUND_EVENTS = [
  { id: "ui.correct", group: "ui", name: "Trả lời đúng", src: "synth:correct", vol: 0.7 },
  { id: "ui.wrong", group: "ui", name: "Trả lời sai", src: "synth:wrong", vol: 0.6 },
  { id: "ui.tick", group: "ui", name: "Đếm ngược (đèn đỏ, đèn vàng)", src: "synth:tick", vol: 0.6 },
  { id: "ui.go", group: "ui", name: "Đèn xanh – xuất phát", src: "synth:go", vol: 0.7 },
  { id: "ui.complete", group: "ui", name: "Hoàn thành một lượt", src: "synth:complete", vol: 0.7 },
  { id: "ui.badge", group: "ui", name: "Mở khoá huy hiệu", src: "synth:badge", vol: 0.7 },
  { id: "ui.rankup", group: "ui", name: "Lên hạng", src: "synth:rankup", vol: 0.7 },
  { id: "alert.crash", group: "alert", name: "Va chạm", src: "synth:crash", vol: 0.8 },
  { id: "alert.near", group: "alert", name: "Suýt va chạm", src: "file:horn-car", vol: 0.6 },
  { id: "alert.brake", group: "alert", name: "Phanh gấp", src: "synth:brake", vol: 0.6 },
  { id: "road.horn", group: "road", name: "Còi xe", src: "file:horn-car", vol: 0.6 },
  { id: "road.bike_bell", group: "road", name: "Chuông xe đạp", src: "file:bell-bicycle", vol: 0.6 },
  { id: "road.school_bell", group: "road", name: "Chuông trường", src: "file:bell-school", vol: 0.5 },
  // GĐ4 – tiếng LẶP trong cảnh 3D (tình huống 60 giây, lái xe): có hướng trái / phải, to nhỏ theo khoảng cách
  { id: "road.ambience", group: "road", name: "Tiếng phố nền (lặp)", src: "synth:amb-city", vol: 0.35 },
  { id: "road.engine_me", group: "road", name: "Máy xe của em (lặp)", src: "synth:engine-auto", vol: 0.45 },
  { id: "road.engine_small", group: "road", name: "Xe máy / xe đạp điện khác (lặp)", src: "synth:engine-moto", vol: 0.4 },
  { id: "road.engine_car", group: "road", name: "Ô tô (lặp)", src: "synth:engine-car", vol: 0.45 },
  { id: "road.engine_truck", group: "road", name: "Xe tải, xe buýt, container (lặp)", src: "synth:engine-truck", vol: 0.6 },
  { id: "road.siren", group: "road", name: "Còi xe ưu tiên (lặp)", src: "synth:siren", vol: 0.5 },
] as const satisfies readonly { id: string; group: SoundGroup; name: string; src: SoundSource; vol: number }[];
export type SoundEventId = (typeof SOUND_EVENTS)[number]["id"];

/** Nơi phát nhạc nền. KHÔNG có chỗ nào trong lúc đang lái / đang làm bài – lúc đó chỉ nghe tiếng xe như ngoài đường. */
export const MUSIC_SLOTS = [
  { id: "home", name: "Trang chủ" },
  { id: "contest.lobby", name: "Thi đấu – sảnh chờ" },
  { id: "contest.result", name: "Thi đấu – công bố kết quả, bục vinh quang" },
  { id: "quick.lobby", name: "Chơi nhanh – sảnh chờ" },
  { id: "sahinh.lobby", name: "Sa hình A1 – sảnh chờ, phòng thi" },
  { id: "projector", name: "Màn hình máy chiếu" },
  { id: "game3d.intro", name: "Game 3D – phần mở đầu (Trái Đất → phố đi bộ Nguyễn Huệ)" },
] as const;
export type MusicSlotId = (typeof MUSIC_SLOTS)[number]["id"];

export interface SoundSetting {
  src: SoundSource;
  vol: number;
  on: boolean;
}
export interface MusicSetting {
  src: SoundSource;
  vol: number;
  loop: boolean;
  on: boolean;
}

/** Cài đặt cảnh báo & hiệu ứng (một bản cho cả web). Khoá / giới hạn khớp fx_settings_check trong SQL. */
export interface FxSettings {
  /** Học sinh bấm bắt đầu chơi / học thì tự bật tiếng (trừ khi chính học sinh đã tắt). */
  autoSoundOnActivity: boolean;
  /** Âm lượng chung 0–1. */
  master: number;
  /** Âm lượng nhạc nền 0–1 (nhân thêm với âm lượng từng bài). */
  music: number;
  /** Đếm ngược đèn tín hiệu trước khi chơi: 0 (không đếm) … 5 giây. */
  countdown: number;
  /** Thời gian hiện cảnh báo va chạm / suýt va chạm (ms). */
  alertMs: number;
  crashText: string;
  nearText: string;
  /** Rung điện thoại khi va chạm (nếu máy hỗ trợ). */
  vibrate: boolean;
  /** Rung khung hình khi va chạm (máy bật "giảm chuyển động" thì luôn tắt). */
  shake: boolean;
  /** Pháo giấy khi đúng / hoàn thành. */
  confetti: boolean;
  /** Hiện nút "Đọc to" (lời đọc tiếng Việt bằng giọng có sẵn trên máy). */
  voice: boolean;
  /** Tốc độ đọc 0,6–1,4 (1 = bình thường). */
  voiceRate: number;
}

export const FX_DEFAULTS: FxSettings = {
  autoSoundOnActivity: true,
  master: 0.8,
  music: 0.4,
  countdown: 3,
  alertMs: 1800,
  crashText: "Va chạm!",
  nearText: "Suýt va chạm!",
  vibrate: true,
  shake: true,
  confetti: true,
  voice: true,
  voiceRate: 0.95,
};

export const FX_LIMITS = { alertMs: [800, 4000], countdown: [0, 5], text: 40, voiceRate: [0.6, 1.4] } as const;

export const SOUND_IDS = new Set<string>(SOUND_EVENTS.map((e) => e.id));
export const MUSIC_IDS = new Set<string>(MUSIC_SLOTS.map((m) => m.id));
const SYNTH_IDS = new Set<string>(SYNTH_PRESETS.map((p) => p.id));
const BUILTIN_IDS = new Set<string>(BUILTIN_SOUNDS.map((b) => b.id));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Nguồn tiếng hợp lệ (asset: chỉ kiểm dạng – có tồn tại hay không do máy chủ trả danh sách tệp). */
export function validSource(src: unknown): src is SoundSource {
  if (typeof src !== "string") return false;
  if (src === "none") return true;
  const [kind, id] = [src.slice(0, src.indexOf(":")), src.slice(src.indexOf(":") + 1)];
  if (kind === "synth") return SYNTH_IDS.has(id);
  if (kind === "file") return BUILTIN_IDS.has(id);
  if (kind === "asset") return UUID.test(id);
  return false;
}

export function builtinById(id: string) {
  return BUILTIN_SOUNDS.find((b) => b.id === id) ?? null;
}

/** Số trong 0–1 (cùng quy tắc với máy chủ); ngoài giới hạn / sai kiểu → mặc định. */
const clamp01 = (v: unknown, d: number) => (typeof v === "number" && v >= 0 && v <= 1 ? v : d);

export function defaultSound(id: SoundEventId): SoundSetting {
  const e = SOUND_EVENTS.find((x) => x.id === id)!;
  return { src: e.src, vol: e.vol, on: true };
}

/** Gộp một dòng tiếng từ máy chủ với mặc định (ô sai dạng bị bỏ qua). */
export function mergeSound(id: SoundEventId, o: unknown): SoundSetting {
  const d = defaultSound(id);
  if (!o || typeof o !== "object") return d;
  const r = o as Partial<SoundSetting>;
  return { src: validSource(r.src) ? r.src : d.src, vol: clamp01(r.vol, d.vol), on: typeof r.on === "boolean" ? r.on : d.on };
}

export function defaultMusic(): MusicSetting {
  return { src: "none", vol: 0.6, loop: true, on: false };
}

export function mergeMusic(o: unknown): MusicSetting {
  const d = defaultMusic();
  if (!o || typeof o !== "object") return d;
  const r = o as Partial<MusicSetting>;
  return {
    src: validSource(r.src) ? r.src : d.src,
    vol: clamp01(r.vol, d.vol),
    loop: typeof r.loop === "boolean" ? r.loop : d.loop,
    on: typeof r.on === "boolean" ? r.on : d.on,
  };
}

/** Gộp cài đặt từ máy chủ với mặc định; giá trị ngoài giới hạn / sai kiểu bị bỏ qua. */
export function mergeSettings(o: unknown): FxSettings {
  const d = FX_DEFAULTS;
  if (!o || typeof o !== "object") return { ...d };
  const r = o as Record<string, unknown>;
  const bool = (k: keyof FxSettings) => (typeof r[k] === "boolean" ? (r[k] as boolean) : (d[k] as boolean));
  const int = (k: "countdown" | "alertMs") => {
    const v = r[k];
    const [lo, hi] = FX_LIMITS[k];
    return typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi ? v : d[k];
  };
  const text = (k: "crashText" | "nearText") => {
    const v = r[k];
    return typeof v === "string" && v.trim().length > 0 && v.length <= FX_LIMITS.text ? v.trim() : d[k];
  };
  return {
    autoSoundOnActivity: bool("autoSoundOnActivity"),
    master: clamp01(r.master, d.master),
    music: clamp01(r.music, d.music),
    countdown: int("countdown"),
    alertMs: int("alertMs"),
    crashText: text("crashText"),
    nearText: text("nearText"),
    vibrate: bool("vibrate"),
    shake: bool("shake"),
    confetti: bool("confetti"),
    voice: bool("voice"),
    voiceRate: typeof r.voiceRate === "number" && r.voiceRate >= FX_LIMITS.voiceRate[0] && r.voiceRate <= FX_LIMITS.voiceRate[1] ? r.voiceRate : d.voiceRate,
  };
}
