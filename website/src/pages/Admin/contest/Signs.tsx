// Kho biển báo (đặc tả mục 5.1): mã, nhóm, tên, ý nghĩa CHỈ chép từ trích đoạn QCVN 41:2024/BGTVT; hình; nhãn chủ đề.
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Pencil, Plus, Search } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { contestBasisProblems, type ContestBasis } from "@/lib/contestBasis";
import { listMedia, listSigns, saveSign, setStatus, type BankMedia, type BankSign, type StatusResult } from "@/lib/contestApi";
import { matchesQuery } from "@/lib/text";
import { STATUS_LABELS, type BankStatus } from "@/contest/types";
import { problemText } from "@/contest/problems";
import { useContestAccess } from "./ContestGate";
import { BulkResult, StatusActions } from "./Questions";
import { area, errText, field, Field, HistoryPanel, MediaThumb, ProblemList, StatusBadge, TagPicker, useBankTags, fieldBase } from "./shared";

interface SignDraft {
  id?: string;
  version?: number;
  code: string;
  group_name: string;
  name: string;
  meaning: string;
  image_media_id: string | null;
  key_tile: number | null;
  tags: string[];
  difficulty: number;
  basis: Partial<ContestBasis>;
}

const blank: SignDraft = { code: "", group_name: "", name: "", meaning: "", image_media_id: null, key_tile: null, tags: [], difficulty: 2, basis: { type: "law", document: "QCVN 41:2024/BGTVT" } };

