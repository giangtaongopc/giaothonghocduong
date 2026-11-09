// Thành phần dùng chung của trang quản trị Hoạt động: dữ liệu khởi tạo (quyền, danh mục, giấy đồng ý), cửa sổ, ô chọn ảnh,
// chọn câu hỏi nhanh / album, nhãn trạng thái.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { ImagePlus, Loader2, Search, X } from "lucide-react";
import { Badge } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { publicUrl } from "@/activity/mediaApi";
import { MediaPicker } from "@/activity/admin/MediaLibrary";
import { listAlbums, searchQuiz, type Bootstrap, type Keys, type MediaItem } from "@/activity/adminApi";

export const BootCtx = createContext<{ boot: Bootstrap; reload: () => Promise<void> } | null>(null);
export function useBoot() {
  const c = useContext(BootCtx);
  if (!c) throw new Error("useBoot ngoài ActivityAdmin");
  return c;
}

export const field = "w-full rounded-xl border border-line bg-white px-3 py-2";
export const errText = (e: unknown) => (e instanceof ApiError || e instanceof Error ? e.message : "Có lỗi, thử lại sau.");

const STATUS: Record<string, { label: string; tone: "info" | "warn" | "safe" | "danger" | null }> = {
  draft: { label: "Bản nháp", tone: null },
  pending: { label: "Chờ duyệt", tone: "warn" },
  scheduled: { label: "Hẹn giờ", tone: "info" },
  published: { label: "Đã đăng", tone: "safe" },
  archived: { label: "Lưu trữ", tone: null },
};
export function StatusBadge({ s }: { s: string }) {
  const v = STATUS[s] ?? { label: s, tone: null };
  if (!v.tone) return <span className="inline-flex items-center rounded-full bg-line px-2.5 py-0.5 text-sm font-bold text-muted">{v.label}</span>;
  return <Badge tone={v.tone}>{v.label}</Badge>;
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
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
        aria-label={title}
        className={`grid max-h-[92dvh] w-full gap-3 overflow-y-auto rounded-3xl bg-white p-5 ${wide ? "max-w-4xl" : "max-w-xl"}`}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-xl font-extrabold">{title}</p>
          <button type="button" onClick={onClose} aria-label="Đóng" className="rounded-full p-2 hover:bg-cream">
            <X className="size-6" aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Mở thư viện ảnh dạng hứa hẹn (dùng cho nút "Chèn ảnh" của trình soạn). */
export function usePicker() {
  const [state, setState] = useState<{ resolve: (m: MediaItem | null) => void } | null>(null);
  const { boot } = useBoot();
  const pick = () => new Promise<MediaItem | null>((resolve) => setState({ resolve }));
  const node = state ? (
    <MediaPicker
      boot={boot}
      onPick={(m) => {
        state.resolve(m);
        setState(null);
      }}
      onClose={() => {
        state.resolve(null);
        setState(null);
      }}
    />
  ) : null;
  return { pick, node };
}

/** Ô ảnh đại diện / ảnh bìa: hiện ảnh đã chọn, nút chọn / đổi / bỏ. */
export function ImageBox({
  label,
  hint,
  keys,
  onPick,
  onClear,
  ratio = "aspect-video",
}: {
  label: string;
  hint: string;
  keys: Keys | null;
  onPick: () => void;
  onClear: () => void;
  ratio?: string;
}) {
  return (
    <section className="grid gap-2 rounded-2xl border border-line bg-white p-3">
      <p className="font-bold">{label}</p>
      {keys?.md ? (
        <button type="button" onClick={onPick} className={`overflow-hidden rounded-xl ${ratio}`} title="Đổi ảnh">
          <img src={publicUrl(keys.md)} alt="" className="size-full object-cover" />
        </button>
      ) : (
        <button
          type="button"
          onClick={onPick}
          className={`grid place-items-center rounded-xl border-2 border-dashed border-line bg-cream text-sm font-bold text-muted ${ratio}`}
        >
          <span className="grid justify-items-center gap-1">
            <ImagePlus className="size-6" aria-hidden /> Chọn ảnh
          </span>
        </button>
      )}
      <p className="text-xs text-muted">{hint}</p>
      {keys && (
        <button type="button" onClick={onClear} className="justify-self-start text-sm font-bold text-danger-ink underline">
          Bỏ ảnh
        </button>
      )}
    </section>
  );
}

/** Chọn câu hỏi nhanh từ kho đề ĐÃ DUYỆT, có căn cứ. */
export function QuizPicker({ onPick, onClose }: { onPick: (id: string, prompt: string) => void; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<{ id: string; prompt: string }[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    const t = setTimeout(() => {
      searchQuiz(q.trim())
        .then((r) => (setRows(r), setErr(null)))
        .catch((e) => setErr(errText(e)));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);
  return (
    <Modal title="Chèn câu hỏi nhanh" onClose={onClose}>
      <p className="text-sm text-muted">Chỉ hiện câu đã được duyệt và có căn cứ pháp lý trong kho đề thi đấu (tình huống, hình an toàn).</p>
      <label className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
        <input className={`${field} pl-9`} placeholder="Tìm theo nội dung câu hỏi…" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
      </label>
      {err && <p className="text-danger-ink">{err}</p>}
      {!rows ? (
        <Loader2 className="size-5 animate-spin" aria-hidden />
      ) : rows.length === 0 ? (
        <p className="text-muted">Không có câu phù hợp.</p>
      ) : (
        <ul className="grid gap-2">
          {rows.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => onPick(r.id, r.prompt)} className="w-full rounded-xl border border-line p-3 text-left hover:border-primary">
                {r.prompt}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

export function AlbumPicker({ onPick, onClose }: { onPick: (id: string, title: string) => void; onClose: () => void }) {
  const [rows, setRows] = useState<{ id: string; title: string; status: string; items: number }[] | null>(null);
  useEffect(() => {
    listAlbums()
      .then(setRows)
      .catch(() => setRows([]));
  }, []);
  return (
    <Modal title="Chèn cụm ảnh từ album" onClose={onClose}>
      <p className="text-sm text-muted">Cụm ảnh chỉ hiện ra ngoài khi album đã được đăng.</p>
      {!rows ? (
        <Loader2 className="size-5 animate-spin" aria-hidden />
      ) : rows.length === 0 ? (
        <p className="text-muted">Chưa có album nào.</p>
      ) : (
        <ul className="grid gap-2">
          {rows.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                onClick={() => onPick(r.id, r.title)}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-line p-3 text-left hover:border-primary"
              >
                <span className="font-bold">{r.title}</span>
                <span className="text-sm text-muted">
                  {r.items} ảnh · <StatusBadge s={r.status} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
