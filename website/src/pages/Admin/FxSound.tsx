// /admin/am-thanh-hieu-ung – ÂM THANH & HIỆU ỨNG (migration 066; quyền "sound" + đăng nhập 2 lớp).
//   * Âm thanh sự kiện: chọn tiếng (tổng hợp / tệp CC0 đi kèm / tệp tải lên / im lặng), âm lượng, bật / tắt, nghe thử.
//   * Nhạc nền: từng nơi (trang chủ, sảnh thi đấu, kết quả, Chơi nhanh, Sa hình, máy chiếu) – không phát lúc đang lái / làm bài.
//   * Cảnh báo & hiệu ứng: tự bật tiếng khi bắt đầu chơi, âm lượng, đếm ngược, chữ + thời gian cảnh báo va chạm, rung…
//     Sửa tới đâu xem thử tới đó (chỉ máy này) → Lưu thì mọi người thấy.
//   * Thư viện tệp: tải tệp âm thanh lên kho site-audio, BẮT BUỘC khai tác giả + giấy phép + nguồn (tự hiện ở /nguon).
// Máy chủ chỉ đổi CÁCH TRÌNH BÀY – không đổi kết quả đúng / sai, khoảng cách an toàn, điểm số.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Pause, Play, RotateCcw, Save, Trash2, Upload } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { formatDateTime } from "@/lib/chart";
import {
  adminFx,
  adminFxDeleteAsset,
  adminFxSaveMusic,
  adminFxSaveSettings,
  adminFxSaveSound,
  adminFxUpdateAsset,
  adminFxUpload,
  audioPublicUrl,
  FX_LICENSES,
  type AssetMeta,
  type FxAdminData,
  type FxAssetRow,
  type FxLicense,
} from "@/lib/fxApi";
import {
  BUILTIN_SOUNDS,
  FX_DEFAULTS,
  FX_LIMITS,
  mergeMusic,
  mergeSettings,
  mergeSound,
  MUSIC_SLOTS,
  SOUND_EVENTS,
  SOUND_GROUPS,
  SYNTH_PRESETS,
  type FxSettings,
  type MusicSlotId,
  type SoundEventId,
  type SoundGroup,
  type SoundSource,
} from "@/fx/catalog";
import { playSource, sourceUrl } from "@/fx/sound";
import { reloadFx, setFxAssets, setFxPreview } from "@/fx/store";
import { Countdown } from "@/components/fx/Countdown";
import { DangerAlert } from "@/components/fx/DangerAlert";
import { TrafficLight } from "@/components/fx/TrafficLight";
import { ReadAloud } from "@/components/fx/ReadAloud";
import { SoundToggle } from "@/components/fx/SoundToggle";
import { errText, smallBtn } from "./contest/shared";
import { AdminHeader } from "./AdminLayout";

type Tab = "su-kien" | "nhac" | "canh-bao" | "tep";
const pct = (v: number) => `${Math.round(v * 100)}%`;

export default function FxSound() {
  const [tab, setTab] = useState<Tab>("su-kien");
  const [data, setData] = useState<FxAdminData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const d = await adminFx();
      setData(d);
      setError(null);
      const urls: Record<string, string> = {};
      for (const a of d.assets) {
        const u = audioPublicUrl(a.path);
        if (u) urls[a.id] = u;
      }
      setFxAssets(urls);
    } catch (e) {
      setError(errText(e, "Không tải được cài đặt âm thanh."));
    }
  };
  useEffect(() => {
    void load();
  }, []);

  /** Sau mỗi lần lưu: tải lại dữ liệu quản trị + bản đang dùng của web. */
  const saved = async () => {
    await load();
    await reloadFx();
  };

  return (
    <>
      <AdminHeader
        title="Âm thanh & hiệu ứng"
        intro="Đổi tiếng của từng sự kiện, nhạc nền từng nơi, cách hiện cảnh báo va chạm và đếm ngược đèn tín hiệu. Mới vào web luôn tắt tiếng; học sinh bấm bắt đầu chơi / học thì tự bật (trừ khi học sinh đã tự tắt). Ở đây chỉ đổi cách trình bày – kết quả đúng / sai, khoảng cách an toàn và điểm số do mô phỏng tính, không đổi được."
      />
      <div role="tablist" aria-label="Nhóm cài đặt" className="mb-5 flex flex-wrap gap-2">
        {(
          [
            ["su-kien", "Âm thanh sự kiện"],
            ["nhac", "Nhạc nền"],
            ["canh-bao", "Cảnh báo & hiệu ứng"],
            ["tep", "Thư viện tệp"],
          ] as const
        ).map(([k, label]) => (
          <Button key={k} role="tab" aria-selected={tab === k} variant={tab === k ? "primary" : "secondary"} onClick={() => setTab(k)}>
            {label}
          </Button>
        ))}
      </div>
      {error && (
        <Notice tone="danger" className="mb-4">
          {error}
        </Notice>
      )}
      {!data ? (
        !error && <Spinner label="Đang tải cài đặt âm thanh…" />
      ) : tab === "su-kien" ? (
        <SoundsPanel data={data} onSaved={saved} />
      ) : tab === "nhac" ? (
        <MusicPanel data={data} onSaved={saved} />
      ) : tab === "canh-bao" ? (
        <SettingsPanel data={data} onSaved={saved} />
      ) : (
        <AssetsPanel data={data} onSaved={saved} />
      )}
    </>
  );
}

