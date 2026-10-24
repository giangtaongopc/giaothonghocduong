// Kho ẢNH DÁN của trang Giao diện xe (migration 035 + Edge Function skin-media): tải ảnh (PNG / JPG / WebP ≤ 800 KB,
// ≤ 2048 px; máy chủ xoá EXIF / GPS) → CHỜ DUYỆT → quản trị khác (hoặc quản trị cao nhất) duyệt → chọn dán lên xe ở thẻ
// Giao diện thường / Bộ sự kiện. Ảnh đang dùng trên xe không xoá được.
import { useEffect, useState, useSyncExternalStore } from "react";
import { Check, Trash2, Upload, X } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { adminSkinAssets, decalPublicUrl, deleteSkinAsset, reviewSkinAsset, uploadSkinAsset, type SkinAsset } from "@/lib/skinsApi";
import { ApiError } from "@/lib/api";
import { formatDateTime } from "@/lib/chart";
import { setSkinAssets } from "@/game/skins/store";
import { errText, field, smallBtn } from "../contest/shared";

// ---- danh sách ảnh dùng chung giữa các thẻ (tải một lần, tải lại sau khi đổi) ----
let assets: SkinAsset[] | null = null;
let assetsError: string | null = null;
let ver = 0;
const subs = new Set<() => void>();
const emit = () => {
  ver++;
  subs.forEach((f) => f());
};

export async function refreshAssets(): Promise<void> {
  try {
    assets = await adminSkinAssets();
    assetsError = null;
    // ảnh đã duyệt: nạp đường dẫn để xem trước bản nháp dùng ảnh chưa xuất bản
    const urls: Record<string, string> = {};
    for (const a of assets) {
      const u = a.status === "approved" ? decalPublicUrl(a.path) : null;
      if (u) urls[a.id] = u;
    }
    setSkinAssets(urls);
  } catch (e) {
    assetsError = errText(e);
  }
  emit();
}

export function useAssets(): { list: SkinAsset[] | null; error: string | null } {
  useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => ver,
  );
  useEffect(() => {
    if (assets === null && assetsError === null) void refreshAssets();
  }, []);
  return { list: assets, error: assetsError };
}

const STATUS: Record<SkinAsset["status"], { text: string; cls: string }> = {
  pending: { text: "Chờ duyệt", cls: "bg-primary-soft" },
  approved: { text: "Đã duyệt", cls: "bg-safe-soft text-safe-ink" },
  rejected: { text: "Từ chối", cls: "bg-danger-soft text-danger-ink" },
};

export function AssetsPanel() {
  const { list, error } = useAssets();
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function run(f: () => Promise<void>, ok: string) {
    setBusy(true);
    setMsg(null);
    setErr(null);
    try {
      await f();
      setMsg(ok);
      await refreshAssets();
    } catch (e) {
      setErr(errText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-4">
      {(err || error) && <Notice tone="danger">{err ?? error}</Notice>}
      {msg && <Notice tone="safe">{msg}</Notice>}
      <form
        className="card grid gap-3 p-4 md:grid-cols-[1fr_1fr_auto] md:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          if (!file) return;
          void run(async () => {
            const r = await uploadSkinAsset(file, title);
            setFile(null);
            setTitle("");
            if (r.duplicate) throw new ApiError("Ảnh này đã có trong kho – dùng lại ảnh cũ.", "duplicate");
          }, "Đã tải ảnh lên – ảnh đang chờ duyệt. Một quản trị khác (hoặc quản trị cao nhất) duyệt xong mới dán lên xe được.");
        }}
      >
        <label className="grid gap-1">
          <span className="font-bold">Ảnh (PNG, JPG, WebP – tối đa 800 KB, 2048 × 2048)</span>
          <input type="file" accept="image/png,image/jpeg,image/webp" className={`${field} py-2`} onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        <label className="grid gap-1">
          <span className="font-bold">Tên ảnh (không bắt buộc)</span>
          <input className={field} value={title} maxLength={80} placeholder="Ví dụ: Logo THPT Long Mỹ" onChange={(e) => setTitle(e.target.value)} />
        </label>
        <Button type="submit" loading={busy} disabled={!file}>
          <Upload className="size-4" aria-hidden /> Tải lên
        </Button>
        <p className="text-sm text-muted md:col-span-3">
          Chỉ dùng ảnh trường / đơn vị được phép dùng (logo, khẩu hiệu an toàn giao thông). Không dùng ảnh có mặt học sinh, số điện thoại, quảng cáo không phù hợp. PNG nền trong suốt dán lên xe đẹp nhất.
        </p>
      </form>

      {list === null && !error ? (
        <Spinner label="Đang tải…" />
      ) : list && list.length === 0 ? (
        <p className="text-muted">Kho chưa có ảnh nào.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list?.map((a) => (
            <AssetCard key={a.id} a={a} busy={busy} run={run} />
          ))}
        </ul>
      )}
    </div>
  );
}

