// Thẻ "Bộ sự kiện" của trang Giao diện xe (migration 034): gom giao diện của nhiều xe theo dịp (Tháng ATGT, Khai
// giảng…), bật / tắt bằng tay – chỉ một bộ bật. Sửa bộ: tích xe muốn đổi, sửa màu / chữ, xem trước 3D cả bộ (chỉ máy này
// thấy) → Lưu bộ / Lưu và bật. Xe không tích giữ giao diện thường.
import { useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Power, PowerOff, Trash2 } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { adminThemeActivate, adminThemeDelete, adminThemes, adminThemeSave, type ThemeRow } from "@/lib/skinsApi";
import { formatDateTime } from "@/lib/chart";
import { mergeSkin, SKIN_SPECS, skinSpec, type SkinId, type SkinValue } from "@/game/skins/specs";
import { clearSkinPreview, getSkin, reloadSkins, setSkinPreview } from "@/game/skins/store";
import { errText, field, smallBtn } from "../contest/shared";
import { SkinFields, SkinList } from "./SkinFields";
import { SkinPreview } from "./SkinPreview";

type Skins = Partial<Record<SkinId, SkinValue>>;
interface Draft {
  id: string | null;
  name: string;
  note: string;
  skins: Skins;
}

export function ThemesPanel() {
  const [rows, setRows] = useState<ThemeRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);

  const reload = () =>
    adminThemes()
      .then((r) => {
        setRows(r);
        setError(null);
      })
      .catch((e) => setError(errText(e)));
  useEffect(() => {
    void reload();
    return () => clearSkinPreview();
  }, []);

  async function run(f: () => Promise<void>, ok: string) {
    setBusy(true);
    setMsg(null);
    setError(null);
    try {
      await f();
      setMsg(ok);
      await reload();
      await reloadSkins();
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  }

  function open(t: ThemeRow | null) {
    const skins: Skins = {};
    for (const [id, v] of Object.entries(t?.skins ?? {})) skins[id as SkinId] = mergeSkin(id as SkinId, v);
    setMsg(null);
    setDraft({ id: t?.id ?? null, name: t?.name ?? "", note: t?.note ?? "", skins });
  }
  function close() {
    clearSkinPreview();
    setDraft(null);
  }

  const active = rows?.find((t) => t.active);

  if (draft)
    return (
      <ThemeEditor
        draft={draft}
        setDraft={setDraft}
        busy={busy}
        error={error}
        onCancel={close}
        onSave={(andActivate) =>
          run(async () => {
            const id = await adminThemeSave(draft.id, draft.name, draft.note, draft.skins);
            if (andActivate) await adminThemeActivate(id);
            close();
          }, andActivate ? `Đã lưu và bật bộ “${draft.name}” – mọi người thấy ngay khi mở lại trang.` : `Đã lưu bộ “${draft.name}”.`)
        }
      />
    );

  return (
    <div className="grid gap-4">
      {error && <Notice tone="danger">{error}</Notice>}
      {msg && <Notice tone="safe">{msg}</Notice>}
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => open(null)} disabled={rows === null && !error}>
          <Plus className="size-4" aria-hidden /> Tạo bộ mới
        </Button>
        {active && (
          <Button variant="secondary" loading={busy} onClick={() => void run(() => adminThemeActivate(null), "Đã tắt bộ sự kiện – mọi xe về giao diện thường.")}>
            <PowerOff className="size-4" aria-hidden /> Tắt bộ đang bật
          </Button>
        )}
        <span className="text-sm text-muted">{active ? `Đang bật: “${active.name}”` : "Chưa bật bộ nào – web dùng giao diện thường."}</span>
      </div>
      {rows === null && !error ? (
        <Spinner label="Đang tải…" />
      ) : rows && rows.length === 0 ? (
        <p className="text-muted">Chưa có bộ nào. Ví dụ: “Tháng ATGT” đổi biểu ngữ container thành khẩu hiệu an toàn giao thông, xe buýt màu xanh.</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {rows?.map((t) => (
            <li key={t.id} className={`card grid gap-2 p-4 ${t.active ? "border-2 border-ink" : ""}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg">{t.name}</h3>
                {t.active && <span className="rounded-lg bg-safe-soft px-2 py-0.5 text-sm font-bold text-safe-ink">Đang bật</span>}
              </div>
              {t.note && <p className="text-sm">{t.note}</p>}
              <p className="text-sm text-muted">
                Đổi {Object.keys(t.skins).length} xe: {Object.keys(t.skins).map((id) => skinSpec(id as SkinId)?.name ?? id).join(", ") || "—"}
              </p>
              <p className="text-xs text-muted">
                Sửa {formatDateTime(t.updated_at)}
                {t.updated_by_name && ` · ${t.updated_by_name}`}
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" className={smallBtn} onClick={() => open(t)}>
                  <Pencil className="size-4" aria-hidden /> Sửa
                </button>
                {t.active ? (
                  <button type="button" className={smallBtn} disabled={busy} onClick={() => void run(() => adminThemeActivate(null), `Đã tắt bộ “${t.name}”.`)}>
                    <PowerOff className="size-4" aria-hidden /> Tắt
                  </button>
                ) : (
                  <button type="button" className={smallBtn} disabled={busy} onClick={() => void run(() => adminThemeActivate(t.id), `Đã bật bộ “${t.name}” – mọi người thấy ngay khi mở lại trang.`)}>
                    <Power className="size-4" aria-hidden /> Bật
                  </button>
                )}
                {!t.active && (
                  <button
                    type="button"
                    className={smallBtn}
                    disabled={busy}
                    onClick={() => {
                      if (window.confirm(`Xoá bộ “${t.name}”?`)) void run(() => adminThemeDelete(t.id), `Đã xoá bộ “${t.name}”.`);
                    }}
                  >
                    <Trash2 className="size-4" aria-hidden /> Xoá
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ThemeEditor({
  draft,
  setDraft,
  busy,
  error,
  onCancel,
  onSave,
}: {
  draft: Draft;
  setDraft: (f: (d: Draft | null) => Draft | null) => void;
  busy: boolean;
  error: string | null;
  onCancel: () => void;
  onSave: (andActivate: boolean) => Promise<void>;
}) {
  const [sel, setSel] = useState<SkinId>(() => (Object.keys(draft.skins)[0] as SkinId | undefined) ?? "container");
  const included = (id: SkinId) => id in draft.skins;
  const count = Object.keys(draft.skins).length;
  const nameOk = draft.name.trim().length >= 2;

  // xem trước cả bộ trên máy này: xe trong bộ dùng giá trị đang sửa
  const key = useMemo(() => JSON.stringify(draft.skins), [draft.skins]);
  useEffect(() => {
    clearSkinPreview();
    for (const [id, v] of Object.entries(draft.skins)) setSkinPreview(id as SkinId, v);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  function toggle(id: SkinId) {
    setDraft((d) => {
      if (!d) return d;
      const skins = { ...d.skins };
      if (id in skins) delete skins[id];
      else skins[id] = structuredClone(getSkin(id)); // bắt đầu từ giao diện đang dùng
      return { ...d, skins };
    });
    setSel(id);
  }

  const val = draft.skins[sel];
  return (
    <div className="grid gap-4">
      {error && <Notice tone="danger">{error}</Notice>}
      <div className="card grid gap-3 p-4 md:grid-cols-2">
        <label className="grid gap-1">
          <span className="font-bold">Tên bộ (2–60 ký tự)</span>
          <input className={field} value={draft.name} maxLength={60} placeholder="Ví dụ: Tháng an toàn giao thông" onChange={(e) => setDraft((d) => d && { ...d, name: e.target.value })} />
        </label>
        <label className="grid gap-1">
          <span className="font-bold">Ghi chú (không bắt buộc)</span>
          <input className={field} value={draft.note} maxLength={300} placeholder="Ví dụ: dùng từ 1/9 đến 30/9" onChange={(e) => setDraft((d) => d && { ...d, note: e.target.value })} />
        </label>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
        <SkinList
          sel={sel}
          onChoose={setSel}
          badge={(id) => (included(id) ? { text: "Đổi trong bộ", cls: "bg-primary-soft" } : null)}
          extra={(id) => <input type="checkbox" className="size-5 shrink-0" checked={included(id)} aria-label={`Đổi ${skinSpec(id).name} trong bộ`} onChange={() => toggle(id)} />}
        />
        <section className="grid content-start gap-4">
          <div>
            <h2 className="text-xl">{skinSpec(sel).name}</h2>
            <p className="text-sm text-muted">Xuất hiện ở: {skinSpec(sel).where}</p>
          </div>
          <SkinPreview id={sel} />
          {val ? (
            <>
              <SkinFields id={sel} val={val} setVal={(f) => setDraft((d) => d && { ...d, skins: { ...d.skins, [sel]: f(d.skins[sel] ?? val) } })} />
              <button type="button" className={`${smallBtn} justify-self-start`} onClick={() => toggle(sel)}>
                Bỏ xe này khỏi bộ (giữ giao diện thường)
              </button>
            </>
          ) : (
            <div className="card grid gap-2 p-4">
              <p>Xe này chưa đổi trong bộ – khi bật bộ, xe vẫn dùng giao diện thường.</p>
              <Button className="justify-self-start" variant="secondary" onClick={() => toggle(sel)}>
                <Plus className="size-4" aria-hidden /> Đổi xe này trong bộ
              </Button>
            </div>
          )}
        </section>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button loading={busy} disabled={!nameOk} variant="secondary" onClick={() => void onSave(false)}>
          Lưu bộ
        </Button>
        <Button loading={busy} disabled={!nameOk || count === 0} onClick={() => void onSave(true)}>
          Lưu và bật bộ này
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Huỷ
        </Button>
        <span className="text-sm text-muted">
          {count} / {SKIN_SPECS.length} xe đổi trong bộ{!nameOk && " · cần đặt tên bộ"}
        </span>
      </div>
    </div>
  );
}
