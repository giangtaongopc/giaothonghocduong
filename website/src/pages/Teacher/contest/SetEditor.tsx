// /giao-vien/bo-de/:id – soạn một bộ đề thi đấu (id = "moi": bộ đề mới).
// Chọn câu từ kho ĐÃ DUYỆT (tay / ngẫu nhiên theo nhãn, độ khó / gợi ý theo khu vực), sắp thứ tự, chỉnh thời gian –
// điểm – cách mở mảnh, xem trước như học sinh. Kiểm tra hợp lệ: đủ 4 phần, mỗi phần có câu, không trùng câu.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useBlocker, useLocation, useNavigate, useParams } from "react-router";
import { ArrowLeft, CircleCheck, MapPin, Plus, Save, Sparkles, TriangleAlert } from "lucide-react";
import { Button, Container, Notice, PageHeader, Spinner } from "@/components/ui";
import {
  getSet,
  listTeacherTags,
  saveSet,
  SET_PARTS,
  setProblemText,
  suggestByArea,
  type ItemOverrides,
  type QuestionSummary,
  type SetItem,
  type SetPart,
  type SetStatus,
  type TeacherTag,
} from "@/lib/contestSetsApi";
import { ApiError } from "@/lib/api";
import { errText, field, smallBtn } from "@/pages/Admin/contest/shared";
import { ItemRow, overridesOf, partTitle, QuestionPicker, StaffGate } from "./setParts";
import { useTx } from "@/i18n/tx";

const NO_OVERRIDES: ItemOverrides = { read_sec: null, answer_sec: null, max_points: null, min_points: null, piece_sec: null, piece_mode: null };
const PART_MAX: Record<SetPart, number> = { 0: 5, 1: 30, 2: 30, 3: 30, 4: 30 };

function fromSummary(part: SetPart, q: QuestionSummary): SetItem {
  return { part, question_id: q.id, question: q, ...NO_OVERRIDES };
}

/** Kiểm tra ngay trên máy (máy chủ kiểm tra lại khi lưu và khi tạo phòng). */
function localProblems(items: SetItem[]): string[] {
  const out: string[] = [];
  for (const p of [1, 2, 3, 4] as const) if (!items.some((i) => i.part === p)) out.push(`part_empty:${p}`);
  for (const i of items) if (i.question.status !== "approved") out.push(`not_approved:${i.question_id}`);
  return out;
}

export default function SetEditor() {
  const tx = useTx("thiDauGv");
  const { id = "moi" } = useParams();
  return (
    <>
      <PageHeader eyebrow={tx("Chế độ thi đấu · Giáo viên")} title={id === "moi" ? tx("Bộ đề mới") : tx("Soạn bộ đề")} />
      <Container className="py-8">
        <StaffGate from={`/giao-vien/bo-de/${id}`}>
          <Editor key={id} id={id} />
        </StaffGate>
      </Container>
    </>
  );
}

