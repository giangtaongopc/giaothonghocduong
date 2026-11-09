// Thư viện ảnh Hoạt động: tải lên (xử lý ngay trên máy: xoá EXIF/GPS, 3 cỡ webp), mô tả ảnh BẮT BUỘC, đánh dấu ảnh có học
// sinh + gắn giấy đồng ý, ảnh minh hoạ từ mạng phải ghi tác giả / trang gốc / giấy phép; sửa thông tin, xoá ảnh chưa dùng.
// Dùng làm trang riêng (mode "manage") hoặc cửa sổ chọn ảnh khi soạn bài / album / banner (mode "pick").
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus, Loader2, Search, Sparkles, Trash2, Users, X } from "lucide-react";
import { Button, Notice } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { rejectReason } from "../imagePipeline";
import { publicUrl, uploadActivityImage, type ActivityImageMeta } from "../mediaApi";
import { deleteMedia, listMedia, updateMedia, type Bootstrap, type MediaItem } from "../adminApi";
import { SAMPLE_IMAGES } from "./samples";
import { useBlurReview } from "../faces/BlurEditor";

/** Số khuôn mặt dò được trên máy (-1 = chưa dò được: thư viện chưa tải được, ảnh lỗi). */
async function facesIn(file: File): Promise<number> {
  try {
    const { detectFaces } = await import("../faces/detect");
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const k = Math.min(1, 1100 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close();
    return (await detectFaces(c)).length;
  } catch {
    return -1;
  }
}

const field = "w-full rounded-xl border border-line bg-white px-3 py-2";
const msg = (e: unknown) => (e instanceof ApiError || e instanceof Error ? e.message : "Có lỗi, thử lại sau.");

interface Uploading {
  key: string;
  name: string;
  url: string;
  progress: number;
  error?: string;
}

/** Mô tả tạm từ tên tệp (giống WordPress: tải lên ngay, sửa mô tả sau ở phần chi tiết ảnh). Máy chủ cần ≥ 10 ký tự, không có < >. */
export function autoAlt(name: string, now = new Date()): string {
  const base = name
    .replace(/\.[^.]+$/, "")
    .replace(/[_\-.+]+/g, " ")
    .replace(/[^\p{L}\p{N} ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200);
  const alt = base ? `Ảnh ${base}` : "";
  return alt.length >= 10 ? alt : `Ảnh hoạt động tải lên ngày ${now.toLocaleDateString("vi-VN")}`;
}

/** Nạp bộ ảnh minh hoạ có sẵn (đã chọn ảnh giấy phép tự do, không có mặt trẻ em; mỗi ảnh ghi đủ tác giả, nguồn, giấy phép). */
function SamplePack({ existing, onDone }: { existing: MediaItem[]; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const missing = SAMPLE_IMAGES.filter((s) => !existing.some((m) => m.credit_source === s.source));
  if (missing.length === 0) return null;
  const run = async () => {
    setBusy(true);
    setNote(null);
    let ok = 0;
    for (const s of missing) {
      try {
        const blob = await (await fetch(s.file)).blob();
        await uploadActivityImage(new File([blob], s.file.split("/").pop() ?? "anh.jpg", { type: blob.type }), {
          alt: s.alt,
          caption: s.caption,
          source: "sample",
          credit_author: s.author,
          credit_source: s.source,
          credit_license: s.license,
        });
        ok++;
      } catch (e) {
        setNote(msg(e));
      }
    }
    setBusy(false);
    setNote((n) => n ?? `Đã thêm ${ok} ảnh minh hoạ.`);
    onDone();
  };
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-cream p-3 text-sm">
      <Sparkles className="size-5 text-primary-dark" aria-hidden />
      <span className="flex-1">
        Có sẵn {missing.length} ảnh minh hoạ (giấy phép tự do, đã ghi tác giả – nguồn – giấy phép, không có mặt trẻ em) để dùng ngay.
      </span>
      <Button type="button" variant="secondary" loading={busy} onClick={() => void run()}>
        Thêm vào thư viện
      </Button>
      {note && <span className="w-full font-bold">{note}</span>}
    </div>
  );
}

function Details({ m, boot, onChanged, onClose }: { m: MediaItem; boot: Bootstrap; onChanged: () => void; onClose: () => void }) {
  const [f, setF] = useState({
    alt: m.alt ?? "",
    caption: m.caption ?? "",
    has_people: m.has_people,
    consent_id: m.consent_id ?? "",
    credit_author: m.credit_author ?? "",
    credit_source: m.credit_source ?? "",
    credit_license: m.credit_license ?? "",
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const save = async () => {
    setBusy(true);
    setErr(null);
    try {
      await updateMedia(m.id, {
        alt: f.alt.trim(),
        caption: f.caption.trim() || null,
        has_people: f.has_people,
        consent_id: f.has_people ? f.consent_id || null : null,
        ...(m.source === "sample" && boot.is_manager
          ? { credit_author: f.credit_author.trim(), credit_source: f.credit_source.trim(), credit_license: f.credit_license.trim() }
          : {}),
      });
      onChanged();
    } catch (e) {
      setErr(msg(e));
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    if (!window.confirm("Xoá hẳn ảnh này khỏi thư viện?")) return;
    setBusy(true);
    try {
      await deleteMedia(m.id);
      onChanged();
      onClose();
    } catch (e) {
      setErr(msg(e));
      setBusy(false);
    }
  };
  return (
    <aside className="grid content-start gap-2 rounded-2xl border border-line bg-white p-3 text-sm">
      <div className="flex items-start justify-between gap-2">
        <p className="font-bold">Thông tin ảnh</p>
        <button type="button" onClick={onClose} aria-label="Đóng" className="rounded-full p-1 hover:bg-cream">
          <X className="size-5" aria-hidden />
        </button>
      </div>
      {m.keys.md && <img src={publicUrl(m.keys.md)} alt={m.alt ?? ""} className="w-full rounded-xl" />}
      <p className="text-xs text-muted">
        {m.width}×{m.height} · {m.uploader ?? "—"} · {new Date(m.created_at).toLocaleDateString("vi-VN")} · đang dùng {m.used} chỗ
        {m.status !== "ready" && ` · ${m.status === "processing" ? "chưa tải xong" : "đang ẩn"}`}
      </p>
      <label className="grid gap-1">
        <span className="font-bold">Mô tả ảnh (bắt buộc)</span>
        <textarea className={field} rows={2} maxLength={300} value={f.alt} onChange={(e) => setF({ ...f, alt: e.target.value })} />
      </label>
      <label className="grid gap-1">
        <span className="font-bold">Chú thích</span>
        <input className={field} maxLength={300} value={f.caption} onChange={(e) => setF({ ...f, caption: e.target.value })} />
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" className="size-5" checked={f.has_people} onChange={(e) => setF({ ...f, has_people: e.target.checked })} /> Ảnh có học sinh /
        người
      </label>
      {f.has_people && (
        <select className={field} value={f.consent_id} onChange={(e) => setF({ ...f, consent_id: e.target.value })} aria-label="Giấy đồng ý">
          <option value="">– Chưa gắn giấy đồng ý (chưa đăng được) –</option>
          {boot.consents.map((c) => (
            <option key={c.id} value={c.id}>
              {c.event_name} · {c.school_name} {c.valid ? "" : "(hết hiệu lực)"}
            </option>
          ))}
        </select>
      )}
      {m.source === "sample" && (
        <div className="grid gap-1 rounded-xl bg-cream p-2">
          <p className="font-bold">Nguồn ảnh minh hoạ</p>
          {(["credit_author", "credit_source", "credit_license"] as const).map((k) => (
            <input
              key={k}
              className={field}
              disabled={!boot.is_manager}
              value={f[k]}
              placeholder={k === "credit_author" ? "Tác giả" : k === "credit_source" ? "Trang gốc https://…" : "Giấy phép"}
              onChange={(e) => setF({ ...f, [k]: e.target.value })}
            />
          ))}
        </div>
      )}
      {err && <Notice tone="warn">{err}</Notice>}
      <div className="flex flex-wrap gap-2">
        <Button type="button" loading={busy} onClick={() => void save()}>
          Lưu thông tin
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={busy || m.used > 0}
          onClick={() => void remove()}
          title={m.used > 0 ? "Ảnh đang được dùng" : undefined}
        >
          <Trash2 className="size-4" aria-hidden /> Xoá ảnh
        </Button>
      </div>
    </aside>
  );
}

export function MediaLibrary({ boot, mode, onPick }: { boot: Bootstrap; mode: "manage" | "pick"; onPick?: (m: MediaItem) => void }) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [ups, setUps] = useState<Uploading[]>([]);
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [sel, setSel] = useState<string | null>(null);
  const blurReview = useBlurReview();
  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await listMedia(q.trim() || undefined));
      setErr(null);
    } catch (e) {
      setErr(msg(e));
    } finally {
      setLoading(false);
    }
  }, [q]);
  useEffect(() => {
    const t = setTimeout(() => void load(), 250);
    return () => clearTimeout(t);
  }, [load]);
  const selected = useMemo(() => items.find((m) => m.id === sel) ?? null, [items, sel]);

  // Chọn / kéo thả ảnh → tải lên NGAY và vào thư viện (như WordPress). Ảnh được nén + xoá GPS trên máy trước khi gửi.
  // Mô tả tạm lấy từ tên tệp; ảnh có học sinh: bấm vào ảnh → bật "Ảnh có học sinh" + chọn giấy đồng ý (bắt buộc trước khi đăng).
  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files).slice(0, 30);
    const queue: Uploading[] = list.map((f, i) => ({
      key: `${Date.now()}-${i}-${f.name}`,
      name: f.name,
      url: URL.createObjectURL(f),
      progress: 0,
      error: rejectReason(f) ?? undefined,
    }));
    setUps((old) => [...queue, ...old]);
    let lastId: string | null = null;
    for (let i = 0; i < list.length; i++) {
      const u = queue[i];
      if (u.error) continue;
      const meta: ActivityImageMeta = { alt: autoAlt(list[i].name), source: "staff", has_people: false };
      try {
        // GĐ5: mặc định làm mờ khuôn mặt – dò trên máy; có mặt (hoặc không dò được) → mở khung chỉnh vùng mờ
        const faces = await facesIn(list[i]);
        const blur = faces === 0 ? [] : await blurReview.review(list[i], "Ảnh có giấy đồng ý của phụ huynh và học sinh thì có thể bấm “Bỏ hết vùng mờ”.");
        if (blur === null) {
          URL.revokeObjectURL(u.url);
          setUps((old) => old.filter((x) => x.key !== u.key));
          continue;
        }
        lastId = await uploadActivityImage(list[i], meta, (p) => setUps((old) => old.map((x) => (x.key === u.key ? { ...x, progress: p } : x))), blur);
        URL.revokeObjectURL(u.url);
        setUps((old) => old.filter((x) => x.key !== u.key));
      } catch (e) {
        setUps((old) => old.map((x) => (x.key === u.key ? { ...x, error: msg(e) } : x)));
      }
    }
    await load();
    // chọn ảnh khi soạn bài: tải 1 ảnh xong là chọn luôn ảnh đó
    if (lastId && list.length === 1) {
      if (mode === "pick") {
        const fresh = await listMedia().catch(() => []);
        const m = fresh.find((x) => x.id === lastId);
        if (m && m.status === "ready") onPick?.(m);
      } else setSel(lastId);
    }
  };

  return (
    <div className="grid gap-3">
      {blurReview.node}
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input className={`${field} pl-9`} placeholder="Tìm theo mô tả, chú thích…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          onChange={(e) => (void upload(e.target.files), (e.target.value = ""))}
        />
        <Button type="button" onClick={() => inputRef.current?.click()}>
          <ImagePlus className="size-5" aria-hidden /> Tải ảnh lên
        </Button>
      </div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          void upload(e.dataTransfer.files);
        }}
        className={`rounded-2xl border-2 border-dashed px-4 py-3 text-center text-sm text-muted ${drag ? "border-primary bg-primary-soft" : "border-line"}`}
      >
        Kéo thả ảnh vào đây hoặc bấm <b>Tải ảnh lên</b> – ảnh tự vào thư viện. JPG / PNG / WebP ≤ 10 MB, tự nén và xoá vị trí GPS. Ảnh có học sinh nhìn rõ mặt:
        bấm vào ảnh → đánh dấu <b>Ảnh có học sinh</b> và chọn giấy đồng ý trước khi đăng.
      </div>
      {ups.length > 0 && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
          {ups.map((u) => (
            <li key={u.key} className="relative overflow-hidden rounded-xl border border-line bg-white" title={u.name}>
              <img src={u.url} alt="" className={`aspect-square w-full object-cover ${u.error ? "opacity-40" : "opacity-70"}`} />
              {u.error ? (
                <span className="absolute inset-x-0 bottom-0 flex items-start justify-between gap-1 bg-danger-soft p-1 text-[11px] font-bold text-danger-ink">
                  {u.error}
                  <button type="button" aria-label="Bỏ" onClick={() => setUps((old) => old.filter((x) => x.key !== u.key))}>
                    <X className="size-3.5" aria-hidden />
                  </button>
                </span>
              ) : (
                <span className="absolute inset-x-2 bottom-2 h-1.5 overflow-hidden rounded-full bg-white/80">
                  <span className="block h-full bg-primary transition-all" style={{ width: `${Math.max(5, u.progress * 100)}%` }} />
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      {boot.is_manager && !loading && <SamplePack existing={items} onDone={() => void load()} />}
      {err && <Notice tone="warn">{err}</Notice>}
      <div className={`grid gap-3 ${selected && mode === "manage" ? "lg:grid-cols-[minmax(0,1fr)_320px]" : ""}`}>
        {loading ? (
          <p className="flex items-center gap-2 text-muted">
            <Loader2 className="size-5 animate-spin" aria-hidden /> Đang tải thư viện…
          </p>
        ) : items.length === 0 ? (
          <p className="rounded-2xl bg-cream p-6 text-center text-muted">Chưa có ảnh nào. Bấm “Tải ảnh lên”.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {items.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => (mode === "pick" ? m.status === "ready" && onPick?.(m) : setSel(m.id))}
                  className={`group relative block aspect-square w-full overflow-hidden rounded-xl border-2 bg-cream ${sel === m.id ? "border-primary" : "border-transparent"} ${
                    mode === "pick" && m.status !== "ready" ? "opacity-50" : ""
                  }`}
                  title={m.alt ?? ""}
                >
                  {m.keys.sm && <img src={publicUrl(m.keys.sm)} alt={m.alt ?? ""} loading="lazy" className="size-full object-cover" />}
                  <span className="absolute inset-x-0 bottom-0 flex flex-wrap gap-1 bg-gradient-to-t from-ink/80 to-transparent p-1 text-[11px] font-bold text-white">
                    {m.source === "sample" && <span className="rounded bg-info px-1">Minh hoạ</span>}
                    {m.has_people && (
                      <span className={`inline-flex items-center gap-0.5 rounded px-1 ${m.consent_id ? "bg-safe" : "bg-danger"}`}>
                        <Users className="size-3" aria-hidden /> {m.consent_id ? "Có đồng ý" : "Thiếu đồng ý"}
                      </span>
                    )}
                    {m.status !== "ready" && <span className="rounded bg-ink px-1">{m.status === "processing" ? "Chưa xong" : "Đang ẩn"}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {selected && mode === "manage" && <Details key={selected.id} m={selected} boot={boot} onChanged={() => void load()} onClose={() => setSel(null)} />}
      </div>
    </div>
  );
}

/** Cửa sổ chọn ảnh (dùng khi soạn bài / album / banner). */
export function MediaPicker({ boot, onPick, onClose }: { boot: Bootstrap; onPick: (m: MediaItem) => void; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-3" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Chọn ảnh"
        className="grid max-h-[90dvh] w-full max-w-5xl gap-3 overflow-y-auto rounded-3xl bg-[#f6f4ee] p-4"
      >
        <div className="flex items-center justify-between">
          <p className="text-xl font-extrabold">Chọn ảnh từ thư viện</p>
          <button type="button" onClick={onClose} aria-label="Đóng" className="rounded-full p-2 hover:bg-white">
            <X className="size-6" aria-hidden />
          </button>
        </div>
        <MediaLibrary boot={boot} mode="pick" onPick={onPick} />
      </div>
    </div>
  );
}