// ---------------------------------------------------------------------------------------------------------------------

function SourceSelect({
  value,
  onChange,
  assets,
  music = false,
  label,
}: {
  value: SoundSource;
  onChange: (v: SoundSource) => void;
  assets: FxAssetRow[];
  music?: boolean;
  label: string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="min-h-11 w-full min-w-0 rounded-xl border-2 border-line bg-white px-2 text-sm"
    >
      <option value="none">{music ? "Không có nhạc" : "Im lặng"}</option>
      {!music && (
        <optgroup label="Tiếng tổng hợp (không cần tệp)">
          {SYNTH_PRESETS.map((p) => (
            <option key={p.id} value={`synth:${p.id}`}>
              {p.name}
            </option>
          ))}
        </optgroup>
      )}
      <optgroup label={music ? "Tệp đi kèm web (có giấy phép, ghi nguồn ở /nguon)" : "Tệp CC0 đi kèm web"}>
        {BUILTIN_SOUNDS.filter((b) => music || !("music" in b)).map((b) => (
          <option key={b.id} value={`file:${b.id}`}>
            {b.name}
          </option>
        ))}
      </optgroup>
      {assets.length > 0 && (
        <optgroup label="Tệp đã tải lên">
          {assets.map((a) => (
            <option key={a.id} value={`asset:${a.id}`}>
              {a.title}
            </option>
          ))}
        </optgroup>
      )}
    </select>
  );
}

function Volume({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <label className="flex min-h-11 items-center gap-2 text-sm">
      <span className="sr-only">{label}</span>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={Math.round(value * 100)}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
        className="w-28 accent-[#1F2A44]"
      />
      <span className="w-10 tabular-nums">{pct(value)}</span>
    </label>
  );
}

function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-bold">
      <input type="checkbox" className="size-5 accent-[#1F2A44]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {children}
    </label>
  );
}

function Changed({ at, by }: { at?: string; by?: string | null }) {
  if (!at) return <span className="rounded-full bg-cream px-2 py-0.5 text-xs font-bold text-muted">Mặc định</span>;
  return (
    <span className="rounded-full bg-safe-soft px-2 py-0.5 text-xs font-bold text-safe-ink">
      Đã đổi · {formatDateTime(at)}
      {by ? ` · ${by}` : ""}
    </span>
  );
}

// ---- Âm thanh sự kiện -----------------------------------------------------------------------------------------------

