// /admin/giao-dien-xe – GIAO DIỆN XE (migration 033; quyền "skins" + đăng nhập 2 lớp): đổi màu từng phần, biểu ngữ / chữ,
// bảng màu dòng xe nền của các xe 3D trên web. Sửa → xem trước 3D ngay trên máy này (chưa ai khác thấy) → Lưu nháp →
// Xuất bản (mọi người thấy). "Về mặc định" đưa xe về màu gốc. Kích thước xe không sửa được (điểm mù, va chạm, chấm thi).
import { useEffect, useMemo, useState } from "react";
import { RotateCcw, Save, Send } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { adminSkinPublish, adminSkins, adminSkinSaveDraft, type SkinRow } from "@/lib/skinsApi";
import { formatDateTime } from "@/lib/chart";
import { compactSkin, defaultSkin, mergeSkin, skinSpec, type SkinId, type SkinValue } from "@/game/skins/specs";
import { clearSkinPreview, reloadSkins, setSkinPreview } from "@/game/skins/store";
import { errText, smallBtn } from "./contest/shared";
import { AdminHeader } from "./AdminLayout";
import { SkinFields, SkinList } from "./skins/SkinFields";
import { SkinPreview } from "./skins/SkinPreview";
import { ThemesPanel } from "./skins/Themes";
import { AssetsPanel } from "./skins/Assets";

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
  const [tab, setTab] = useState<"thuong" | "su-kien" | "anh">("thuong");
  return (
    <>
      <AdminHeader
        title="Giao diện xe"
        intro="Đổi màu, biểu ngữ, bảng màu của các xe 3D trên web. Sửa tới đâu xem trước tới đó (chỉ máy này thấy). Giao diện thường: Lưu nháp → Xuất bản. Bộ sự kiện: gom nhiều xe theo dịp (Tháng ATGT, Khai giảng…), bật / tắt bằng tay. Kích thước xe không đổi được vì gắn với vùng điểm mù, va chạm tình huống và chấm Sa hình."
      />
      <div role="tablist" aria-label="Loại giao diện" className="mb-5 flex flex-wrap gap-2">
        {(
          [
            ["thuong", "Giao diện thường"],
            ["su-kien", "Bộ sự kiện"],
            ["anh", "Ảnh dán"],
          ] as const
        ).map(([k, label]) => (
          <Button key={k} role="tab" aria-selected={tab === k} variant={tab === k ? "primary" : "secondary"} onClick={() => setTab(k)}>
            {label}
          </Button>
        ))}
      </div>
      {tab === "thuong" ? <NormalSkins /> : tab === "su-kien" ? <ThemesPanel /> : <AssetsPanel />}
    </>
  );
}

/** Giao diện thường của từng xe: nháp → xuất bản. */
function NormalSkins() {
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
  const draftValue = () => (same(val, defaultSkin(sel)) ? null : compactSkin(sel, val));
  const saveDraft = () => run(() => adminSkinSaveDraft(sel, draftValue()), "Đã lưu nháp – chưa ai khác thấy. Bấm Xuất bản để áp dụng cho mọi người.");
  const publish = () =>
    run(async () => {
      if (dirty || !hasDraft(row)) await adminSkinSaveDraft(sel, draftValue());
      await adminSkinPublish(sel);
      await reloadSkins();
    }, `Đã xuất bản giao diện “${spec.name}” – mọi người thấy ngay khi mở lại trang.`);


  return (
    <>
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
          <SkinList sel={sel} onChoose={choose} badge={(id) => status(byId.get(id))} />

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

            <SkinFields id={sel} val={val} setVal={setVal} />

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