export default function Signs() {
  const access = useContestAccess();
  const { tags } = useBankTags();
  const [rows, setRows] = useState<BankSign[] | null>(null);
  const [images, setImages] = useState<BankMedia[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatusFilter] = useState<BankStatus | "">("");
  const [editing, setEditing] = useState<SignDraft | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [results, setResults] = useState<StatusResult[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const [s, m] = await Promise.all([listSigns({ status: status || undefined }), listMedia({ kind: "image" })]);
      setRows(s);
      setImages(m);
      setError(null);
    } catch (e) {
      setError(errText(e, "Không tải được biển báo."));
    }
  }, [status]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const shown = useMemo(() => (rows ?? []).filter((s) => matchesQuery(`${s.code} ${s.name} ${s.group_name}`, query)), [rows, query]);
  const groups = useMemo(() => [...new Set((rows ?? []).map((s) => s.group_name))].sort(), [rows]);
  const editingRow = editing?.id ? rows?.find((r) => r.id === editing.id) : undefined;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setMsg(null);
    try {
      const code = editing.code.trim();
      await saveSign({
        ...editing,
        code,
        basis: { ...editing.basis, type: "law", document: editing.basis.document || "QCVN 41:2024/BGTVT", sign_code: code },
      });
      setEditing(null);
      setMsg(editingRow?.status === "approved" ? "Đã lưu. Nếu đã sửa nội dung / căn cứ, biển trở về “chờ duyệt”." : "Đã lưu biển báo.");
      await reload();
    } catch (err) {
      setMsg(errText(err));
    } finally {
      setBusy(false);
    }
  }

  async function bulk(s: BankStatus) {
    try {
      setResults(await setStatus("sign", [...picked], s));
      setPicked(new Set());
      await reload();
    } catch (e) {
      setError(errText(e));
    }
  }

  const img = editing?.image_media_id ? images.find((m) => m.id === editing.image_media_id) : undefined;
  const localProblems = editing ? contestBasisProblems({ ...editing.basis, type: "law", sign_code: editing.code.trim() }, [editing.name, editing.meaning]) : [];

  return (
    <section className="grid gap-4" aria-label="Biển báo">
      <Notice tone="info">
        Mã, tên, ý nghĩa biển <b>chỉ chép từ trích đoạn QCVN 41:2024/BGTVT</b> (không dùng QCVN 41:2019, không viết theo trí nhớ).
        Biển chỉ duyệt được khi có trích đoạn, ngày + người đối chiếu và hình đã duyệt.
      </Notice>
      <div className="flex flex-wrap items-end gap-3">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Tìm biển</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" className={`${field} pl-12`} placeholder="Tìm theo mã, tên, nhóm…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <select className={`${fieldBase} w-auto`} value={status} onChange={(e) => setStatusFilter(e.target.value as BankStatus | "")} aria-label="Lọc theo trạng thái">
          <option value="">Mọi trạng thái</option>
          {(Object.keys(STATUS_LABELS) as BankStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        {access.can_bank && (
          <Button onClick={() => setEditing({ ...blank })}>
            <Plus className="size-5" aria-hidden /> Thêm biển
          </Button>
        )}
      </div>

      {msg && <Notice tone="info">{msg}</Notice>}

      {editing && (
        <form onSubmit={submit} className="card grid gap-4 p-4 md:p-5">
          <h3 className="text-lg">{editing.id ? `Sửa biển ${editingRow?.code ?? ""}` : "Biển mới"}</h3>
          <fieldset disabled={busy || !access.can_bank} className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Field label="Mã biển">
              <input className={field} value={editing.code} onChange={(e) => setEditing({ ...editing, code: e.target.value })} required placeholder="P.xxx" />
            </Field>
            <Field label="Nhóm biển">
              <input className={field} list="sign-groups" value={editing.group_name} onChange={(e) => setEditing({ ...editing, group_name: e.target.value })} required />
              <datalist id="sign-groups">
                {groups.map((g) => (
                  <option key={g} value={g} />
                ))}
              </datalist>
            </Field>
            <Field label="Độ khó">
              <select className={field} value={editing.difficulty} onChange={(e) => setEditing({ ...editing, difficulty: Number(e.target.value) })}>
                <option value={1}>1 – Dễ</option>
                <option value={2}>2 – Vừa</option>
                <option value={3}>3 – Khó</option>
              </select>
            </Field>
            <Field label="Tên biển" className="md:col-span-2 lg:col-span-3">
              <input className={field} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required />
            </Field>
            <Field label="Ý nghĩa" className="md:col-span-2 lg:col-span-3">
              <textarea className={area} value={editing.meaning} onChange={(e) => setEditing({ ...editing, meaning: e.target.value })} required />
            </Field>
            <Field label="Hình biển" className="md:col-span-2" hint="Tải hình (SVG / PNG) ở mục Hình & video rồi chọn ở đây.">
              <div className="flex items-center gap-3">
                <MediaThumb media={img ? { id: img.id, kind: "image", storage: img.storage, path: img.path } : null} className="size-16" />
                <select className={field} value={editing.image_media_id ?? ""} onChange={(e) => setEditing({ ...editing, image_media_id: e.target.value || null })}>
                  <option value="">– Chọn hình –</option>
                  {images
                    .filter((m) => m.status !== "retired")
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.title ?? m.path} {m.status === "approved" ? "" : `(${m.status === "pending" ? "chờ duyệt" : "nháp"})`}
                      </option>
                    ))}
                </select>
              </div>
            </Field>
            <Field label="Mảnh chứa ký hiệu đặc trưng" hint="Dạng biển 4 mảnh: mở sau cùng nếu thầy cô chọn.">
              <select className={field} value={editing.key_tile ?? ""} onChange={(e) => setEditing({ ...editing, key_tile: e.target.value ? Number(e.target.value) : null })}>
                <option value="">– Không chọn –</option>
                <option value={1}>1 – trên trái</option>
                <option value={2}>2 – trên phải</option>
                <option value={3}>3 – dưới trái</option>
                <option value={4}>4 – dưới phải</option>
              </select>
            </Field>
            <div className="md:col-span-2 lg:col-span-3">
              <TagPicker tags={tags} value={editing.tags} onChange={(v) => setEditing({ ...editing, tags: v })} />
            </div>
            <Field label="Văn bản" hint="Luôn là QCVN 41:2024/BGTVT">
              <input className={field} value={editing.basis.document ?? "QCVN 41:2024/BGTVT"} onChange={(e) => setEditing({ ...editing, basis: { ...editing.basis, document: e.target.value } })} />
            </Field>
            <Field label="Điều / Phụ lục (nếu có)">
              <input className={field} value={editing.basis.article ?? ""} onChange={(e) => setEditing({ ...editing, basis: { ...editing.basis, article: e.target.value || undefined } })} />
            </Field>
            <Field label="Đường dẫn văn bản (https://)">
              <input className={field} type="url" value={editing.basis.url ?? ""} onChange={(e) => setEditing({ ...editing, basis: { ...editing.basis, url: e.target.value || undefined } })} />
            </Field>
            <Field label="Trích đoạn nguyên văn QCVN 41:2024" className="md:col-span-2 lg:col-span-3">
              <textarea className={area} value={editing.basis.excerpt ?? ""} onChange={(e) => setEditing({ ...editing, basis: { ...editing.basis, excerpt: e.target.value || undefined } })} />
            </Field>
            <Field label="Ngày đối chiếu">
              <input className={field} type="date" value={editing.basis.checked_date ?? ""} onChange={(e) => setEditing({ ...editing, basis: { ...editing.basis, checked_date: e.target.value || undefined } })} />
            </Field>
            <Field label="Người đối chiếu">
              <input className={field} value={editing.basis.reviewer ?? ""} onChange={(e) => setEditing({ ...editing, basis: { ...editing.basis, reviewer: e.target.value || undefined } })} />
            </Field>
          </fieldset>
          <ProblemList problems={[...localProblems, ...(editing.image_media_id ? [] : ["image_missing"])]} title="Kiểm tra nhanh – chưa duyệt được vì:" />
          {editingRow && <ProblemList problems={editingRow.problems} title="Máy chủ kiểm tra bản đã lưu:" />}
          <div className="flex flex-wrap gap-2">
            {access.can_bank && (
              <Button type="submit" loading={busy}>
                Lưu
              </Button>
            )}
            <Button type="button" variant="secondary" onClick={() => setEditing(null)}>
              Đóng
            </Button>
          </div>
          {editing.id && <HistoryPanel entity="sign" id={editing.id} refreshKey={editingRow?.version} />}
        </form>
      )}

      {results && <BulkResult results={results} labelOf={(id) => rows?.find((r) => r.id === id)?.code ?? id} />}
      <StatusActions count={picked.size} onSet={(s) => void bulk(s)} />

      {error ? (
        <Notice tone="warn">{error}</Notice>
      ) : !rows ? (
        <Spinner />
      ) : shown.length === 0 ? (
        <p className="card p-6 text-center text-muted">Chưa có biển nào. Thêm từng biển hoặc dùng mục “Nhập file”.</p>
      ) : (
        <ul className="grid gap-2 md:grid-cols-2">
          {shown.map((s) => (
            <li key={s.id} className="card flex items-start gap-3 p-3">
              <input
                type="checkbox"
                className="mt-1 size-5 shrink-0"
                aria-label={`Chọn biển ${s.code}`}
                checked={picked.has(s.id)}
                onChange={(e) => {
                  const next = new Set(picked);
                  if (e.target.checked) next.add(s.id);
                  else next.delete(s.id);
                  setPicked(next);
                }}
              />
              <MediaThumb media={s.image} className="size-16" />
              <div className="grid min-w-0 flex-1 gap-1">
                <p className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={s.status} />
                  <span className="font-extrabold">{s.code}</span>
                  <span className="text-sm text-muted">{s.group_name}</span>
                </p>
                <p className="font-bold break-words">{s.name}</p>
                {s.problems.length > 0 && <p className="text-sm text-danger-ink">{s.problems.map(problemText).join(" ")}</p>}
              </div>
              <button
                type="button"
                className="grid size-11 shrink-0 place-items-center rounded-xl border-2 border-line"
                aria-label={`Sửa biển ${s.code}`}
                onClick={() =>
                  setEditing({
                    id: s.id,
                    version: s.version,
                    code: s.code,
                    group_name: s.group_name,
                    name: s.name,
                    meaning: s.meaning,
                    image_media_id: s.image_media_id,
                    key_tile: s.key_tile,
                    tags: s.tags,
                    difficulty: s.difficulty,
                    basis: s.basis,
                  })
                }
              >
                <Pencil className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
