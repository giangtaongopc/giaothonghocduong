// /admin/huy-hieu – SỬA HẠNG HUY HIỆU (migration 048; quyền "Điểm số" + đăng nhập 2 lớp): tên, mốc điểm, số bậc, biểu tượng,
// dòng chứng nhận, điều kiện kiến thức, 6 màu (thân, sáng, tối, viền, chữ, hào quang) – xem trước ngay huy hiệu thật (xoay +
// loé sáng). Kèm mức điểm thi mô phỏng Sa hình và hệ số điểm màn 3D. Máy chủ kiểm lại mọi trường.
import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api";
import {
  adminBadgeDelete,
  adminBadgeList,
  adminBadgePoints,
  adminBadgeSave,
  BADGE_ICONS,
  REQ_LABEL,
  stepLabel,
  type BadgeAdmin,
  type BadgeColors,
  type BadgeIcon,
  type BadgeTier,
  type ReqKey,
} from "@/lib/badgeApi";
import { BadgeIconGlyph, BadgeShield } from "@/badges/BadgeShield";
import { AdminHeader } from "./AdminLayout";
import { BadgeTopicsAdmin } from "./BadgeTopicsAdmin";

const COLOR_LABEL: Record<keyof BadgeColors, string> = {
  base: "Thân khiên",
  light: "Phần sáng",
  dark: "Phần tối, ruy băng",
  rim: "Viền kim loại, biểu tượng",
  text: "Chữ (tên, chứng nhận)",
  glow: "Hào quang, bóng",
};
const REQ_KEYS: ReqKey[] = ["lessons", "situations", "sa_pass", "sa_score", "topics3"];
const REQ_SHORT: Record<ReqKey, string> = {
  lessons: "Số bài Kiến thức đã học xong",
  situations: "Số tình huống 3D xử lý an toàn",
  sa_pass: "Số lần đạt thi mô phỏng Sa hình",
  sa_score: "Điểm thi Sa hình cao nhất (0–100)",
  topics3: "Số huy hiệu chủ đề đạt bậc 3",
};
const fmt = (n: number) => n.toLocaleString("vi-VN");
const blank = (): BadgeTier => ({
  code: "",
  sort: 99,
  name: "Hạng mới",
  min_points: 1000000,
  steps: 3,
  cert_text: "Chứng nhận …",
  req: {},
  icon: "shield",
  enabled: true,
  colors: { base: "#E5383B", light: "#FF9A9C", dark: "#7A0E10", rim: "#FFE1E1", text: "#FFFFFF", glow: "#FF7A7C" },
});

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="grid gap-1 text-sm font-bold">
      {label}
      {children}
      {hint && <span className="text-xs font-normal text-muted">{hint}</span>}
    </label>
  );
}
const input = "min-h-11 rounded-xl border border-line bg-white px-3 font-normal";

