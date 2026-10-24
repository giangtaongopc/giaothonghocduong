// /admin/giao-dien-xe – GIAO DIỆN XE (migration 033; quyền "skins" + đăng nhập 2 lớp): đổi màu từng phần, biểu ngữ / chữ,
// bảng màu dòng xe nền của các xe 3D trên web. Sửa → xem trước 3D ngay trên máy này (chưa ai khác thấy) → Lưu nháp →
// Xuất bản (mọi người thấy). "Về mặc định" đưa xe về màu gốc. Kích thước xe không sửa được (điểm mù, va chạm, chấm thi).
import { useEffect, useMemo, useState } from "react";
import { Plus, RotateCcw, Save, Send, X } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { adminSkinPublish, adminSkins, adminSkinSaveDraft, type SkinRow } from "@/lib/skinsApi";
import { formatDateTime } from "@/lib/chart";
import { defaultSkin, mergeSkin, SKIN_GROUPS, SKIN_SPECS, skinSpec, type SkinGroup, type SkinId, type SkinValue } from "@/game/skins/specs";
import { clearSkinPreview, reloadSkins, setSkinPreview } from "@/game/skins/store";
import { errText, field, smallBtn } from "./contest/shared";
import { AdminHeader } from "./AdminLayout";
import { SkinPreview } from "./skins/SkinPreview";

const same = (a: SkinValue, b: SkinValue) => JSON.stringify(a) === JSON.stringify(b);

/** Có bản nháp chưa xuất bản (lưu nháp sau lần xuất bản gần nhất). */
function hasDraft(r: SkinRow | undefined): boolean {
  if (!r?.draft_updated_at) return false;
  return !r.published_at || r.draft_updated_at > r.published_at;
}

function status(r: SkinRow | undefined): { text: string; cls: string } {
  if (hasDraft(r)) return { text: "Có nháp chưa xuất bản", cls: "bg-primary-soft" };
  if (r?.published) return { text: "Đã đổi", cls: "bg-safe-soft text-safe-ink" };
  return { text: "Mặc định", cls: "bg-cream text-muted" };
}