function AssetCard({ a, busy, run }: { a: SkinAsset; busy: boolean; run: (f: () => Promise<void>, ok: string) => Promise<void> }) {
  const [note, setNote] = useState("");
  const url = decalPublicUrl(a.path);
  const st = STATUS[a.status];
  const name = a.title ?? "Ảnh chưa đặt tên";
  return (
    <li className="card grid gap-2 p-3">
      <div className="grid h-32 place-items-center rounded-xl bg-[repeating-conic-gradient(#E5E7EB_0_25%,#FFFFFF_0_50%)] bg-[length:16px_16px]">
        {url && <img src={url} alt={name} className="max-h-28 max-w-full object-contain" loading="lazy" />}
      </div>
      <div className="flex items-start justify-between gap-2">
        <p className="font-bold">{name}</p>
        <span className={`shrink-0 rounded-md px-1.5 text-xs font-bold ${st.cls}`}>{st.text}</span>
      </div>
      <p className="text-xs text-muted">
        {a.width} × {a.height} · {Math.round(a.bytes / 1024)} KB · tải {formatDateTime(a.uploaded_at)}
        {a.uploaded_by_name && ` bởi ${a.uploaded_by_name}`}
        {a.reviewed_by_name && ` · ${a.status === "approved" ? "duyệt" : "xét"} bởi ${a.reviewed_by_name}`}
      </p>
      {a.note && <p className="text-xs">Ghi chú: {a.note}</p>}
      {a.status === "pending" &&
        (a.can_review ? (
          <div className="grid gap-1.5">
            <input className={`${field} min-h-10 text-sm`} value={note} maxLength={300} placeholder="Ghi chú khi từ chối (không bắt buộc)" onChange={(e) => setNote(e.target.value)} />
            <div className="flex flex-wrap gap-1.5">
              <button type="button" className={smallBtn} disabled={busy} onClick={() => void run(() => reviewSkinAsset(a.id, true, note), `Đã duyệt “${name}” – chọn dán lên xe ở thẻ Giao diện thường / Bộ sự kiện.`)}>
                <Check className="size-4" aria-hidden /> Duyệt
              </button>
              <button type="button" className={smallBtn} disabled={busy} onClick={() => void run(() => reviewSkinAsset(a.id, false, note), `Đã từ chối “${name}”.`)}>
                <X className="size-4" aria-hidden /> Từ chối
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted">Ảnh của bạn – nhờ quản trị khác (hoặc quản trị cao nhất) duyệt.</p>
        ))}
      <button
        type="button"
        className={`${smallBtn} justify-self-start`}
        disabled={busy}
        onClick={() => {
          if (window.confirm(`Xoá ảnh “${name}” khỏi kho?`)) void run(() => deleteSkinAsset(a.id), `Đã xoá “${name}”.`);
        }}
      >
        <Trash2 className="size-4" aria-hidden /> Xoá
      </button>
    </li>
  );
}
