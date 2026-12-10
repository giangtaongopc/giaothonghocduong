// Thành phần dùng chung của trang bộ đề thi đấu (giáo viên): cổng đăng nhập, dòng câu hỏi, chỉnh thời gian / điểm,
// khung chọn câu từ kho ĐÃ DUYỆT, xem trước.

import { useEffect, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Dices, Eye, GraduationCap, Image, Plus, Search, SlidersHorizontal, Trash2, TriangleAlert, Video, X } from "lucide-react";
import { LinkButton, Notice, Spinner } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { isDemoMode } from "@/lib/supabase";
import { isStaffRole } from "@/lib/api";
import {
  listApproved,
  previewApproved,
  randomQuestions,
  type ItemOverrides,
  type QuestionSummary,
  type SetItem,
  type SetPart,
  type TeacherTag,
} from "@/lib/contestSetsApi";
import { isRankKind, KIND_LABELS, PART_LABELS, type ItemPayload } from "@/contest/types";
import { PreviewPanel } from "@/contest/ui/PreviewPanel";
import { errText, field, fieldBase, smallBtn } from "@/pages/Admin/contest/shared";
import { useTx } from "@/i18n/tx";

export const DIFFICULTY_LABELS: Record<number, string> = { 1: "Dễ", 2: "Vừa", 3: "Khó" };

export function partTitle(part: SetPart): string {
  return part === 0 ? "Câu hỏi phụ (khi hai đội bằng điểm)" : PART_LABELS[part];
}

/** Đăng nhập + quyền giáo viên. Máy chủ vẫn tự kiểm tra lại trong từng hàm. */
export function StaffGate({ from, children }: { from: string; children: ReactNode }) {
  const tx = useTx("thiDauGv");
  const { user, profile, loading } = useAuth();
  if (isDemoMode) return <Notice tone="info">{tx("Chế độ demo: bộ đề thi đấu cần website kết nối máy chủ.")}</Notice>;
  if (loading) return <Spinner />;
  if (!user)
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-muted">{tx("Thầy cô đăng nhập bằng email để soạn bộ đề.")}</p>
        <LinkButton to={`/dang-nhap?tab=teacher&from=${encodeURIComponent(from)}`} variant="secondary">
          <GraduationCap className="size-5" aria-hidden /> {tx("Đăng nhập giáo viên")}
        </LinkButton>
      </div>
    );
  if (!isStaffRole(profile?.role))
    return <Notice tone="info">{tx("Tài khoản chưa có quyền giáo viên. Quản trị viên của trường sẽ cấp quyền sau khi xác minh.")}</Notice>;
  return <>{children}</>;
}

export function TagChips({ tags, labels, tone = "plain" }: { tags: readonly string[]; labels: Map<string, string>; tone?: "plain" | "match" }) {
  const tx = useTx("thiDauGv");
  if (tags.length === 0) return null;
  return (
    <span className="flex flex-wrap gap-1">
      {tags.map((t) => (
        <span key={t} className={`rounded-full px-2 py-0.5 text-xs font-bold ${tone === "match" ? "bg-safe-soft text-safe-ink" : "bg-cream text-ink"}`}>
          {tone === "match" ? tx("Khớp: ") : ""}
          {labels.get(t) ?? t}
        </span>
      ))}
    </span>
  );
}

function MediaIcon({ kind }: { kind: QuestionSummary["media_kind"] }) {
  const tx = useTx("thiDauGv");
  if (kind === "video") return <Video className="size-4 shrink-0" aria-label={tx("Có video")} />;
  if (kind === "image") return <Image className="size-4 shrink-0" aria-label={tx("Có hình")} />;
  return null;
}

