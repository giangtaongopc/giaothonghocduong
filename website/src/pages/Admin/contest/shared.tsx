// Thành phần dùng chung của các trang kho đề thi đấu.

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { History, ImageOff, TriangleAlert } from "lucide-react";
import { Badge, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { CONTEST_BASIS_TYPES, type ContestBasis } from "@/lib/contestBasis";
import { listRevisions, listTags, type BankEntity, type BankTag, type Revision } from "@/lib/contestApi";
import { problemText } from "@/contest/problems";
import { STATUS_LABELS, type BankStatus, type MediaRef } from "@/contest/types";
import { useMediaUrls } from "@/contest/ui/useMediaUrls";
import { PROVISION_CODES_HINT, ProvisionCodesInput } from "./ProvisionCodes";

/** Ô nhập không cố định bề rộng – ghép với w-auto, w-20… (field đã có w-full). */
export const fieldBase = "min-h-12 rounded-2xl border-2 border-line bg-white px-4";
export const field = `${fieldBase} w-full`;
export const area = "min-h-28 w-full rounded-2xl border-2 border-line bg-white px-4 py-3";
export const smallBtn = "inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-line bg-white px-3 text-sm font-bold hover:bg-cream disabled:opacity-40";

export function errText(e: unknown, fallback = "Thao tác chưa thành công."): string {
  return e instanceof ApiError ? e.message : fallback;
}

export function StatusBadge({ status }: { status: BankStatus }) {
  const tone = status === "approved" ? "safe" : status === "pending" ? "info" : status === "retired" ? "danger" : "warn";
  return <Badge tone={tone}>{STATUS_LABELS[status]}</Badge>;
}

export function ProblemList({ problems, title = "Chưa duyệt được vì:" }: { problems: readonly string[]; title?: string }) {
  if (problems.length === 0) return null;
  return (
    <div className="rounded-2xl border border-primary-dark/40 bg-primary-soft p-3 text-[15px]">
      <p className="flex items-center gap-2 font-bold">
        <TriangleAlert className="size-4" aria-hidden /> {title}
      </p>
      <ul className="mt-1 list-disc pl-6">
        {problems.map((p) => (
          <li key={p}>{problemText(p)}</li>
        ))}
      </ul>
    </div>
  );
}

export function Field({ label, hint, children, className = "" }: { label: string; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={`grid content-start gap-1 ${className}`}>
      <span className="font-bold">{label}</span>
      {children}
      {hint && <span className="text-sm text-muted">{hint}</span>}
    </label>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Nhãn
// ---------------------------------------------------------------------------------------------------------------
export function useBankTags(): { tags: BankTag[]; reload: () => Promise<void>; error: string | null } {
  const [tags, setTags] = useState<BankTag[]>([]);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(async () => {
    try {
      setTags(await listTags());
      setError(null);
    } catch (e) {
      setError(errText(e));
    }
  }, []);
  useEffect(() => {
    void reload();
  }, [reload]);
  return { tags, reload, error };
}

export function TagPicker({ tags, value, onChange, disabled }: { tags: BankTag[]; value: string[]; onChange: (v: string[]) => void; disabled?: boolean }) {
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 font-bold">Nhãn chủ đề</legend>
      <div className="flex flex-wrap gap-2">
        {tags.map((t) => {
          const on = value.includes(t.slug);
          return (
            <label key={t.slug} className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border-2 px-3 text-sm font-bold ${on ? "border-ink bg-primary-soft" : "border-line bg-white"}`}>
              <input
                type="checkbox"
                className="size-4"
                checked={on}
                disabled={disabled}
                onChange={(e) => onChange(e.target.checked ? [...value, t.slug] : value.filter((x) => x !== t.slug))}
              />
              {t.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Căn cứ
// ---------------------------------------------------------------------------------------------------------------
const BASIS_TYPE_LABELS: Record<(typeof CONTEST_BASIS_TYPES)[number], string> = {
  law: "Văn bản pháp luật (luật, QCVN…)",
  official_advice: "Khuyến cáo chính thức / bộ 600 câu",
  safety_skill: "Kỹ năng an toàn (không dẫn luật)",
};

export function BasisFields({ value, onChange, lockSignCode }: { value: Partial<ContestBasis>; onChange: (b: Partial<ContestBasis>) => void; lockSignCode?: string }) {
  const set = <K extends keyof ContestBasis>(k: K, v: ContestBasis[K] | undefined) => {
    const next = { ...value } as Record<string, unknown>;
    if (v === undefined || v === "") delete next[k];
    else next[k] = v;
    onChange(next as Partial<ContestBasis>);
  };
  const type = value.type;
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Field label="Loại căn cứ" className="md:col-span-2">
        <select className={field} value={type ?? ""} onChange={(e) => set("type", (e.target.value || undefined) as ContestBasis["type"] | undefined)}>
          <option value="">– Chọn –</option>
          {CONTEST_BASIS_TYPES.map((t) => (
            <option key={t} value={t}>
              {BASIS_TYPE_LABELS[t]}
            </option>
          ))}
        </select>
      </Field>
      {type !== "safety_skill" && (
        <>
          <Field label="Văn bản" hint="Tên đầy đủ, vd. Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15">
            <input className={field} value={value.document ?? ""} onChange={(e) => set("document", e.target.value)} />
          </Field>
          <Field label="Điều">
            <input className={field} value={value.article ?? ""} onChange={(e) => set("article", e.target.value)} />
          </Field>
          <Field label="Khoản, điểm">
            <input className={field} value={value.clause ?? ""} onChange={(e) => set("clause", e.target.value)} />
          </Field>
          <Field label="Câu số (bộ 600 câu)">
            <input className={field} inputMode="numeric" value={value.question_no_600 ?? ""} onChange={(e) => set("question_no_600", e.target.value.replace(/\D/g, "") || undefined)} />
          </Field>
          <Field label="Mã biển (QCVN 41:2024)">
            <input className={field} value={lockSignCode ?? value.sign_code ?? ""} disabled={!!lockSignCode} onChange={(e) => set("sign_code", e.target.value.trim())} />
          </Field>
          {type === "official_advice" && (
            <Field label="Cơ quan ban hành">
              <input className={field} value={value.issuer ?? ""} onChange={(e) => set("issuer", e.target.value)} />
            </Field>
          )}
        </>
      )}
      <Field label="Trích đoạn nguyên văn" hint="Chép đúng văn bản gốc – không viết lại theo trí nhớ." className="md:col-span-2">
        <textarea className={area} value={value.excerpt ?? ""} onChange={(e) => set("excerpt", e.target.value)} />
      </Field>
      <Field label="Mã căn cứ (kho căn cứ pháp lý)" hint={PROVISION_CODES_HINT} className="md:col-span-2">
        <ProvisionCodesInput className={field} value={value.provisions} onChange={(codes) => set("provisions", codes)} />
      </Field>
      <Field label="Đường dẫn văn bản (https://)">
        <input className={field} type="url" value={value.url ?? ""} onChange={(e) => set("url", e.target.value.trim())} />
      </Field>
      <Field label="Ngày đối chiếu">
        <input className={field} type="date" value={value.checked_date ?? ""} onChange={(e) => set("checked_date", e.target.value)} />
      </Field>
      <Field label="Người đối chiếu" hint="Thầy cô đã tự đối chiếu với văn bản gốc.">
        <input className={field} value={value.reviewer ?? ""} onChange={(e) => set("reviewer", e.target.value)} />
      </Field>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Lịch sử sửa đổi
// ---------------------------------------------------------------------------------------------------------------
const FIELD_LABELS: Record<string, string> = {
  prompt: "Đề", options: "Lựa chọn", answer: "Đáp án", explanation: "Giải thích", media_id: "Hình / video", sign_id: "Biển",
  basis: "Căn cứ", status: "Trạng thái", tags: "Nhãn", difficulty: "Độ khó", read_sec: "Đọc đề", answer_sec: "Trả lời",
  max_points: "Điểm tối đa", min_points: "Điểm sàn", piece_sec: "Giây mỗi mảnh", ref: "Mã câu", code: "Mã biển",
  group_name: "Nhóm", name: "Tên", meaning: "Ý nghĩa", image_media_id: "Hình biển", tiles_media_ids: "4 mảnh", key_tile: "Mảnh đặc trưng",
  title: "Tên tệp", source: "Nguồn", privacy_checked: "Đã làm mờ", permission: "Văn bản cho phép", part: "Phần", kind: "Dạng câu",
  duration_ms: "Thời lượng",
};
const HIDDEN = new Set(["version", "approved_at", "approved_by", "created_at", "created_by", "updated_at", "updated_by"]);

function short(v: unknown): string {
  if (v === null || v === undefined) return "∅";
  const s = typeof v === "string" ? v : JSON.stringify(v);
  return s.length > 140 ? `${s.slice(0, 140)}…` : s;
}

export function HistoryPanel({ entity, id, refreshKey }: { entity: BankEntity; id: string; refreshKey?: unknown }) {
  const [rows, setRows] = useState<Revision[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    listRevisions(entity, id)
      .then((r) => alive && setRows(r))
      .catch((e) => alive && setError(errText(e)));
    return () => {
      alive = false;
    };
  }, [entity, id, refreshKey]);
  return (
    <details className="card p-4">
      <summary className="flex cursor-pointer items-center gap-2 font-bold">
        <History className="size-5" aria-hidden /> Lịch sử sửa đổi {rows ? `(${rows.length})` : ""}
      </summary>
      {error ? (
        <p className="mt-2 text-danger-ink">{error}</p>
      ) : !rows ? (
        <Spinner />
      ) : (
        <ol className="mt-3 grid gap-3">
          {rows.map((r) => (
            <li key={r.id} className="rounded-2xl bg-cream p-3 text-sm">
              <p className="font-bold">
                {new Date(r.changed_at).toLocaleString("vi-VN")} · {r.changed_by_name} ·{" "}
                {r.action === "insert" ? "tạo mới" : r.action === "delete" ? "xoá" : "sửa"} {r.version ? `(phiên bản ${r.version})` : ""}
              </p>
              {r.action === "update" && (
                <ul className="mt-1 grid gap-1">
                  {Object.entries(r.changes)
                    .filter(([k]) => !HIDDEN.has(k))
                    .map(([k, v]) => {
                      const [before, after] = v as [unknown, unknown];
                      return (
                        <li key={k} className="break-words">
                          <span className="font-bold">{FIELD_LABELS[k] ?? k}:</span> <span className="text-muted line-through">{short(before)}</span> → {short(after)}
                        </li>
                      );
                    })}
                </ul>
              )}
            </li>
          ))}
        </ol>
      )}
    </details>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Ảnh thu nhỏ của media
// ---------------------------------------------------------------------------------------------------------------
export function MediaThumb({ media, className = "size-20" }: { media: MediaRef | null; className?: string }) {
  const { url } = useMediaUrls([media]);
  if (!media) {
    return (
      <span className={`grid shrink-0 place-items-center rounded-xl bg-cream text-muted ${className}`}>
        <ImageOff className="size-6" aria-hidden />
      </span>
    );
  }
  const u = url(media);
  if (!u) return <span className={`shrink-0 animate-pulse rounded-xl bg-cream ${className}`} />;
  return media.kind === "video" ? (
    <video src={u} className={`shrink-0 rounded-xl bg-black object-contain ${className}`} muted preload="metadata" />
  ) : (
    <img src={u} alt="" className={`shrink-0 rounded-xl border border-line bg-white object-contain ${className}`} loading="lazy" />
  );
}