export default function VehicleSkins() {
  const [rows, setRows] = useState<SkinRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [sel, setSel] = useState<SkinId>("container");
  // giá trị đang sửa gắn với mã xe – đổi xe thì dùng ngay giá trị của xe mới (không lẫn ô của xe cũ)
  const [edit, setEdit] = useState<{ id: SkinId; v: SkinValue } | null>(null);
  const [busy, setBusy] = useState(false);

  const byId = useMemo(() => new Map((rows ?? []).map((r) => [r.id, r])), [rows]);
  const row = byId.get(sel);
  const spec = skinSpec(sel);
  // giá trị đang lưu: nháp (nếu có) hoặc bản đang dùng hoặc mặc định
  const saved = useMemo(() => mergeSkin(sel, hasDraft(row) ? row?.draft : row?.published), [sel, row]);
  const live = useMemo(() => mergeSkin(sel, row?.published), [sel, row]);
  const val = edit?.id === sel ? edit.v : saved;
  const setVal = (f: SkinValue | ((v: SkinValue) => SkinValue)) => setEdit({ id: sel, v: typeof f === "function" ? f(val) : f });
  const dirty = !same(val, saved);

  const reload = () =>
    adminSkins()
      .then((r) => {
        setRows(r);
        setError(null);
      })
      .catch((e) => setError(errText(e)));
  useEffect(() => {
    void reload();
    return () => clearSkinPreview();
  }, []);
  // tải lại xong (vừa lưu / xuất bản) → khung sửa theo giá trị đang lưu
  useEffect(() => setEdit(null), [saved]);
  // xem trước trên máy này: mô hình 3D đọc giá trị đang sửa
  useEffect(() => {
    setSkinPreview(sel, val);
  }, [sel, val]);

  function choose(id: SkinId) {
    if (dirty && !window.confirm("Bỏ các thay đổi chưa lưu của xe đang sửa?")) return;
    setSkinPreview(sel, undefined);
    setMsg(null);
    setSel(id);
  }

  async function run(f: () => Promise<void>, ok: string) {
    setBusy(true);
    setMsg(null);
    setError(null);
    try {
      await f();
      setMsg(ok);
      await reload();
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  }
  const draftValue = () => (same(val, defaultSkin(sel)) ? null : val);
  const saveDraft = () => run(() => adminSkinSaveDraft(sel, draftValue()), "Đã lưu nháp – chưa ai khác thấy. Bấm Xuất bản để áp dụng cho mọi người.");
  const publish = () =>
    run(async () => {
      if (dirty || !hasDraft(row)) await adminSkinSaveDraft(sel, draftValue());
      await adminSkinPublish(sel);
      await reloadSkins();
    }, `Đã xuất bản giao diện “${spec.name}” – mọi người thấy ngay khi mở lại trang.`);

  const setColor = (k: string, c: string) => setVal((v) => ({ ...v, colors: { ...v.colors, [k]: c } }));
  const setText = (k: string, patch: Partial<SkinValue["texts"][string]>) => setVal((v) => ({ ...v, texts: { ...v.texts, [k]: { ...v.texts[k], ...patch } } }));

  return (
    <>
      <AdminHeader
        title="Giao diện xe"
        intro="Đổi màu, biểu ngữ, bảng màu của các xe 3D trên web. Sửa tới đâu xem trước tới đó (chỉ máy này thấy) → Lưu nháp → Xuất bản cho mọi người. Kích thước xe không đổi được vì gắn với vùng điểm mù, va chạm tình huống và chấm Sa hình."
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
      {rows === null && !error ? (
        <Spinner label="Đang tải…" />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
          {/* danh sách theo nhóm */}
          <nav aria-label="Danh sách giao diện xe" className="grid content-start gap-4">
            {(Object.keys(SKIN_GROUPS) as SkinGroup[]).map((g) => (
              <section key={g} className="grid gap-1">
                <h2 className="text-sm font-bold uppercase tracking-wide text-muted">{SKIN_GROUPS[g]}</h2>
                {SKIN_SPECS.filter((s) => s.group === g).map((s) => {
                  const st = status(byId.get(s.id));
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => choose(s.id)}
                      aria-current={sel === s.id}
                      className={`grid gap-0.5 rounded-xl border-2 px-3 py-2 text-left ${sel === s.id ? "border-ink bg-white" : "border-transparent hover:bg-white"}`}
                    >
                      <span className="font-bold">{s.name}</span>
                      <span className={`justify-self-start rounded-md px-1.5 text-xs font-bold ${st.cls}`}>{st.text}</span>
                    </button>
                  );
                })}
              </section>
            ))}
          </nav>

          <section className="grid content-start gap-4" aria-labelledby="skin-title">
            <div>
              <h2 id="skin-title" className="text-xl">
                {spec.name}
              </h2>
              <p className="text-sm text-muted">Xuất hiện ở: {spec.where}</p>
              {row?.published_at && (
                <p className="text-xs text-muted">
                  Xuất bản lần cuối {formatDateTime(row.published_at)}
                  {row.updated_by_name && ` · ${row.updated_by_name}`}
                </p>
              )}
            </div>

            <SkinPreview id={sel} />

            {spec.colors.length > 0 && (
              <fieldset className="card grid gap-3 p-4 sm:grid-cols-2">
                <legend className="px-1 font-bold">Màu từng phần</legend>
                {spec.colors.map((c) => (
                  <ColorField key={c.key} label={c.label} value={val.colors[c.key]} def={c.default} onChange={(v) => setColor(c.key, v)} />
                ))}
              </fieldset>
            )}

            {spec.texts.map((t) => (
              <fieldset key={t.key} className="card grid gap-3 p-4">
                <legend className="px-1 font-bold">{t.label}</legend>
                <label className="grid gap-1">
                  <span className="text-sm font-bold">Nội dung (tối đa {t.max} ký tự – chữ dài tự thu nhỏ cho vừa biển)</span>
                  <input className={field} value={val.texts[t.key].text} maxLength={t.max} onChange={(e) => setText(t.key, { text: e.target.value })} />
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <ColorField label="Màu nền" value={val.texts[t.key].bg} def={t.default.bg} onChange={(v) => setText(t.key, { bg: v })} />
                  <ColorField label="Màu chữ" value={val.texts[t.key].fg} def={t.default.fg} onChange={(v) => setText(t.key, { fg: v })} />
                </div>
              </fieldset>
            ))}

            {spec.palette && (
              <fieldset className="card grid gap-3 p-4">
                <legend className="px-1 font-bold">{spec.palette.label}</legend>
                <ul className="flex flex-wrap gap-2">
                  {val.palette.map((c, i) => (
                    <li key={i} className="flex items-center gap-1 rounded-xl border-2 border-line bg-white p-1">
                      <input
                        type="color"
                        value={c}
                        aria-label={`Màu ${i + 1}`}
                        className="size-9 cursor-pointer rounded-lg"
                        onChange={(e) => setVal((v) => ({ ...v, palette: v.palette.map((x, j) => (j === i ? e.target.value.toUpperCase() : x)) }))}
                      />
                      <button
                        type="button"
                        aria-label={`Bỏ màu ${i + 1}`}
                        disabled={val.palette.length <= 1}
                        className="rounded-md p-1 hover:bg-cream disabled:opacity-30"
                        onClick={() => setVal((v) => ({ ...v, palette: v.palette.filter((_, j) => j !== i) }))}
                      >
                        <X className="size-4" aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
                {val.palette.length < 16 && (
                  <button type="button" className={`${smallBtn} justify-self-start`} onClick={() => setVal((v) => ({ ...v, palette: [...v.palette, "#FFFFFF"] }))}>
                    <Plus className="size-4" aria-hidden /> Thêm màu
                  </button>
                )}
              </fieldset>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={() => void saveDraft()} loading={busy} disabled={!dirty} variant="secondary">
                <Save className="size-4" aria-hidden /> Lưu nháp
              </Button>
              <Button onClick={() => void publish()} loading={busy} disabled={!dirty && !hasDraft(row)}>
                <Send className="size-4" aria-hidden /> Xuất bản
              </Button>
              <Button variant="secondary" onClick={() => setVal(defaultSkin(sel))} disabled={same(val, defaultSkin(sel))}>
                <RotateCcw className="size-4" aria-hidden /> Về mặc định
              </Button>
              {!same(val, live) && (
                <button type="button" className={smallBtn} onClick={() => setVal(live)}>
                  Bỏ thay đổi (về bản đang dùng)
                </button>
              )}
              {dirty && <span className="text-sm font-bold text-muted">Có thay đổi chưa lưu</span>}
            </div>
          </section>
        </div>
      )}
    </>
  );
}

function ColorField({ label, value, def, onChange }: { label: string; value: string; def: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <div className="grid gap-1">
      <span className="text-sm font-bold">{label}</span>
      <div className="flex items-center gap-2">
        <input type="color" value={value} aria-label={label} onChange={(e) => onChange(e.target.value.toUpperCase())} className="size-11 shrink-0 cursor-pointer rounded-xl border-2 border-line" />
        <input
          className={`${field} font-mono uppercase`}
          value={text}
          maxLength={7}
          aria-label={`${label} (mã màu)`}
          onChange={(e) => {
            const t = e.target.value.toUpperCase();
            setText(t);
            if (/^#[0-9A-F]{6}$/.test(t)) onChange(t);
          }}
        />
        {value.toUpperCase() !== def.toUpperCase() && (
          <button type="button" className="shrink-0 text-xs font-bold underline underline-offset-2" onClick={() => onChange(def)}>
            Màu gốc
          </button>
        )}
      </div>
    </div>
  );
}
