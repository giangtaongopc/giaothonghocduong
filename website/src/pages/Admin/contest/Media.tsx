// Hình & video của kho (đặc tả mục 6, 8.3, 11.9): tải lên (máy chủ làm sạch EXIF / SVG, lưu Cloudflare R2 riêng tư),
// nguồn của tệp (tự dựng / tự quay / mô phỏng chính thức), duyệt, xoá bản nháp chưa dùng.
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Search, Trash2, Upload } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { deleteMedia, listMedia, setStatus, updateMedia, uploadMedia, type BankMedia, type MediaPermission, type StatusResult } from "@/lib/contestApi";
import { matchesQuery } from "@/lib/text";
import { SOURCE_LABELS, STATUS_LABELS, type BankStatus, type MediaSource } from "@/contest/types";
import { isVideoFile, prepareImage, VIDEO_MAX, VIDEO_TARGET, videoDurationMs } from "@/contest/mediaPrep";
import { problemText } from "@/contest/problems";
import { useContestAccess } from "./ContestGate";
import { BulkResult, StatusActions } from "./Questions";
import { errText, field, Field, HistoryPanel, MediaThumb, StatusBadge, fieldBase } from "./shared";

const kb = (n: number | null) => (n === null ? "?" : n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`);

interface UploadLine {
  name: string;
  state: "wait" | "work" | "done" | "dup" | "error";
  text?: string;
}

function UploadForm({ onDone }: { onDone: () => Promise<void> }) {
  const [files, setFiles] = useState<File[]>([]);
  const [source, setSource] = useState<MediaSource>("drawn");
  const [privacy, setPrivacy] = useState(false);
  const [perm, setPerm] = useState<MediaPermission>({ document: "", issuer: "", date: "" });
  const [lines, setLines] = useState<UploadLine[]>([]);
  const [busy, setBusy] = useState(false);
  const needPerm = source === "official";
  const needPrivacy = source === "self_recorded";

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (needPrivacy && !privacy) return;
    setBusy(true);
    const out: UploadLine[] = files.map((f) => ({ name: f.name, state: "wait" }));
    setLines([...out]);
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      out[i] = { name: f.name, state: "work" };
      setLines([...out]);
      try {
        let blob: Blob = f;
        let name = f.name;
        let duration: number | undefined;
        if (isVideoFile(f)) {
          if (f.size > VIDEO_MAX) throw new ApiError("Video quá 4 MB – nén lại 480p (mục tiêu ≤ 3 MB).", "too_large");
          duration = await videoDurationMs(f);
        } else {
          ({ blob, name } = await prepareImage(f));
        }
        const title = f.name.replace(/\.[^.]+$/, "").slice(0, 120);
        const r = await uploadMedia(blob, name, {
          source,
          title: title.length >= 2 ? title : undefined,
          privacy_checked: needPrivacy ? privacy : undefined,
          permission: needPerm ? { ...perm, url: perm.url || undefined } : undefined,
          duration_ms: duration,
        });
        const big = r.media.kind === "video" && (r.media.bytes ?? 0) > VIDEO_TARGET ? " (lớn hơn 3 MB – nên nén thêm)" : "";
        out[i] = { name: f.name, state: r.duplicate ? "dup" : "done", text: r.duplicate ? "Tệp này đã có trong kho – dùng lại bản cũ." : `Đã lưu ${kb(r.media.bytes)}${big}.` };
      } catch (err) {
        out[i] = { name: f.name, state: "error", text: errText(err, "Không tải lên được.") };
      }
      setLines([...out]);
    }
    setBusy(false);
    setFiles([]);
    await onDone();
  }

  return (
    <form onSubmit={submit} className="card grid gap-4 p-4 md:p-5">
      <h3 className="text-lg">Tải hình / video lên</h3>
      <p className="text-sm text-muted">
        Nhận JPG, PNG, WebP, SVG (≤ 2 MB, SVG ≤ 300 KB) và MP4, WebM (≤ 4 MB, nên nén 480p ≤ 3 MB). Máy chủ tự xoá thông tin ẩn (EXIF, toạ độ GPS),
        từ chối SVG có mã chạy được. Không dùng hình / video tai nạn thật có thương tích.
      </p>
      <fieldset disabled={busy} className="grid gap-4 md:grid-cols-2">
        <Field label="Chọn tệp (chọn được nhiều tệp)">
          <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/svg+xml,video/mp4,video/webm" className={field + " py-2"} onChange={(e) => setFiles([...(e.target.files ?? [])])} />
        </Field>
        <Field label="Nguồn của tệp">
          <select className={field} value={source} onChange={(e) => setSource(e.target.value as MediaSource)}>
            {(Object.keys(SOURCE_LABELS) as MediaSource[]).map((s) => (
              <option key={s} value={s}>
                {SOURCE_LABELS[s]}
              </option>
            ))}
          </select>
        </Field>
        {needPrivacy && (
          <label className="flex items-start gap-2 rounded-2xl bg-primary-soft p-3 md:col-span-2">
            <input type="checkbox" className="mt-1 size-5" checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} required />
            <span>
              <b>Tôi xác nhận:</b> video đã làm mờ mặt người và biển số xe; được quay ở vị trí an toàn (không đứng giữa đường, không quay khi đang lái).
            </span>
          </label>
        )}
        {needPerm && (
          <div className="grid gap-3 rounded-2xl bg-primary-soft p-3 md:col-span-2 md:grid-cols-2">
            <p className="md:col-span-2">Video mô phỏng chính thức chỉ dùng khi có <b>văn bản cho phép</b>. Ghi thông tin văn bản:</p>
            <Field label="Số / tên văn bản cho phép">
              <input className={field} value={perm.document} onChange={(e) => setPerm({ ...perm, document: e.target.value })} required />
            </Field>
            <Field label="Cơ quan cho phép">
              <input className={field} value={perm.issuer} onChange={(e) => setPerm({ ...perm, issuer: e.target.value })} required />
            </Field>
            <Field label="Ngày văn bản">
              <input className={field} type="date" value={perm.date} onChange={(e) => setPerm({ ...perm, date: e.target.value })} required />
            </Field>
            <Field label="Đường dẫn (https://, nếu có)">
              <input className={field} type="url" value={perm.url ?? ""} onChange={(e) => setPerm({ ...perm, url: e.target.value })} />
            </Field>
          </div>
        )}
      </fieldset>
      <div>
        <Button type="submit" loading={busy} disabled={files.length === 0 || (needPrivacy && !privacy)}>
          <Upload className="size-5" aria-hidden /> Tải lên {files.length > 0 ? `${files.length} tệp` : ""}
        </Button>
      </div>
      {lines.length > 0 && (
        <ul className="grid gap-1 text-sm" aria-live="polite">
          {lines.map((l, i) => (
            <li key={i} className={l.state === "error" ? "text-danger-ink" : l.state === "done" ? "text-safe-ink" : ""}>
              <b>{l.name}</b>: {l.state === "wait" ? "chờ…" : l.state === "work" ? "đang xử lý…" : l.text}
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

function MediaCard({ m, picked, onPick, onChanged }: { m: BankMedia; picked: boolean; onPick: (v: boolean) => void; onChanged: (msg: string) => Promise<void> }) {
  const access = useContestAccess();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(m.title ?? "");
  const [privacy, setPrivacy] = useState(m.privacy_checked);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true);
    setError(null);
    try {
      await updateMedia(m.id, m.version, { title: title.trim() || null, privacy_checked: privacy });
      await onChanged("Đã lưu thông tin tệp.");
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    setBusy(true);
    setError(null);
    try {
      await deleteMedia(m.id);
      await onChanged("Đã xoá tệp.");
    } catch (e) {
      setError(errText(e));
      setBusy(false);
    }
  }

  return (
    <li className="card grid gap-2 p-3">
      <div className="flex items-start gap-3">
        <input type="checkbox" className="mt-1 size-5 shrink-0" aria-label={`Chọn ${m.title ?? m.path}`} checked={picked} onChange={(e) => onPick(e.target.checked)} />
        <MediaThumb media={{ id: m.id, kind: m.kind, storage: m.storage, path: m.path }} className="size-24" />
        <div className="grid min-w-0 flex-1 gap-1 text-sm">
          <p className="flex flex-wrap items-center gap-2">
            <StatusBadge status={m.status} />
            <span className="font-bold break-all">{m.title ?? m.path}</span>
          </p>
          <p className="text-muted">
            {m.kind === "video" ? "Video" : "Ảnh"} · {m.mime.replace(/^\w+\//, "").toUpperCase()} · {kb(m.bytes)}
            {m.width ? ` · ${m.width}×${m.height}` : ""}
            {m.duration_ms ? ` · ${(m.duration_ms / 1000).toFixed(1)} giây` : ""}
          </p>
          <p className="text-muted">
            {SOURCE_LABELS[m.source]} · dùng ở {m.used_by} mục · tải lên {new Date(m.created_at).toLocaleDateString("vi-VN")} {m.created_by_name ? `bởi ${m.created_by_name}` : ""}
          </p>
          {m.problems.length > 0 && <p className="text-danger-ink">{m.problems.map(problemText).join(" ")}</p>}
        </div>
        <button type="button" className="shrink-0 rounded-full px-3 py-2 text-sm font-bold underline" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? "Đóng" : "Chi tiết"}
        </button>
      </div>
      {open && (
        <div className="grid gap-3 border-t border-line pt-3">
          <fieldset disabled={busy || !access.can_bank} className="grid gap-3 md:grid-cols-2">
            <Field label="Tên hiển thị trong kho">
              <input className={field} value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            {m.source === "self_recorded" && (
              <label className="flex items-center gap-2 font-bold">
                <input type="checkbox" className="size-5" checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} /> Đã làm mờ mặt người, biển số; quay ở vị trí an toàn
              </label>
            )}
            {m.permission && (
              <p className="text-sm md:col-span-2">
                Văn bản cho phép: {m.permission.document} – {m.permission.issuer} ({m.permission.date})
              </p>
            )}
          </fieldset>
          {error && <Notice tone="danger">{error}</Notice>}
          {access.can_bank && (
            <div className="flex flex-wrap gap-2">
              <Button size="md" onClick={() => void save()} loading={busy}>
                Lưu thông tin
              </Button>
              {m.status !== "approved" && m.used_by === 0 && (
                <Button variant="secondary" onClick={() => void remove()} disabled={busy}>
                  <Trash2 className="size-4" aria-hidden /> Xoá tệp
                </Button>
              )}
            </div>
          )}
          <HistoryPanel entity="media" id={m.id} refreshKey={m.version} />
        </div>
      )}
    </li>
  );
}

export default function Media() {
  const access = useContestAccess();
  const [rows, setRows] = useState<BankMedia[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [kind, setKind] = useState("");
  const [status, setStatusFilter] = useState<BankStatus | "">("");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [results, setResults] = useState<StatusResult[] | null>(null);

  const reload = useCallback(async () => {
    try {
      setRows(await listMedia({ kind: kind || undefined, status: status || undefined }));
      setError(null);
    } catch (e) {
      setError(errText(e, "Không tải được danh sách tệp."));
    }
  }, [kind, status]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const shown = useMemo(() => (rows ?? []).filter((m) => matchesQuery(`${m.title ?? ""} ${m.path}`, query)), [rows, query]);

  async function bulk(s: BankStatus) {
    try {
      setResults(await setStatus("media", [...picked], s));
      setPicked(new Set());
      await reload();
    } catch (e) {
      setError(errText(e));
    }
  }

  return (
    <section className="grid gap-4" aria-label="Hình và video">
      {access.can_bank && <UploadForm onDone={reload} />}
      <div className="flex flex-wrap items-end gap-3">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Tìm tệp</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" className={`${field} pl-12`} placeholder="Tìm theo tên tệp…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <select className={`${fieldBase} w-auto`} value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Loại tệp">
          <option value="">Ảnh và video</option>
          <option value="image">Chỉ ảnh</option>
          <option value="video">Chỉ video</option>
        </select>
        <select className={`${fieldBase} w-auto`} value={status} onChange={(e) => setStatusFilter(e.target.value as BankStatus | "")} aria-label="Trạng thái">
          <option value="">Mọi trạng thái</option>
          {(Object.keys(STATUS_LABELS) as BankStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>
      {msg && <Notice tone="safe">{msg}</Notice>}
      {results && <BulkResult results={results} labelOf={(id) => rows?.find((r) => r.id === id)?.title ?? id} />}
      <StatusActions count={picked.size} onSet={(s) => void bulk(s)} />
      {error ? (
        <Notice tone="warn">{error}</Notice>
      ) : !rows ? (
        <Spinner />
      ) : shown.length === 0 ? (
        <p className="card p-6 text-center text-muted">Chưa có tệp nào.</p>
      ) : (
        <ul className="grid gap-2 lg:grid-cols-2">
          {shown.map((m) => (
            <MediaCard
              key={`${m.id}-${m.version}`}
              m={m}
              picked={picked.has(m.id)}
              onPick={(v) => {
                const next = new Set(picked);
                if (v) next.add(m.id);
                else next.delete(m.id);
                setPicked(next);
              }}
              onChanged={async (t) => {
                setMsg(t);
                await reload();
              }}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