function Editor({ id }: { id: string }) {
  const tx = useTx("thiDauGv");
  const navigate = useNavigate();
  const location = useLocation();
  const isNew = id === "moi";
  const [tags, setTags] = useState<TeacherTag[]>([]);
  const [title, setTitle] = useState("");
  const [areaTags, setAreaTags] = useState<string[]>([]);
  const [items, setItems] = useState<SetItem[]>([]);
  const [version, setVersion] = useState<number | null>(null);
  const [status, setStatus] = useState<SetStatus>("draft");
  const [loaded, setLoaded] = useState(isNew);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Vừa lưu bộ đề mới → trang mở lại theo địa chỉ của bộ đề: báo "Đã lưu"
  const [saved, setSaved] = useState<string | null>((location.state as { saved?: boolean } | null)?.saved ? tx("Đã lưu bộ đề.") : null);
  const [picker, setPicker] = useState<SetPart | null>(null);
  const leaving = useRef(false); // vừa lưu bộ đề mới → chuyển trang không hỏi lại

  const labels = useMemo(() => new Map(tags.map((t) => [t.slug, t.label])), [tags]);
  const areaList = tags.filter((t) => t.is_area);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [t, s] = await Promise.all([listTeacherTags(), isNew ? Promise.resolve(null) : getSet(id)]);
      setTags(t);
      if (s) {
        setTitle(s.title);
        setAreaTags(s.area_tags);
        setItems(s.items);
        setVersion(s.version);
        setStatus(s.status);
      }
      setDirty(false);
      setLoaded(true);
    } catch (e) {
      setError(errText(e));
    }
  }, [id, isNew]);

  useEffect(() => {
    void load();
  }, [load]);

  // Rời trang khi còn thay đổi chưa lưu → hỏi lại
  const blocker = useBlocker(({ currentLocation, nextLocation }) => !leaving.current && dirty && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (blocker.state !== "blocked") return;
    if (window.confirm(tx("Bộ đề có thay đổi chưa lưu. Rời trang và bỏ thay đổi?"))) blocker.proceed();
    else blocker.reset();
  }, [blocker]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function change(next: SetItem[]) {
    setItems(next);
    setDirty(true);
    setSaved(null);
  }

  const byPart = (p: SetPart) => items.filter((i) => i.part === p);
  const taken = useMemo(() => new Set(items.map((i) => i.question_id)), [items]);

  function addTo(part: SetPart, qs: QuestionSummary[]) {
    const room = PART_MAX[part] - byPart(part).length;
    const fresh = qs.filter((q) => !taken.has(q.id)).slice(0, Math.max(room, 0));
    if (fresh.length === 0) return;
    // Giữ thứ tự phần: chèn sau câu cuối của phần đó
    const lastIdx = items.map((i) => i.part).lastIndexOf(part);
    const at = lastIdx === -1 ? items.length : lastIdx + 1;
    change([...items.slice(0, at), ...fresh.map((q) => fromSummary(part, q)), ...items.slice(at)]);
  }

  function move(part: SetPart, index: number, delta: -1 | 1) {
    const list = byPart(part);
    const j = index + delta;
    if (j < 0 || j >= list.length) return;
    [list[index], list[j]] = [list[j], list[index]];
    change([...items.filter((i) => i.part !== part), ...list].sort((a, b) => SET_PARTS.indexOf(a.part) - SET_PARTS.indexOf(b.part)));
  }

  function patch(part: SetPart, index: number, p: Partial<ItemOverrides>) {
    const target = byPart(part)[index];
    change(items.map((i) => (i === target ? { ...i, ...p } : i)));
  }

  function remove(part: SetPart, index: number) {
    const target = byPart(part)[index];
    change(items.filter((i) => i !== target));
  }

  async function save() {
    setBusy(true);
    setError(null);
    setSaved(null);
    try {
      const r = await saveSet({
        id: isNew ? undefined : id,
        version: version ?? undefined,
        title: title.trim(),
        area_tags: areaTags,
        status,
        items: items.map((i) => ({ part: i.part, question_id: i.question_id, ...overridesOf(i) })),
      });
      setDirty(false);
      if (isNew) {
        // Lưu xong bộ đề mới → sang địa chỉ của bộ đề (tải lại từ máy chủ)
        leaving.current = true;
        navigate(`/giao-vien/bo-de/${r.id}`, { replace: true, state: { saved: true } });
        return;
      }
      setVersion(r.version);
      setSaved(tx("Đã lưu bộ đề."));
      const s = await getSet(id);
      setItems(s.items);
    } catch (e) {
      setError(errText(e));
      if (e instanceof ApiError && e.code === "conflict") setVersion(null);
    } finally {
      setBusy(false);
    }
  }

  if (error && !loaded) return <Notice tone="warn">{tx(error)}</Notice>;
  if (!loaded) return <Spinner />;

  const problems = localProblems(items);
  const titleOf = (qid: string) => items.find((i) => i.question_id === qid)?.question.prompt.slice(0, 60);
  const titleOk = title.trim().length >= 2;

  return (
    <div className="grid gap-6">
      <Link to="/giao-vien/bo-de" className="inline-flex w-fit items-center gap-1 font-bold underline underline-offset-4">
        <ArrowLeft className="size-4" aria-hidden /> {tx("Bộ đề của tôi")}
      </Link>

      <section className="card grid gap-3 p-4">
        <label className="grid gap-1 font-bold">
          {tx("Tên bộ đề")}
          <input
            className={field}
            value={title}
            maxLength={120}
            placeholder={tx("Ví dụ: Bộ đề vòng trường – khối 8")}
            onChange={(e) => {
              setTitle(e.target.value);
              setDirty(true);
              setSaved(null);
            }}
          />
        </label>
        <AreaSuggest
          areaList={areaList}
          areaTags={areaTags}
          hasItems={items.length > 0}
          onAreaTags={(v) => {
            setAreaTags(v);
            setDirty(true);
            setSaved(null);
          }}
          onSuggest={(qs) => {
            // Thay câu 4 phần chính bằng gợi ý; giữ câu hỏi phụ
            const tie = items.filter((i) => i.part === 0);
            change([...qs.map((q) => fromSummary(q.part, q)), ...tie].sort((a, b) => SET_PARTS.indexOf(a.part) - SET_PARTS.indexOf(b.part)));
          }}
        />
      </section>

      <ValidityBox problems={problems} titleOf={titleOf} />

      {SET_PARTS.map((part) => {
        const list = byPart(part);
        return (
          <section key={part} className="grid gap-3" aria-labelledby={`part-${part}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id={`part-${part}`} className="text-xl">
                {tx(partTitle(part))} <span className="text-base font-bold text-muted">{tx("· {n} câu", { n: list.length })}</span>
              </h2>
              {picker !== part && list.length < PART_MAX[part] && (
                <button type="button" className={smallBtn} onClick={() => setPicker(part)}>
                  <Plus className="size-4" aria-hidden /> {tx("Thêm câu")}
                </button>
              )}
            </div>
            {part === 0 && list.length === 0 && picker !== 0 && (
              <p className="text-sm text-muted">{tx("Không bắt buộc. Dùng khi hai đội bằng tổng điểm và bằng cả tổng thời gian: ai đúng nhanh nhất thắng.")}</p>
            )}
            {list.length > 0 && (
              <ol className="grid gap-2">
                {list.map((item, i) => (
                  <ItemRow
                    key={item.question_id}
                    item={item}
                    index={i}
                    count={list.length}
                    labels={labels}
                    onMove={(d) => move(part, i, d)}
                    onRemove={() => remove(part, i)}
                    onChange={(p) => patch(part, i, p)}
                  />
                ))}
              </ol>
            )}
            {picker === part && (
              <QuestionPicker part={part} tags={tags} labels={labels} taken={taken} onAdd={(qs) => addTo(part, qs)} onClose={() => setPicker(null)} />
            )}
          </section>
        );
      })}

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-3 border-t border-line bg-white/95 px-4 py-3 backdrop-blur">
        <label className="flex min-h-11 items-center gap-2 font-bold">
          <input
            type="checkbox"
            className="size-5 accent-ink"
            checked={status === "ready"}
            onChange={(e) => {
              setStatus(e.target.checked ? "ready" : "draft");
              setDirty(true);
              setSaved(null);
            }}
          />
          {tx("Sẵn sàng tạo phòng thi")}
        </label>
        <Button onClick={() => void save()} loading={busy} disabled={!titleOk || (!dirty && !isNew) || (version === null && !isNew)}>
          <Save className="size-5" aria-hidden /> {tx("Lưu bộ đề")}
        </Button>
        {!titleOk && <span className="text-sm text-muted">{tx("Đặt tên bộ đề (ít nhất 2 ký tự) để lưu.")}</span>}
        {status === "ready" && problems.length > 0 && (
          <span className="text-sm font-bold text-danger-ink">{tx("Bộ đề chưa hợp lệ – máy chủ sẽ không nhận “Sẵn sàng”. Bỏ chọn để lưu nháp.")}</span>
        )}
        {dirty && titleOk && <span className="text-sm font-bold text-danger-ink">{tx("Có thay đổi chưa lưu")}</span>}
        {!dirty && !isNew && !saved && !error && (
          <span className="text-sm text-muted">{tx("Đã lưu – chưa có thay đổi mới (sửa gì thì nút Lưu sáng lên).")}</span>
        )}
        {saved && <span className="text-sm font-bold text-safe-ink">{saved}</span>}
        {error && (
          <span className="text-sm font-bold text-danger-ink" role="alert">
            {tx(error)}{" "}
            {version === null && !isNew && (
              <button type="button" className="underline" onClick={() => void load()}>
                {tx("Tải lại bộ đề")}
              </button>
            )}
          </span>
        )}
      </div>
    </div>
  );
}

function ValidityBox({ problems, titleOf }: { problems: string[]; titleOf: (qid: string) => string | undefined }) {
  const tx = useTx("thiDauGv");
  if (problems.length === 0)
    return (
      <p className="flex items-center gap-2 rounded-2xl bg-safe-soft p-3 font-bold text-safe-ink">
        <CircleCheck className="size-5" aria-hidden /> {tx("Bộ đề hợp lệ: đủ 4 phần, mỗi phần có câu, không trùng câu.")}
      </p>
    );
  return (
    <div className="rounded-2xl border border-primary-dark/40 bg-primary-soft p-3">
      <p className="flex items-center gap-2 font-bold">
        <TriangleAlert className="size-5" aria-hidden /> {tx("Chưa dùng để tạo phòng thi được (vẫn lưu nháp được):")}
      </p>
      <ul className="mt-1 list-disc pl-6">
        {problems.map((p) => (
          <li key={p}>{setProblemText(p, titleOf, tx)}</li>
        ))}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Gợi ý bộ đề theo khu vực (mục 5.3)
// ---------------------------------------------------------------------------------------------------------------
function AreaSuggest({
  areaList,
  areaTags,
  hasItems,
  onAreaTags,
  onSuggest,
}: {
  areaList: TeacherTag[];
  areaTags: string[];
  hasItems: boolean;
  onAreaTags: (v: string[]) => void;
  onSuggest: (qs: QuestionSummary[]) => void;
}) {
  const tx = useTx("thiDauGv");
  const [counts, setCounts] = useState<[number, number, number, number]>([5, 4, 2, 4]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function run() {
    if (hasItems && !window.confirm(tx("Thay toàn bộ câu của 4 phần bằng bộ câu gợi ý? (Câu hỏi phụ giữ nguyên.)"))) return;
    setBusy(true);
    setMsg(null);
    try {
      const qs = await suggestByArea(areaTags, counts);
      onSuggest(qs);
      const short = ([1, 2, 3, 4] as const).filter((p) => qs.filter((q) => q.part === p).length < counts[p - 1]);
      const matched = qs.filter((q) => (q.matched ?? []).length > 0).length;
      setMsg(
        tx("Đã gợi ý {n} câu, {m} câu khớp đặc điểm khu vực.", { n: qs.length, m: matched }) +
          (short.length > 0 ? tx(" Kho đã duyệt chưa đủ câu cho phần {list}.", { list: short.join(", ") }) : "") +
          tx(" Thầy cô xem lại, chỉnh rồi bấm Lưu."),
      );
    } catch (e) {
      setMsg(errText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-3 rounded-2xl bg-cream/60 p-3">
      <p className="flex items-center gap-2 font-bold">
        <MapPin className="size-5" aria-hidden /> {tx("Đặc điểm khu vực trường")}
      </p>
      {areaList.length === 0 ? (
        <p className="text-sm text-muted">{tx("Chưa có nhãn khu vực trong kho (quản trị viên thêm ở Kho đề → Nhãn).")}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {areaList.map((t) => {
            const on = areaTags.includes(t.slug);
            return (
              <button
                key={t.slug}
                type="button"
                aria-pressed={on}
                className={`min-h-11 rounded-full border-2 px-4 font-bold ${on ? "border-ink bg-ink text-white" : "border-line bg-white"}`}
                onClick={() => onAreaTags(on ? areaTags.filter((x) => x !== t.slug) : [...areaTags, t.slug])}
              >
                {t.label} <span className={on ? "text-white/80" : "text-muted"}>({t.approved})</span>
              </button>
            );
          })}
        </div>
      )}
      <div className="flex flex-wrap items-end gap-3">
        {([1, 2, 3, 4] as const).map((p) => (
          <label key={p} className="grid gap-1 text-sm font-bold">
            {tx("Phần {n}", { n: p })}
            <input
              type="number"
              min={0}
              max={30}
              className="min-h-11 w-20 rounded-2xl border-2 border-line bg-white px-3"
              value={counts[p - 1]}
              onChange={(e) => {
                const n = Math.min(Math.max(Math.round(Number(e.target.value)) || 0, 0), 30);
                setCounts((c) => c.map((x, k) => (k === p - 1 ? n : x)) as [number, number, number, number]);
              }}
            />
          </label>
        ))}
        <button type="button" className={smallBtn} disabled={busy} onClick={() => void run()}>
          <Sparkles className="size-4" aria-hidden /> {tx("Gợi ý bộ đề theo khu vực")}
        </button>
      </div>
      <p className="text-sm text-muted">
        {tx(
          "Ưu tiên câu mang nhiều đặc điểm đã chọn nhất (câu biển báo tính cả nhãn của biển), rồi tới câu “thường gặp”; còn thiếu thì lấy ngẫu nhiên trong kho đã duyệt.",
        )}
      </p>
      {msg && <p className="text-sm font-bold">{tx(msg)}</p>}
    </div>
  );
}