function SoundsPanel({ data, onSaved }: { data: FxAdminData; onSaved: () => Promise<void> }) {
  const groups = Object.keys(SOUND_GROUPS) as SoundGroup[];
  return (
    <div className="grid gap-6">
      <Notice>
        Bấm <b>Nghe thử</b> để nghe trên máy này (kể cả khi đang tắt tiếng). <b>Lưu</b> thì mọi người nghe thấy. Tiếng tổng hợp tạo bằng code nên không lo bản
        quyền; tệp đi kèm web đều là CC0 / phạm vi công cộng (ghi nguồn ở trang Nguồn).
      </Notice>
      {groups.map((g) => (
        <section key={g} className="card min-w-0 p-4 sm:p-5">
          <h2 className="mb-3 text-lg">{SOUND_GROUPS[g]}</h2>
          <ul className="grid gap-3">
            {SOUND_EVENTS.filter((e) => e.group === g).map((e) => (
              <SoundRow key={e.id} id={e.id} name={e.name} row={data.sounds.find((r) => r.id === e.id)} assets={data.assets} onSaved={onSaved} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function SoundRow({
  id,
  name,
  row,
  assets,
  onSaved,
}: {
  id: SoundEventId;
  name: string;
  row: FxAdminData["sounds"][number] | undefined;
  assets: FxAssetRow[];
  onSaved: () => Promise<void>;
}) {
  const start = useMemo(() => mergeSound(id, row ? { src: row.src, vol: row.vol, on: row.enabled } : null), [id, row]);
  const [v, setV] = useState(start);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => setV(start), [start]);
  const dirty = JSON.stringify(v) !== JSON.stringify(start);

  const run = async (f: () => Promise<void>) => {
    setBusy(true);
    setMsg(null);
    try {
      await f();
      await onSaved();
    } catch (e) {
      setMsg(errText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="grid gap-2 rounded-2xl border border-line p-3 lg:grid-cols-[minmax(10rem,14rem)_minmax(0,1fr)_auto] lg:items-center">
      <div className="min-w-0">
        <p className="font-bold">{name}</p>
        <Changed at={row?.updated_at} by={row?.updated_by_name} />
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
        <div className="min-w-0 flex-1 basis-56">
          <SourceSelect label={`Tiếng: ${name}`} value={v.src} onChange={(src) => setV({ ...v, src })} assets={assets} />
        </div>
        <Volume label={`Âm lượng: ${name}`} value={v.vol} onChange={(vol) => setV({ ...v, vol })} />
        <Check checked={v.on} onChange={(on) => setV({ ...v, on })}>
          Bật
        </Check>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={smallBtn} onClick={() => playSource(v.src, v.vol, true)} disabled={v.src === "none"}>
          <Play className="size-4" aria-hidden /> Nghe thử
        </button>
        <button type="button" className={smallBtn} disabled={!dirty || busy} onClick={() => run(() => adminFxSaveSound(id, v.src, v.vol, v.on))}>
          <Save className="size-4" aria-hidden /> Lưu
        </button>
        <button
          type="button"
          className={smallBtn}
          disabled={!row || busy}
          onClick={() => run(() => adminFxSaveSound(id, null, 0, true))}
          title="Về tiếng mặc định trong code"
        >
          <RotateCcw className="size-4" aria-hidden /> Mặc định
        </button>
      </div>
      {msg && <p className="text-sm font-bold text-danger-ink lg:col-span-3">{msg}</p>}
    </li>
  );
}

// ---- Nhạc nền -------------------------------------------------------------------------------------------------------

function MusicPanel({ data, onSaved }: { data: FxAdminData; onSaved: () => Promise<void> }) {
  const [playing, setPlaying] = useState<MusicSlotId | null>(null);
  const el = useRef<HTMLAudioElement | null>(null);
  const stop = () => {
    el.current?.pause();
    el.current = null;
    setPlaying(null);
  };
  useEffect(() => stop, []);
  const toggle = (slot: MusicSlotId, src: SoundSource, vol: number) => {
    if (playing === slot) return stop();
    stop();
    const url = sourceUrl(src);
    if (!url) return;
    const a = new Audio(url);
    a.volume = vol;
    a.onended = () => setPlaying(null);
    void a.play().catch(() => setPlaying(null));
    el.current = a;
    setPlaying(slot);
  };
  return (
    <div className="grid gap-4">
      <Notice>
        Nhạc chỉ phát ở sảnh chờ / trang chủ / màn kết quả – <b>không phát trong lúc đang lái hay đang làm bài</b> để học sinh tập lắng nghe tiếng xe như ngoài
        đường. Riêng Game 3D (thế giới mở) có nhạc nhỏ trong lúc chơi – có thể tắt ở mục “Game 3D – trong lúc chơi”. Ba mục Game 3D đã có bài mặc định đi kèm
        web. Học sinh tắt tiếng thì nhạc cũng tắt. Chưa có bài nào: tải bài (CC0 / tự sáng tác / có giấy phép) ở thẻ <b>Thư viện tệp</b> rồi chọn ở đây.
      </Notice>
      <ul className="grid gap-3">
        {MUSIC_SLOTS.map((s) => (
          <MusicRow
            key={s.id}
            id={s.id}
            name={s.name}
            row={data.music.find((r) => r.id === s.id)}
            assets={data.assets}
            onSaved={onSaved}
            playing={playing === s.id}
            onToggle={toggle}
          />
        ))}
      </ul>
    </div>
  );
}

function MusicRow({
  id,
  name,
  row,
  assets,
  onSaved,
  playing,
  onToggle,
}: {
  id: MusicSlotId;
  name: string;
  row: FxAdminData["music"][number] | undefined;
  assets: FxAssetRow[];
  onSaved: () => Promise<void>;
  playing: boolean;
  onToggle: (slot: MusicSlotId, src: SoundSource, vol: number) => void;
}) {
  const start = useMemo(() => mergeMusic(row ? { src: row.src, vol: row.vol, loop: row.loop, on: row.enabled } : null, id), [row, id]);
  const [v, setV] = useState(start);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => setV(start), [start]);
  const dirty = JSON.stringify(v) !== JSON.stringify(start);
  const run = async (f: () => Promise<void>) => {
    setBusy(true);
    setMsg(null);
    try {
      await f();
      await onSaved();
    } catch (e) {
      setMsg(errText(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <li className="card grid min-w-0 gap-2 p-4 lg:grid-cols-[minmax(10rem,14rem)_minmax(0,1fr)_auto] lg:items-center">
      <div className="min-w-0">
        <p className="font-bold">{name}</p>
        <Changed at={row?.updated_at} by={row?.updated_by_name} />
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
        <div className="min-w-0 flex-1 basis-56">
          <SourceSelect label={`Nhạc: ${name}`} music value={v.src} onChange={(src) => setV({ ...v, src, on: src !== "none" ? true : v.on })} assets={assets} />
        </div>
        <Volume label={`Âm lượng nhạc: ${name}`} value={v.vol} onChange={(vol) => setV({ ...v, vol })} />
        <Check checked={v.loop} onChange={(loop) => setV({ ...v, loop })}>
          Lặp lại
        </Check>
        <Check checked={v.on} onChange={(on) => setV({ ...v, on })}>
          Bật
        </Check>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={smallBtn} onClick={() => onToggle(id, v.src, v.vol)} disabled={v.src === "none"} aria-pressed={playing}>
          {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />} {playing ? "Dừng" : "Nghe thử"}
        </button>
        <button type="button" className={smallBtn} disabled={!dirty || busy} onClick={() => run(() => adminFxSaveMusic(id, v.src, v.vol, v.loop, v.on))}>
          <Save className="size-4" aria-hidden /> Lưu
        </button>
        <button type="button" className={smallBtn} disabled={!row || busy} onClick={() => run(() => adminFxSaveMusic(id, null, 0, true, true))}>
          <RotateCcw className="size-4" aria-hidden /> Mặc định
        </button>
      </div>
      {msg && <p className="text-sm font-bold text-danger-ink lg:col-span-3">{msg}</p>}
    </li>
  );
}

// ---- Cảnh báo & hiệu ứng --------------------------------------------------------------------------------------------

function SettingsPanel({ data, onSaved }: { data: FxAdminData; onSaved: () => Promise<void> }) {
  const start = useMemo(() => mergeSettings(data.settings?.value ?? null), [data.settings]);
  const [v, setV] = useState<FxSettings>(start);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [demo, setDemo] = useState<"countdown" | "crash" | "near" | null>(null);
  const [demoKey, setDemoKey] = useState(0);
  useEffect(() => setV(start), [start]);
  // xem thử ngay trên máy này
  useEffect(() => {
    setFxPreview({ settings: v });
  }, [v]);
  useEffect(() => () => setFxPreview(null), []);
  const dirty = JSON.stringify(v) !== JSON.stringify(start);
  const set = <K extends keyof FxSettings>(k: K, val: FxSettings[K]) => setV((o) => ({ ...o, [k]: val }));

  const save = async (value: FxSettings | null) => {
    setBusy(true);
    setMsg(null);
    try {
      // chỉ gửi các ô khác mặc định (gọn, sau này đổi mặc định trong code vẫn áp dụng cho ô chưa chỉnh)
      const diff = value ? Object.fromEntries(Object.entries(value).filter(([k, x]) => x !== FX_DEFAULTS[k as keyof FxSettings])) : null;
      await adminFxSaveSettings(diff && Object.keys(diff).length ? diff : null);
      await onSaved();
      setMsg({ ok: true, text: value ? "Đã lưu – mọi người thấy cài đặt mới." : "Đã khôi phục mặc định." });
    } catch (e) {
      setMsg({ ok: false, text: errText(e) });
    } finally {
      setBusy(false);
    }
  };
  const play = (d: "countdown" | "crash" | "near") => {
    setDemo(d);
    setDemoKey((k) => k + 1);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start">
      <section className="card grid min-w-0 gap-4 p-4 sm:p-5">
        <h2 className="text-lg">Tiếng</h2>
        <Check checked={v.autoSoundOnActivity} onChange={(x) => set("autoSoundOnActivity", x)}>
          Tự bật tiếng khi học sinh bấm bắt đầu chơi / học (trừ khi học sinh đã tự tắt)
        </Check>
        <div className="flex flex-wrap gap-6">
          <div>
            <p className="text-sm font-bold">Âm lượng chung</p>
            <Volume label="Âm lượng chung" value={v.master} onChange={(x) => set("master", x)} />
          </div>
          <div>
            <p className="text-sm font-bold">Âm lượng nhạc nền</p>
            <Volume label="Âm lượng nhạc nền" value={v.music} onChange={(x) => set("music", x)} />
          </div>
        </div>

        <h2 className="mt-2 text-lg">Đếm ngược đèn tín hiệu</h2>
        <label className="flex flex-wrap items-center gap-2 text-sm font-bold">
          Số giây trước khi chơi
          <select
            value={v.countdown}
            onChange={(e) => set("countdown", Number(e.target.value))}
            className="min-h-11 rounded-xl border-2 border-line bg-white px-2"
          >
            {Array.from({ length: FX_LIMITS.countdown[1] + 1 }, (_, i) => (
              <option key={i} value={i}>
                {i === 0 ? "Không đếm" : `${i} giây`}
              </option>
            ))}
          </select>
        </label>

        <h2 className="mt-2 text-lg">Cảnh báo va chạm</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-bold">
            Chữ khi va chạm
            <input
              value={v.crashText}
              maxLength={FX_LIMITS.text}
              onChange={(e) => set("crashText", e.target.value)}
              className="min-h-11 rounded-xl border-2 border-line px-3 font-normal"
            />
          </label>
          <label className="grid gap-1 text-sm font-bold">
            Chữ khi suýt va chạm
            <input
              value={v.nearText}
              maxLength={FX_LIMITS.text}
              onChange={(e) => set("nearText", e.target.value)}
              className="min-h-11 rounded-xl border-2 border-line px-3 font-normal"
            />
          </label>
        </div>
        <label className="grid gap-1 text-sm font-bold">
          Thời gian hiện cảnh báo: {(v.alertMs / 1000).toLocaleString("vi-VN")} giây
          <input
            type="range"
            min={FX_LIMITS.alertMs[0]}
            max={FX_LIMITS.alertMs[1]}
            step={100}
            value={v.alertMs}
            onChange={(e) => set("alertMs", Number(e.target.value))}
            className="max-w-sm accent-[#1F2A44]"
          />
        </label>
        <div className="flex flex-wrap gap-x-6">
          <Check checked={v.vibrate} onChange={(x) => set("vibrate", x)}>
            Rung điện thoại khi va chạm
          </Check>
          <Check checked={v.shake} onChange={(x) => set("shake", x)}>
            Rung khung hình khi va chạm
          </Check>
        </div>
        <p className="text-sm text-muted">
          Viền cảnh báo nhấp nháy 2 lần mỗi giây (dưới ngưỡng 3 lần/giây của chuẩn WCAG để tránh gây co giật). Máy bật “giảm chuyển động” thì viền đứng yên,
          không rung. Không dùng hình ảnh máu me.
        </p>

        <h2 className="mt-2 text-lg">Lời đọc tiếng Việt</h2>
        <Check checked={v.voice} onChange={(x) => set("voice", x)}>
          Hiện nút “Đọc to” ở tình huống, câu hỏi ôn tập / chơi nhanh tự luyện và bài kiến thức
        </Check>
        <label className="grid gap-1 text-sm font-bold">
          Tốc độ đọc: {v.voiceRate.toLocaleString("vi-VN")} {v.voiceRate === 1 ? "(bình thường)" : v.voiceRate < 1 ? "(chậm hơn)" : "(nhanh hơn)"}
          <input
            type="range"
            min={FX_LIMITS.voiceRate[0]}
            max={FX_LIMITS.voiceRate[1]}
            step={0.05}
            value={v.voiceRate}
            onChange={(e) => set("voiceRate", Math.round(Number(e.target.value) * 100) / 100)}
            className="max-w-sm accent-[#1F2A44]"
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <ReadAloud label="Nghe thử" text="Chào em, mình là bạn Bảo. Khi đi xe đạp, em nhớ đội mũ bảo hiểm và đi sát lề đường bên phải nhé." />
        </div>
        <p className="text-sm text-muted">
          Dùng giọng tiếng Việt có sẵn trên máy của học sinh (không tệp âm thanh, không bản quyền) – giọng mỗi máy có thể khác nhau; máy không có giọng tiếng
          Việt sẽ báo cho em biết. Chỉ đọc khi em bấm nút; phòng thi và phòng chơi nhiều máy không có nút này để tránh ồn. Cần đã chạy SQL 068 mới lưu được hai
          ô này.
        </p>

        <h2 className="mt-2 text-lg">Hiệu ứng khác</h2>
        <div className="flex flex-wrap gap-x-6">
          <Check checked={v.confetti} onChange={(x) => set("confetti", x)}>
            Pháo giấy khi đúng / hoàn thành
          </Check>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-line pt-4">
          <Button onClick={() => save(v)} disabled={!dirty || busy}>
            <Save className="size-5" aria-hidden /> Lưu cài đặt
          </Button>
          <Button variant="secondary" onClick={() => save(null)} disabled={busy || !data.settings}>
            <RotateCcw className="size-5" aria-hidden /> Khôi phục mặc định
          </Button>
        </div>
        {data.settings && (
          <p className="text-sm text-muted">
            Lưu lần cuối {formatDateTime(data.settings.updated_at)}
            {data.settings.updated_by_name ? ` bởi ${data.settings.updated_by_name}` : ""}.
          </p>
        )}
        {msg && <p className={`text-sm font-bold ${msg.ok ? "text-safe-ink" : "text-danger-ink"}`}>{msg.text}</p>}
      </section>

      <section className="card grid min-w-0 gap-3 p-4 sm:p-5 lg:sticky lg:top-24">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg">Xem thử</h2>
          <SoundToggle className="border-2 border-line" />
        </div>
        <p className="text-sm text-muted">Theo cài đặt đang sửa (chưa lưu cũng xem được). Bật nút loa bên phải để nghe cả tiếng – giống học sinh nghe.</p>
        <div className="relative grid aspect-video place-items-center overflow-hidden rounded-2xl bg-linear-to-b from-[#9ec9e8] to-[#5d6b80]">
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-[#3d4452]">
            <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-[repeating-linear-gradient(90deg,#fff_0_24px,transparent_24px_44px)]" />
          </div>
          {!demo && <TrafficLight lit="cycle" className="relative h-16 w-auto" />}
          {demo === "countdown" && <Countdown key={demoKey} onDone={() => setDemo(null)} caption="Chuẩn bị xuất phát" />}
          {demo === "crash" && (
            <DangerAlert key={demoKey} level="crash" detail="Xe tải rẽ phải, bạn đứng trong vùng tài xế không thấy" onDone={() => setDemo(null)} />
          )}
          {demo === "near" && <DangerAlert key={demoKey} level="near" detail="Thân xe chỉ cách 0,6 m" onDone={() => setDemo(null)} />}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={smallBtn} onClick={() => play("countdown")}>
            <Play className="size-4" aria-hidden /> Đếm ngược
          </button>
          <button type="button" className={smallBtn} onClick={() => play("crash")}>
            <Play className="size-4" aria-hidden /> Va chạm
          </button>
          <button type="button" className={smallBtn} onClick={() => play("near")}>
            <Play className="size-4" aria-hidden /> Suýt va chạm
          </button>
        </div>
      </section>
    </div>
  );
}

// ---- Thư viện tệp ---------------------------------------------------------------------------------------------------

const EMPTY_META: AssetMeta = { title: "", author: "", license: "CC0 1.0", source_url: "" };

function MetaFields({ meta, onChange, idPrefix }: { meta: AssetMeta; onChange: (m: AssetMeta) => void; idPrefix: string }) {
  const needSource = meta.license !== "Tự sáng tác / tự thu";
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="grid gap-1 text-sm font-bold" htmlFor={`${idPrefix}-title`}>
        Tên tệp (hiện cho quản trị + trang Nguồn)
        <input
          id={`${idPrefix}-title`}
          value={meta.title}
          maxLength={80}
          onChange={(e) => onChange({ ...meta, title: e.target.value })}
          className="min-h-11 rounded-xl border-2 border-line px-3 font-normal"
        />
      </label>
      <label className="grid gap-1 text-sm font-bold" htmlFor={`${idPrefix}-author`}>
        Tác giả
        <input
          id={`${idPrefix}-author`}
          value={meta.author}
          maxLength={120}
          onChange={(e) => onChange({ ...meta, author: e.target.value })}
          className="min-h-11 rounded-xl border-2 border-line px-3 font-normal"
        />
      </label>
      <label className="grid gap-1 text-sm font-bold" htmlFor={`${idPrefix}-license`}>
        Giấy phép
        <select
          id={`${idPrefix}-license`}
          value={meta.license}
          onChange={(e) => onChange({ ...meta, license: e.target.value as FxLicense })}
          className="min-h-11 rounded-xl border-2 border-line bg-white px-2 font-normal"
        >
          {FX_LICENSES.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm font-bold" htmlFor={`${idPrefix}-src`}>
        Đường dẫn nguồn {needSource ? "(bắt buộc)" : "(không bắt buộc)"}
        <input
          id={`${idPrefix}-src`}
          value={meta.source_url}
          inputMode="url"
          placeholder="https://…"
          maxLength={300}
          onChange={(e) => onChange({ ...meta, source_url: e.target.value })}
          className="min-h-11 rounded-xl border-2 border-line px-3 font-normal"
        />
      </label>
    </div>
  );
}

function AssetsPanel({ data, onSaved }: { data: FxAdminData; onSaved: () => Promise<void> }) {
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<AssetMeta>(EMPTY_META);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const ready = file && meta.title.trim() && meta.author.trim() && (meta.license === "Tự sáng tác / tự thu" || /^https:\/\/\S+$/.test(meta.source_url.trim()));

  const upload = async () => {
    if (!file) return;
    setBusy(true);
    setMsg(null);
    try {
      await adminFxUpload(file, { ...meta, title: meta.title.trim(), author: meta.author.trim(), source_url: meta.source_url.trim() });
      setFile(null);
      setMeta(EMPTY_META);
      if (input.current) input.current.value = "";
      await onSaved();
      setMsg({ ok: true, text: "Đã tải lên. Chọn tệp ở thẻ Âm thanh sự kiện hoặc Nhạc nền để dùng." });
    } catch (e) {
      setMsg({ ok: false, text: errText(e) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-5">
      <section className="card grid min-w-0 gap-4 p-4 sm:p-5">
        <h2 className="text-lg">Tải tệp âm thanh / nhạc</h2>
        <Notice>
          Chỉ dùng tệp <b>CC0 / phạm vi công cộng</b>, <b>tự sáng tác / tự thu</b>, hoặc có <b>giấy phép sử dụng</b> rõ ràng (CC BY thì phải ghi tác giả – web
          tự ghi ở trang Nguồn). Nguồn CC0 gợi ý: Freesound (lọc giấy phép “Creative Commons 0”), Wikimedia Commons (lọc CC0 / Public domain), OpenGameArt
          (CC0). MP3 / OGG / WebM / M4A, tối đa 3 MB – nên nén MP3 64–128 kbps cho nhẹ.
        </Notice>
        <label className="grid gap-1 text-sm font-bold">
          Chọn tệp
          <input
            ref={input}
            type="file"
            accept="audio/mpeg,audio/ogg,audio/webm,audio/mp4,audio/x-m4a,audio/aac,.mp3,.ogg,.webm,.m4a,.aac"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="min-h-11 font-normal"
          />
        </label>
        <MetaFields meta={meta} onChange={setMeta} idPrefix="moi" />
        <div>
          <Button onClick={upload} disabled={!ready || busy}>
            <Upload className="size-5" aria-hidden /> {busy ? "Đang tải lên…" : "Tải lên"}
          </Button>
        </div>
        {msg && <p className={`text-sm font-bold ${msg.ok ? "text-safe-ink" : "text-danger-ink"}`}>{msg.text}</p>}
      </section>

      <section className="card min-w-0 p-4 sm:p-5">
        <h2 className="mb-3 text-lg">Tệp đã tải lên ({data.assets.length})</h2>
        {data.assets.length === 0 ? (
          <p className="text-muted">Chưa có tệp nào. Web đang dùng tiếng tổng hợp + {BUILTIN_SOUNDS.length} tệp CC0 đi kèm.</p>
        ) : (
          <ul className="grid gap-3">
            {data.assets.map((a) => (
              <AssetRow key={a.id} a={a} onSaved={onSaved} />
            ))}
          </ul>
        )}
      </section>

      <section className="card min-w-0 p-4 sm:p-5">
        <h2 className="mb-3 text-lg">Tệp CC0 đi kèm web</h2>
        <ul className="grid gap-2">
          {BUILTIN_SOUNDS.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center gap-2">
              <button type="button" className={smallBtn} onClick={() => playSource(`file:${b.id}`, 0.7, true)}>
                <Play className="size-4" aria-hidden /> {b.name}
              </button>
              <span className="text-sm text-muted [overflow-wrap:anywhere]">
                {b.author} · {b.license} ·{" "}
                <a href={b.source} target="_blank" rel="noreferrer" className="underline">
                  nguồn
                </a>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function usedLabel(u: string): string {
  if (u.startsWith("music:")) return `Nhạc: ${MUSIC_SLOTS.find((m) => m.id === u.slice(6))?.name ?? u}`;
  return SOUND_EVENTS.find((e) => e.id === u)?.name ?? u;
}

function AssetRow({ a, onSaved }: { a: FxAssetRow; onSaved: () => Promise<void> }) {
  const start: AssetMeta = { title: a.title, author: a.author, license: a.license, source_url: a.source_url ?? "" };
  const [meta, setMeta] = useState(start);
  const [edit, setEdit] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const run = async (f: () => Promise<void>) => {
    setBusy(true);
    setMsg(null);
    try {
      await f();
      await onSaved();
      setEdit(false);
    } catch (e) {
      setMsg(errText(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <li className="grid gap-2 rounded-2xl border border-line p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="font-bold">{a.title}</p>
          <p className="text-sm text-muted [overflow-wrap:anywhere]">
            {a.author} · {a.license}
            {a.source_url && (
              <>
                {" · "}
                <a href={a.source_url} target="_blank" rel="noreferrer" className="underline">
                  nguồn
                </a>
              </>
            )}{" "}
            · {(a.bytes / 1024).toLocaleString("vi-VN", { maximumFractionDigits: 0 })} KB
            {a.duration_sec ? ` · ${Number(a.duration_sec).toLocaleString("vi-VN")} giây` : ""} · tải lên {formatDateTime(a.uploaded_at)}
            {a.uploaded_by_name ? ` bởi ${a.uploaded_by_name}` : ""}
          </p>
          <p className="text-sm">{a.used_by.length ? `Đang dùng: ${a.used_by.map(usedLabel).join(", ")}` : "Chưa dùng ở đâu"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={smallBtn} onClick={() => playSource(`asset:${a.id}`, 0.7, true)}>
            <Play className="size-4" aria-hidden /> Nghe thử
          </button>
          <button type="button" className={smallBtn} onClick={() => setEdit(!edit)} aria-expanded={edit}>
            Sửa thông tin
          </button>
          <button
            type="button"
            className={smallBtn}
            disabled={busy || a.used_by.length > 0}
            title={a.used_by.length ? "Đang được dùng – đổi sang tiếng khác trước" : undefined}
            onClick={() => {
              if (window.confirm(`Xoá tệp “${a.title}”? Không khôi phục được.`)) void run(() => adminFxDeleteAsset(a.id));
            }}
          >
            <Trash2 className="size-4" aria-hidden /> Xoá
          </button>
        </div>
      </div>
      {edit && (
        <div className="grid gap-3 border-t border-line pt-3">
          <MetaFields meta={meta} onChange={setMeta} idPrefix={`tep-${a.id}`} />
          <div>
            <button type="button" className={smallBtn} disabled={busy} onClick={() => run(() => adminFxUpdateAsset(a.id, meta))}>
              <Save className="size-4" aria-hidden /> Lưu thông tin
            </button>
          </div>
        </div>
      )}
      {msg && <p className="text-sm font-bold text-danger-ink">{msg}</p>}
    </li>
  );
}