export default function AdminBadges() {
  const [data, setData] = useState<BadgeAdmin | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [cur, setCur] = useState<string | null>(null);
  const [form, setForm] = useState<BadgeTier | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [sample, setSample] = useState("Nguyễn Minh An");
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [pts, setPts] = useState<{ sa: BadgeAdmin["sa_points"]; mult: number } | null>(null);
  const [replay, setReplay] = useState(0);

  const load = useCallback(async () => {
    try {
      const d = await adminBadgeList();
      setData(d);
      setPts({ sa: d.sa_points, mult: d.level_points_mult });
      setError(null);
      return d;
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Không tải được.");
      return null;
    }
  }, []);
  useEffect(() => {
    void load().then((d) => {
      if (d?.tiers[0]) pick(d.tiers[0]);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function pick(t: BadgeTier) {
    setCur(t.code);
    setForm(structuredClone(t));
    setIsNew(false);
    setStep(1);
    setMsg(null);
    setReplay((r) => r + 1);
  }
  const set = <K extends keyof BadgeTier>(k: K, v: BadgeTier[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));
  const setColor = (k: keyof BadgeColors, v: string) => setForm((f) => (f ? { ...f, colors: { ...f.colors, [k]: v.toUpperCase() } } : f));
  const setReq = (k: ReqKey, v: string) =>
    setForm((f) => {
      if (!f) return f;
      const req = { ...f.req };
      if (v.trim() === "" || Number(v) <= 0) delete req[k];
      else req[k] = Math.round(Number(v));
      return { ...f, req };
    });
  const builtin = useMemo(() => new Set((data?.defaults ?? []).map((d) => d.code)), [data]);

  async function save() {
    if (!form) return;
    setBusy(true);
    setMsg(null);
    try {
      const { sort: _sort, ...body } = form; // eslint-disable-line @typescript-eslint/no-unused-vars
      await adminBadgeSave(body);
      const d = await load();
      const t = d?.tiers.find((x) => x.code === form.code);
      if (t) pick(t);
      setMsg("Đã lưu. Huy hiệu của học sinh đổi ngay; điểm tích lũy cập nhật trong vòng 5 phút.");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Không lưu được.");
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!form || !confirm(`Xoá hạng “${form.name}”?`)) return;
    setBusy(true);
    try {
      await adminBadgeDelete(form.code);
      const d = await load();
      if (d?.tiers[0]) pick(d.tiers[0]);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Không xoá được.");
    } finally {
      setBusy(false);
    }
  }
  async function savePoints() {
    if (!pts) return;
    setBusy(true);
    setMsg(null);
    try {
      await adminBadgePoints({ sa_points: pts.sa, level_points_mult: pts.mult });
      await load();
      setMsg("Đã lưu mức điểm. Điểm xếp hạng + tích lũy tính lại theo mức mới trong vòng 5 phút.");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Không lưu được.");
    } finally {
      setBusy(false);
    }
  }

  if (!data) return error ? <Notice tone="danger">{error}</Notice> : <Spinner />;
  const def = form ? data.defaults.find((d) => d.code === form.code) : undefined;

  return (
    <>
      <AdminHeader
        title="Huy hiệu"
        intro="Hạng theo tổng điểm tích lũy (không tụt). Học sinh lên hạng khi đủ mốc điểm VÀ đủ điều kiện kiến thức. Sửa xong bấm Lưu – xem trước ngay bên phải."
        actions={
          <Button
            variant="secondary"
            onClick={() => {
              setForm(blank());
              setCur(null);
              setIsNew(true);
              setReplay((r) => r + 1);
            }}
          >
            <Plus className="size-4" aria-hidden /> Thêm hạng
          </Button>
        }
      />
      {error && (
        <Notice tone="danger" className="mb-4">
          {error}
        </Notice>
      )}
      {msg && (
        <Notice tone="safe" className="mb-4">
          {msg}
        </Notice>
      )}

      <div className="grid gap-6 xl:grid-cols-[14rem_minmax(0,1fr)_20rem]">
        <ul className="flex gap-2 overflow-x-auto pb-1 xl:grid xl:content-start xl:overflow-visible" aria-label="Các hạng">
          {data.tiers.map((t) => (
            <li key={t.code} className="shrink-0">
              <button
                type="button"
                onClick={() => pick(t)}
                className={`flex min-h-12 w-full items-center gap-2 rounded-2xl border-2 px-3 text-left font-bold ${cur === t.code ? "border-ink bg-primary-soft" : "border-line bg-white"} ${t.enabled ? "" : "opacity-50"}`}
              >
                <span className="size-5 shrink-0 rounded-full border border-ink/20" style={{ background: t.colors.base }} aria-hidden />
                <span className="grid">
                  {t.name}
                  <span className="text-xs font-normal text-muted tabular-nums">
                    {fmt(t.min_points)} điểm{t.enabled ? "" : " · đang tắt"}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        {form && (
          <form
            className="card grid content-start gap-4 p-4 md:p-5"
            onSubmit={(e) => {
              e.preventDefault();
              void save();
            }}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Tên hạng">
                <input className={input} value={form.name} maxLength={40} onChange={(e) => set("name", e.target.value)} />
              </Field>
              <Field label="Mã hạng" hint={isNew ? "Chữ thường không dấu, số, dấu - (vd. sieu-sao). Không đổi được sau khi lưu." : "Không đổi được."}>
                <input className={input} value={form.code} disabled={!isNew} maxLength={30} onChange={(e) => set("code", e.target.value)} />
              </Field>
              <Field label="Mốc điểm tích lũy">
                <input
                  className={input}
                  type="number"
                  min={0}
                  step={1000}
                  value={form.min_points}
                  onChange={(e) => set("min_points", Math.max(0, Math.round(Number(e.target.value))))}
                />
              </Field>
              <Field label="Số bậc trong hạng" hint="3 bậc: III → II → I (chia đều khoảng điểm tới hạng kế).">
                <select className={input} value={form.steps} onChange={(e) => set("steps", Number(e.target.value))}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n === 1 ? "1 (không chia bậc)" : n}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Dòng chứng nhận (in trên huy hiệu)" hint={`${form.cert_text.length}/160 ký tự – trên huy hiệu hiện tối đa 3 dòng.`}>
              <textarea className={`${input} min-h-20 py-2`} maxLength={160} value={form.cert_text} onChange={(e) => set("cert_text", e.target.value)} />
            </Field>
            <fieldset className="grid gap-2">
              <legend className="mb-1 text-sm font-bold">Biểu tượng</legend>
              <span className="flex items-center gap-2">
                <BadgeIconGlyph icon={form.icon} size={28} />
                <select
                  className="min-h-11 rounded-xl border border-line bg-white px-3"
                  value={form.icon}
                  onChange={(e) => set("icon", e.target.value as BadgeIcon)}
                  aria-label="Biểu tượng"
                >
                  {BADGE_ICONS.map((ic) => (
                    <option key={ic.id} value={ic.id}>
                      {ic.name}
                    </option>
                  ))}
                </select>
              </span>
            </fieldset>
            <fieldset className="grid gap-2">
              <legend className="mb-1 text-sm font-bold">Màu</legend>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {(Object.keys(COLOR_LABEL) as (keyof BadgeColors)[]).map((k) => (
                  <label key={k} className="flex items-center gap-2 rounded-xl border border-line bg-white p-2 text-sm">
                    <input
                      type="color"
                      value={form.colors[k]}
                      onChange={(e) => setColor(k, e.target.value)}
                      className="size-10 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent"
                    />
                    <span className="grid">
                      <b>{COLOR_LABEL[k]}</b>
                      <span className="font-mono text-xs text-muted">{form.colors[k]}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="grid gap-2">
              <legend className="mb-1 text-sm font-bold">Điều kiện kiến thức (để trống = không yêu cầu)</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {REQ_KEYS.map((k) => (
                  <Field key={k} label={REQ_SHORT[k]}>
                    <input
                      className={input}
                      type="number"
                      min={0}
                      max={k === "sa_score" ? 100 : 1000}
                      value={form.req[k] ?? ""}
                      onChange={(e) => setReq(k, e.target.value)}
                    />
                  </Field>
                ))}
              </div>
              {Object.keys(form.req).length > 0 && (
                <p className="text-xs text-muted">
                  Học sinh thấy: {(Object.entries(form.req) as [ReqKey, number][]).map(([k, n]) => REQ_LABEL[k](n)).join(" · ")}
                </p>
              )}
            </fieldset>
            <label className="flex min-h-11 items-center gap-2 font-bold">
              <input type="checkbox" className="size-5" checked={form.enabled} onChange={(e) => set("enabled", e.target.checked)} /> Đang dùng
            </label>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={busy}>
                <Save className="size-4" aria-hidden /> Lưu
              </Button>
              {def && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setForm({ ...structuredClone(def), enabled: form.enabled });
                    setReplay((r) => r + 1);
                  }}
                >
                  <RotateCcw className="size-4" aria-hidden /> Khôi phục mặc định
                </Button>
              )}
              {!isNew && !builtin.has(form.code) && (
                <Button type="button" variant="secondary" onClick={() => void remove()} disabled={busy}>
                  <Trash2 className="size-4" aria-hidden /> Xoá hạng
                </Button>
              )}
            </div>
          </form>
        )}

        {form && (
          <aside className="grid content-start gap-3 xl:sticky xl:top-4">
            <div className="card grid justify-items-center gap-3 p-5">
              <p className="justify-self-start text-sm font-bold">Xem trước</p>
              <BadgeShield key={replay} tier={form} step={Math.min(step, form.steps)} player={sample} size={280} />
              <p className="text-xs text-muted">Bấm vào huy hiệu để xem lại hiệu ứng.</p>
            </div>
            <Field label="Tên mẫu trên huy hiệu">
              <input className={input} value={sample} maxLength={40} onChange={(e) => setSample(e.target.value)} />
            </Field>
            {form.steps > 1 && (
              <Field label="Xem bậc">
                <div className="flex gap-2">
                  {Array.from({ length: form.steps }, (_, i) => i + 1).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStep(s)}
                      className={`min-h-10 min-w-12 rounded-full border-2 px-3 font-bold ${step === s ? "border-ink bg-primary" : "border-line bg-white"}`}
                    >
                      {stepLabel(s, form.steps)}
                    </button>
                  ))}
                </div>
              </Field>
            )}
          </aside>
        )}
      </div>

      {pts && (
        <section className="card mt-8 grid gap-4 p-4 md:p-5" aria-labelledby="pts-h">
          <div>
            <h2 id="pts-h" className="text-lg">
              Mức điểm
            </h2>
            <p className="text-sm text-muted">
              Thi mô phỏng Sa hình A1 (cả bài, chế độ thi, chạy hết bài, đạt ≥ 80) – lấy lần cao nhất trong ngày, rớt không tính. Trần điểm mỗi ngày:{" "}
              {fmt(data.daily_cap)}.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {(
              [
                ["80", "Thi được 80 – 89"],
                ["90", "Thi được 90 – 94"],
                ["95", "Thi được 95 – 99"],
                ["100", "Thi được 100"],
              ] as const
            ).map(([k, l]) => (
              <Field key={k} label={l}>
                <input
                  className={input}
                  type="number"
                  min={0}
                  step={100}
                  value={pts.sa[k]}
                  onChange={(e) => setPts({ ...pts, sa: { ...pts.sa, [k]: Math.max(0, Math.round(Number(e.target.value))) } })}
                />
              </Field>
            ))}
            <Field label="Hệ số điểm màn 3D" hint="Điểm màn 0–100 × hệ số.">
              <input
                className={input}
                type="number"
                min={1}
                max={100}
                value={pts.mult}
                onChange={(e) => setPts({ ...pts, mult: Math.max(1, Math.round(Number(e.target.value))) })}
              />
            </Field>
          </div>
          <Button className="justify-self-start" onClick={() => void savePoints()} disabled={busy}>
            <Save className="size-4" aria-hidden /> Lưu mức điểm
          </Button>
        </section>
      )}

      <BadgeTopicsAdmin player={sample} />
    </>
  );
}
