// Danh sách câu hỏi của kho: lọc theo phần / trạng thái / nhãn, tìm kiếm, đổi trạng thái hàng loạt.
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Plus, Search } from "lucide-react";
import { LinkButton, Notice, Spinner } from "@/components/ui";
import { listQuestions, setStatus, type BankQuestion, type StatusResult } from "@/lib/contestApi";
import { matchesQuery } from "@/lib/text";
import { KIND_LABELS, PART_LABELS, STATUS_LABELS, type BankStatus, type ContestPart } from "@/contest/types";
import { problemText } from "@/contest/problems";
import { useContestAccess } from "./ContestGate";
import { errText, field, smallBtn, StatusBadge, useBankTags, fieldBase } from "./shared";

export function BulkResult({ results, labelOf }: { results: StatusResult[]; labelOf: (id: string) => string }) {
  const ok = results.filter((r) => r.ok).length;
  const bad = results.filter((r) => !r.ok);
  return (
    <Notice tone={bad.length ? "warn" : "safe"} title={`Đã đổi ${ok} / ${results.length} mục`} className="mb-4">
      {bad.length > 0 && (
        <ul className="list-disc pl-5">
          {bad.map((r) => (
            <li key={r.id}>
              <span className="font-bold">{labelOf(r.id)}</span>: {r.problems.map(problemText).join(" ")}
            </li>
          ))}
        </ul>
      )}
    </Notice>
  );
}

export function StatusActions({ count, onSet }: { count: number; onSet: (s: BankStatus) => void }) {
  const access = useContestAccess();
  if (count === 0) return null;
  return (
    <div className="sticky top-16 z-10 flex flex-wrap items-center gap-2 rounded-2xl bg-ink p-3 text-white md:top-2">
      <span className="font-bold">Đã chọn {count}</span>
      {access.can_bank && (
        <button type="button" className={smallBtn + " text-ink"} onClick={() => onSet("pending")}>
          Gửi duyệt
        </button>
      )}
      {access.can_review && (
        <>
          <button type="button" className={smallBtn + " text-ink"} onClick={() => onSet("approved")}>
            Duyệt
          </button>
          <button type="button" className={smallBtn + " text-ink"} onClick={() => onSet("retired")}>
            Ngừng dùng
          </button>
          <button type="button" className={smallBtn + " text-ink"} onClick={() => onSet("draft")}>
            Về nháp
          </button>
        </>
      )}
    </div>
  );
}

export default function Questions() {
  const access = useContestAccess();
  const { tags } = useBankTags();
  const [rows, setRows] = useState<BankQuestion[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [part, setPart] = useState<number | "">("");
  const [status, setStatusFilter] = useState<BankStatus | "">("");
  const [tag, setTag] = useState("");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [results, setResults] = useState<StatusResult[] | null>(null);

  const reload = useCallback(async () => {
    try {
      setRows(await listQuestions({ part: part || undefined, status: status || undefined, tag: tag || undefined }));
      setError(null);
    } catch (e) {
      setError(errText(e, "Không tải được câu hỏi."));
    }
  }, [part, status, tag]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const shown = useMemo(() => (rows ?? []).filter((q) => matchesQuery(`${q.ref ?? ""} ${q.prompt} ${q.sign_code ?? ""}`, query)), [rows, query]);

  async function bulk(s: BankStatus) {
    try {
      const r = await setStatus("question", [...picked], s);
      setResults(r);
      setPicked(new Set());
      await reload();
    } catch (e) {
      setError(errText(e));
    }
  }

  const label = (id: string) => {
    const q = rows?.find((x) => x.id === id);
    return q ? (q.ref ?? q.prompt.slice(0, 40)) : id;
  };

  return (
    <section className="grid gap-4" aria-label="Câu hỏi">
      <div className="flex flex-wrap items-end gap-3">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Tìm câu hỏi</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" className={`${field} pl-12`} placeholder="Tìm theo mã câu, đề, mã biển…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <select className={`${fieldBase} w-auto`} value={part} onChange={(e) => setPart(e.target.value ? Number(e.target.value) : "")} aria-label="Lọc theo phần">
          <option value="">Mọi phần</option>
          {([1, 2, 3, 4] as ContestPart[]).map((p) => (
            <option key={p} value={p}>
              {PART_LABELS[p]}
            </option>
          ))}
        </select>
        <select className={`${fieldBase} w-auto`} value={status} onChange={(e) => setStatusFilter(e.target.value as BankStatus | "")} aria-label="Lọc theo trạng thái">
          <option value="">Mọi trạng thái</option>
          {(Object.keys(STATUS_LABELS) as BankStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <select className={`${fieldBase} w-auto`} value={tag} onChange={(e) => setTag(e.target.value)} aria-label="Lọc theo nhãn">
          <option value="">Mọi nhãn</option>
          {tags.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.label}
            </option>
          ))}
        </select>
        {access.can_bank && (
          <LinkButton to="moi">
            <Plus className="size-5" aria-hidden /> Thêm câu hỏi
          </LinkButton>
        )}
      </div>

      {results && <BulkResult results={results} labelOf={label} />}
      <StatusActions count={picked.size} onSet={(s) => void bulk(s)} />

      {error ? (
        <Notice tone="warn">{error}</Notice>
      ) : !rows ? (
        <Spinner />
      ) : shown.length === 0 ? (
        <p className="card p-6 text-center text-muted">Chưa có câu hỏi nào khớp. Thêm từng câu hoặc dùng mục “Nhập file”.</p>
      ) : (
        <ul className="grid gap-2">
          <li className="flex items-center gap-3 px-3 text-sm text-muted">
            <input
              type="checkbox"
              className="size-5"
              aria-label="Chọn tất cả câu đang hiện"
              checked={shown.length > 0 && shown.every((q) => picked.has(q.id))}
              onChange={(e) => setPicked(e.target.checked ? new Set(shown.map((q) => q.id)) : new Set())}
            />
            {shown.length} câu
          </li>
          {shown.map((q) => (
            <li key={q.id} className="card flex items-start gap-3 p-3">
              <input
                type="checkbox"
                className="mt-1 size-5 shrink-0"
                aria-label={`Chọn câu ${q.ref ?? q.prompt.slice(0, 30)}`}
                checked={picked.has(q.id)}
                onChange={(e) => {
                  const next = new Set(picked);
                  if (e.target.checked) next.add(q.id);
                  else next.delete(q.id);
                  setPicked(next);
                }}
              />
              <Link to={q.id} className="grid min-w-0 flex-1 gap-1 rounded-xl hover:bg-cream">
                <span className="flex flex-wrap items-center gap-2 text-sm">
                  <StatusBadge status={q.status} />
                  <span className="font-bold">{q.ref ?? "—"}</span>
                  <span className="text-muted">
                    P{q.part} · {KIND_LABELS[q.kind]}
                    {q.sign_code ? ` · ${q.sign_code}` : ""} · {q.answer_sec}s · {q.max_points} điểm
                  </span>
                </span>
                <span className="font-bold break-words">{q.prompt}</span>
                {q.problems.length > 0 && (
                  <span className="text-sm text-danger-ink">
                    {q.status === "approved" ? "Đã duyệt nhưng nay còn lỗi: " : "Chưa duyệt được: "}
                    {q.problems.map(problemText).join(" ")}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