/** Thông tin một câu (không có đáp án). */
export function QuestionLine({ q, labels }: { q: QuestionSummary; labels: Map<string, string> }) {
  const tx = useTx("thiDauGv");
  return (
    <div className="grid min-w-0 gap-1">
      <p className="line-clamp-2 font-bold">{q.prompt}</p>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
        <MediaIcon kind={q.media_kind} />
        <span>{tx(KIND_LABELS[q.kind])}</span>
        <span>· {tx(DIFFICULTY_LABELS[q.difficulty])}</span>
        {q.status !== "approved" && (
          <span className="inline-flex items-center gap-1 font-bold text-danger-ink">
            <TriangleAlert className="size-4" aria-hidden /> {tx("Đã ngừng dùng")}
          </span>
        )}
      </p>
      {q.basis_label && <p className="text-xs text-muted">{tx("Căn cứ: {basis}", { basis: q.basis_label })}</p>}
      <TagChips tags={q.tags} labels={labels} />
      {q.matched && q.matched.length > 0 && <TagChips tags={q.matched} labels={labels} tone="match" />}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Chỉnh thời gian / điểm (để trống = theo kho)
// ---------------------------------------------------------------------------------------------------------------
function NumberBox({
  label,
  value,
  placeholder,
  min,
  max,
  onChange,
  unit,
}: {
  label: string;
  value: number | null;
  placeholder: number | null;
  min: number;
  max: number;
  unit: string;
  onChange: (v: number | null) => void;
}) {
  return (
    <label className="grid gap-1 text-sm font-bold">
      {label}
      <span className="flex items-center gap-2">
        <input
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          className={`${fieldBase} w-24`}
          value={value ?? ""}
          placeholder={placeholder === null ? "" : String(placeholder)}
          onChange={(e) => {
            const n = e.target.value === "" ? null : Math.round(Number(e.target.value));
            onChange(n === null || Number.isNaN(n) ? null : n);
          }}
        />
        <span className="font-normal text-muted">{unit}</span>
      </span>
    </label>
  );
}

export function OverrideEditor({ item, onChange }: { item: SetItem; onChange: (patch: Partial<ItemOverrides>) => void }) {
  const tx = useTx("thiDauGv");
  const q = item.question;
  const rank = isRankKind(q.kind);
  return (
    <div className="grid gap-3 rounded-2xl bg-cream/60 p-3">
      <p className="text-sm text-muted">
        {q.kind === "sign_puzzle"
          ? tx("Để trống = theo kho (số mờ). Chỉ chỉnh được thời gian, điểm, cách mở mảnh – nội dung và căn cứ giữ nguyên theo kho.")
          : tx("Để trống = theo kho (số mờ). Chỉ chỉnh được thời gian, điểm – nội dung và căn cứ giữ nguyên theo kho.")}
      </p>
      <div className="flex flex-wrap gap-4">
        <NumberBox
          label={tx("Đọc đề")}
          unit={tx("giây")}
          min={0}
          max={120}
          value={item.read_sec}
          placeholder={q.read_sec}
          onChange={(v) => onChange({ read_sec: v })}
        />
        <NumberBox
          label={tx("Trả lời")}
          unit={tx("giây")}
          min={5}
          max={180}
          value={item.answer_sec}
          placeholder={q.answer_sec}
          onChange={(v) => onChange({ answer_sec: v })}
        />
        <NumberBox
          label={tx("Điểm tối đa")}
          unit={tx("điểm")}
          min={10}
          max={1000}
          value={item.max_points}
          placeholder={q.max_points}
          onChange={(v) => onChange({ max_points: v })}
        />
        {!rank && (
          <NumberBox
            label={tx("Điểm sàn khi đúng")}
            unit={tx("điểm")}
            min={0}
            max={1000}
            value={item.min_points}
            placeholder={q.min_points}
            onChange={(v) => onChange({ min_points: v })}
          />
        )}
        {q.kind === "sign_puzzle" && (
          <NumberBox
            label={tx("Mở thêm 1 mảnh mỗi")}
            unit={tx("giây")}
            min={3}
            max={60}
            value={item.piece_sec}
            placeholder={q.piece_sec}
            onChange={(v) => onChange({ piece_sec: v })}
          />
        )}
      </div>
      {q.kind === "sign_puzzle" && (
        <label className="grid gap-1 text-sm font-bold">
          {tx("Thứ tự mở mảnh")}
          <select
            className={`${fieldBase} w-auto`}
            value={item.piece_mode ?? "random"}
            onChange={(e) => onChange({ piece_mode: e.target.value === "key_last" ? "key_last" : null })}
          >
            <option value="random">{tx("Ngẫu nhiên")}</option>
            <option value="key_last">{tx("Mảnh chứa ký hiệu đặc trưng mở sau cùng")}</option>
          </select>
        </label>
      )}
      {q.video_sec !== null && (
        <p className="text-sm text-muted">
          {tx("Câu có video {n} giây: thời gian đọc đề không ngắn hơn video (học sinh xem hết clip mới hiện đáp án).", { n: q.video_sec })}
        </p>
      )}
      {rank && <p className="text-sm text-muted">{tx("Câu xe ưu tiên chấm theo thứ hạng 40–30–20–10 (% điểm tối đa) cho người đúng hoàn toàn.")}</p>}
    </div>
  );
}

export function overridesOf(item: SetItem): Partial<ItemOverrides> {
  const o: Partial<ItemOverrides> = {};
  for (const k of ["read_sec", "answer_sec", "max_points", "min_points", "piece_sec", "piece_mode"] as const) {
    if (item[k] !== null && item[k] !== undefined) (o as Record<string, unknown>)[k] = item[k];
  }
  return o;
}

// ---------------------------------------------------------------------------------------------------------------
// Xem trước (đúng như học sinh thấy, kèm phần chỉnh chưa lưu)
// ---------------------------------------------------------------------------------------------------------------
export function ItemPreview({ item }: { item: SetItem }) {
  const tx = useTx("thiDauGv");
  const [payload, setPayload] = useState<ItemPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const over = JSON.stringify(overridesOf(item));
  useEffect(() => {
    let alive = true;
    setError(null);
    previewApproved(item.question_id, JSON.parse(over))
      .then((p) => alive && setPayload(p))
      .catch((e) => alive && setError(errText(e)));
    return () => {
      alive = false;
    };
  }, [item.question_id, over]);
  if (error) return <Notice tone="warn">{tx(error)}</Notice>;
  if (!payload) return <Spinner label={tx("Đang mở xem trước…")} />;
  return <PreviewPanel key={`${payload.question_id}-${over}`} payload={payload} watermark={tx("Xem trước – giáo viên")} />;
}

// ---------------------------------------------------------------------------------------------------------------
// Một câu trong bộ đề
// ---------------------------------------------------------------------------------------------------------------
export function ItemRow({
  item,
  index,
  count,
  labels,
  onMove,
  onRemove,
  onChange,
}: {
  item: SetItem;
  index: number;
  count: number;
  labels: Map<string, string>;
  onMove: (delta: -1 | 1) => void;
  onRemove: () => void;
  onChange: (patch: Partial<ItemOverrides>) => void;
}) {
  const tx = useTx("thiDauGv");
  const [open, setOpen] = useState<"edit" | "preview" | null>(null);
  const changed = Object.keys(overridesOf(item)).length > 0;
  return (
    <li className={`rounded-2xl border-2 bg-white p-3 ${item.question.status !== "approved" ? "border-danger" : "border-line"}`}>
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary font-extrabold tabular-nums">{index + 1}</span>
        <div className="min-w-0 flex-1">
          <QuestionLine q={item.question} labels={labels} />
          {changed && <p className="mt-1 text-xs font-bold text-safe-ink">{tx("Đã chỉnh thời gian / điểm cho bộ đề này")}</p>}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" className={smallBtn} disabled={index === 0} onClick={() => onMove(-1)} aria-label={tx("Đưa lên")}>
          <ArrowUp className="size-4" aria-hidden />
        </button>
        <button type="button" className={smallBtn} disabled={index === count - 1} onClick={() => onMove(1)} aria-label={tx("Đưa xuống")}>
          <ArrowDown className="size-4" aria-hidden />
        </button>
        <button type="button" className={smallBtn} aria-expanded={open === "edit"} onClick={() => setOpen(open === "edit" ? null : "edit")}>
          <SlidersHorizontal className="size-4" aria-hidden /> {tx("Thời gian & điểm")}
        </button>
        <button type="button" className={smallBtn} aria-expanded={open === "preview"} onClick={() => setOpen(open === "preview" ? null : "preview")}>
          <Eye className="size-4" aria-hidden /> {tx("Xem trước")}
        </button>
        <button type="button" className={smallBtn} onClick={onRemove}>
          <Trash2 className="size-4" aria-hidden /> {tx("Bỏ")}
        </button>
      </div>
      {open === "edit" && (
        <div className="mt-3">
          <OverrideEditor item={item} onChange={onChange} />
        </div>
      )}
      {open === "preview" && item.question.status === "approved" && (
        <div className="mt-3">
          <ItemPreview item={item} />
        </div>
      )}
    </li>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Chọn câu từ kho ĐÃ DUYỆT: chọn tay hoặc ngẫu nhiên theo nhãn / độ khó
// ---------------------------------------------------------------------------------------------------------------
export function QuestionPicker({
  part,
  tags,
  labels,
  taken,
  onAdd,
  onClose,
}: {
  part: SetPart;
  tags: TeacherTag[];
  labels: Map<string, string>;
  taken: ReadonlySet<string>;
  onAdd: (qs: QuestionSummary[]) => void;
  onClose: () => void;
}) {
  const tx = useTx("thiDauGv");
  const [pickTags, setPickTags] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<QuestionSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [count, setCount] = useState(part === 0 ? 1 : 5);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const filterKey = JSON.stringify([part, pickTags, difficulty, search.trim()]);
  useEffect(() => {
    let alive = true;
    const t = window.setTimeout(() => {
      listApproved({ part, tags: pickTags, difficulty, search })
        .then((r) => alive && (setRows(r), setError(null)))
        .catch((e) => alive && setError(errText(e)));
    }, 250);
    return () => {
      alive = false;
      window.clearTimeout(t);
    };
  }, [filterKey]);

  const free = (rows ?? []).filter((q) => !taken.has(q.id));

  async function addRandom() {
    setBusy(true);
    setNote(null);
    try {
      const got = await randomQuestions(part, count, { tags: pickTags, difficulty, exclude: [...taken] });
      onAdd(got);
      setNote(
        got.length < count ? tx("Kho chỉ còn {n} câu phù hợp – đã thêm {n} câu.", { n: got.length }) : tx("Đã thêm {n} câu ngẫu nhiên.", { n: got.length }),
      );
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-3 rounded-2xl border-2 border-ink/20 bg-white p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="font-bold">{tx("Thêm câu từ kho đã duyệt")}</p>
        <button type="button" className={smallBtn} onClick={onClose} aria-label={tx("Đóng khung chọn câu")}>
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
        <label className="relative">
          <span className="sr-only">{tx("Tìm theo nội dung đề")}</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input className={`${field} pl-10`} placeholder={tx("Tìm theo nội dung đề…")} value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <select
          className={`${fieldBase} w-auto`}
          aria-label={tx("Độ khó")}
          value={difficulty ?? ""}
          onChange={(e) => setDifficulty(e.target.value ? Number(e.target.value) : null)}
        >
          <option value="">{tx("Mọi độ khó")}</option>
          <option value="1">{tx("Dễ")}</option>
          <option value="2">{tx("Vừa")}</option>
          <option value="3">{tx("Khó")}</option>
        </select>
      </div>
      {tags.length > 0 && (
        <fieldset className="flex flex-wrap gap-2">
          <legend className="mb-1 text-sm font-bold">{tx("Lọc theo nhãn (có ít nhất một nhãn)")}</legend>
          {tags.map((t) => {
            const on = pickTags.includes(t.slug);
            return (
              <button
                key={t.slug}
                type="button"
                aria-pressed={on}
                className={`min-h-10 rounded-full border-2 px-3 text-sm font-bold ${on ? "border-ink bg-ink text-white" : "border-line bg-white"}`}
                onClick={() => setPickTags(on ? pickTags.filter((x) => x !== t.slug) : [...pickTags, t.slug])}
              >
                {t.label}
              </button>
            );
          })}
        </fieldset>
      )}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-cream/60 p-2">
        <label className="flex items-center gap-2 text-sm font-bold">
          {tx("Thêm ngẫu nhiên")}
          <input
            type="number"
            min={1}
            max={part === 0 ? 5 : 30}
            className={`${fieldBase} w-20`}
            value={count}
            onChange={(e) => setCount(Math.min(Math.max(Math.round(Number(e.target.value)) || 1, 1), part === 0 ? 5 : 30))}
          />
          {tx("câu")}
        </label>
        <button type="button" className={smallBtn} disabled={busy || free.length === 0} onClick={() => void addRandom()}>
          <Dices className="size-4" aria-hidden /> {tx("Bốc ngẫu nhiên theo bộ lọc")}
        </button>
      </div>
      {note && <p className="text-sm font-bold text-safe-ink">{tx(note)}</p>}
      {error && <Notice tone="warn">{tx(error)}</Notice>}
      {!rows && !error && <Spinner />}
      {rows && (
        <>
          <p className="text-sm text-muted">
            {rows.length >= 300
              ? tx("{n} câu phù hợp chưa có trong bộ đề (hiện tối đa 300 – lọc thêm để tìm).", { n: free.length })
              : tx("{n} câu phù hợp chưa có trong bộ đề.", { n: free.length })}
          </p>
          <ul className="grid max-h-[28rem] gap-2 overflow-y-auto pr-1">
            {free.map((q) => (
              <li key={q.id} className="flex items-start gap-3 rounded-2xl border border-line p-3">
                <div className="min-w-0 flex-1">
                  <QuestionLine q={q} labels={labels} />
                </div>
                <button type="button" className={smallBtn} onClick={() => onAdd([q])}>
                  <Plus className="size-4" aria-hidden /> {tx("Thêm")}
                </button>
              </li>
            ))}
            {free.length === 0 && (
              <li className="rounded-2xl bg-cream/60 p-3 text-muted">
                {tx("Không còn câu đã duyệt phù hợp. Câu mới phải được quản trị viên soạn và duyệt ở kho đề trước.")}
              </li>
            )}
          </ul>
        </>
      )}
    </div>
  );
}
