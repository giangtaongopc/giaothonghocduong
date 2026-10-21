// Soạn / sửa một câu hỏi của kho (đặc tả mục 9.2): nội dung theo dạng câu, thời gian, điểm, nhãn, CĂN CỨ (bắt buộc
// để duyệt), trạng thái, xem trước như học sinh, lịch sử sửa. Lưu có chống ghi đè (số phiên bản).
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, Gavel, Plus, Trash2 } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { contestBasisProblems, type ContestBasis } from "@/lib/contestBasis";
import {
  listMedia,
  listQuestions,
  listSigns,
  previewQuestion,
  saveQuestion,
  setStatus,
  type BankMedia,
  type BankQuestion,
  type BankSign,
} from "@/lib/contestApi";
import { PRIORITY_LEVELS, PRIORITY_SIGNALS, DIEU27_CLAUSES } from "@/content/dieu27";
import { dieu27Basis } from "@/contest/lawBasis";
import { problemText } from "@/contest/problems";
import {
  KIND_LABELS,
  PART_KINDS,
  PART_LABELS,
  isChoiceKind,
  type BankStatus,
  type ContestAnswer,
  type ContestKind,
  type ContestPart,
  type ItemPayload,
  type OptionItem,
} from "@/contest/types";
import { PreviewPanel } from "@/contest/ui/PreviewPanel";
import { useContestAccess } from "./ContestGate";
import { BasisFields, errText, field, area, Field, HistoryPanel, MediaThumb, ProblemList, smallBtn, StatusBadge, TagPicker, useBankTags, fieldBase } from "./shared";

interface Draft {
  id?: string;
  version?: number;
  status: BankStatus;
  ref: string;
  part: ContestPart;
  kind: ContestKind;
  prompt: string;
  options: OptionItem[];
  answer: ContestAnswer;
  explanation: string;
  media_id: string | null;
  sign_id: string | null;
  read_sec: number;
  answer_sec: number;
  max_points: number;
  min_points: number;
  piece_sec: number | null;
  difficulty: number;
  tags: string[];
  basis: Partial<ContestBasis>;
  /** Câu biển báo: để trống căn cứ → dùng căn cứ của biển. */
  useSignBasis: boolean;
}

const ABCD = ["a", "b", "c", "d"];

const emptyDraft = (part: ContestPart = 2): Draft => ({
  status: "draft",
  ref: "",
  part,
  kind: PART_KINDS[part][0],
  prompt: "",
  options: ABCD.map((id) => ({ id, text: "" })),
  answer: { choice: "a" },
  explanation: "",
  media_id: null,
  sign_id: null,
  read_sec: 5,
  answer_sec: 60,
  max_points: 100,
  min_points: 0,
  piece_sec: null,
  difficulty: 2,
  tags: [],
  basis: {},
  useSignBasis: true,
});

function fromRow(q: BankQuestion): Draft {
  const options = isChoiceKind(q.kind) ? ABCD.map((id) => q.options.find((o) => o.id === id) ?? { id, text: "" }) : q.options;
  return {
    id: q.id,
    version: q.version,
    status: q.status,
    ref: q.ref ?? "",
    part: q.part,
    kind: q.kind,
    prompt: q.prompt,
    options,
    answer: q.answer,
    explanation: q.explanation ?? "",
    media_id: q.media_id,
    sign_id: q.sign_id,
    read_sec: q.read_sec,
    answer_sec: q.answer_sec,
    max_points: q.max_points,
    min_points: q.min_points,
    piece_sec: q.piece_sec,
    difficulty: q.difficulty,
    tags: q.tags,
    basis: q.inherited_basis ? {} : q.basis,
    useSignBasis: q.inherited_basis,
  };
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const fmtSec = (s: number) => (s >= 60 ? `${Math.floor(s / 60)} phút${s % 60 ? ` ${s % 60} giây` : ""}` : `${s} giây`);

/** Căn cứ ghi "Câu số … bộ 600 câu" (Cục CSGT) – câu nhập nguyên văn từ bộ 600 câu. */
function hasQ600(b: Partial<ContestBasis>): boolean {
  return b.question_no_600 !== undefined && b.question_no_600 !== null && String(b.question_no_600).trim() !== "";
}

/** Câu gửi lên máy chủ: bỏ ô đáp án trống ở cuối (câu chọn), căn cứ trống khi dùng căn cứ của biển. */
function toInput(d: Draft) {
  const options = isChoiceKind(d.kind)
    ? d.options.slice(0, Math.max(...d.options.map((o, i) => (o.text.trim() ? i : -1))) + 1).map((o) => ({ id: o.id, text: o.text.trim() }))
    : d.options.map((o) => ({ ...o, text: o.text.trim() }));
  const answer: ContestAnswer = d.kind === "priority_order" ? { levels: d.answer.levels ?? {} } : d.kind === "priority_match" ? { pairs: d.answer.pairs ?? {} } : { choice: d.answer.choice ?? "a" };
  const signKind = d.kind === "sign_full" || d.kind === "sign_puzzle";
  // Câu biển của bộ 600 (biển đầy đủ / 4 mảnh): hình nằm ở câu, không có biển QCVN – giữ media_id (mảnh lưu riêng, không sửa ở đây)
  const bo600Sign = signKind && !d.useSignBasis && hasQ600(d.basis);
  return {
    id: d.id,
    version: d.version,
    status: d.id ? undefined : d.status,
    ref: d.ref.trim() || null,
    part: d.part,
    kind: d.kind,
    prompt: d.prompt.trim(),
    options,
    answer,
    explanation: d.explanation.trim() || null,
    media_id: signKind && !bo600Sign ? null : d.media_id,
    sign_id: signKind ? d.sign_id : null,
    read_sec: d.read_sec,
    answer_sec: d.answer_sec,
    max_points: d.max_points,
    min_points: d.min_points,
    piece_sec: d.kind === "sign_puzzle" ? d.piece_sec : null,
    difficulty: d.difficulty,
    tags: d.tags,
    basis: signKind && d.useSignBasis ? {} : d.basis,
  };
}

export default function QuestionEdit() {
  const { id } = useParams();
  const isNew = id === "moi";
  const navigate = useNavigate();
  const access = useContestAccess();
  const { tags } = useBankTags();
  const [row, setRow] = useState<BankQuestion | null>(null);
  const [draft, setDraft] = useState<Draft | null>(isNew ? emptyDraft() : null);
  const [signs, setSigns] = useState<BankSign[]>([]);
  const [media, setMedia] = useState<BankMedia[]>([]);
  const [payload, setPayload] = useState<ItemPayload | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "safe" | "warn" | "danger"; text: string; problems?: string[] } | null>(null);
  const readOnly = !access.can_bank;

  const load = useCallback(async () => {
    try {
      const [s, m] = await Promise.all([listSigns(), listMedia()]);
      setSigns(s);
      setMedia(m);
      if (!isNew && id) {
        const [q] = await listQuestions({ id });
        if (!q) throw new Error("not found");
        setRow(q);
        setDraft(fromRow(q));
        setPayload(await previewQuestion(q.id));
      }
    } catch (e) {
      setMsg({ tone: "danger", text: errText(e, "Không tải được câu hỏi.") });
    }
  }, [id, isNew]);

  useEffect(() => {
    void load();
  }, [load]);

  const sign = signs.find((s) => s.id === draft?.sign_id) ?? null;
  const signKind = draft?.kind === "sign_full" || draft?.kind === "sign_puzzle";
  const effectiveBasis = signKind && draft?.useSignBasis ? (sign?.basis ?? {}) : (draft?.basis ?? {});
  // Bộ 600 câu (quyết định 15/10/2026): câu biển báo dùng hình trong bộ (không cần biển QCVN), câu Phần 4 có thể không hình
  const q600 = !!draft && !(signKind && draft.useSignBasis) && hasQ600(draft.basis);
  const localProblems = useMemo(() => {
    if (!draft) return [];
    const texts = [draft.prompt, draft.explanation, ...draft.options.map((o) => o.text)];
    const p: string[] = contestBasisProblems(effectiveBasis, texts);
    if (!draft.explanation.trim()) p.push("explanation_missing");
    if (signKind && !draft.sign_id && !(q600 && draft.media_id)) p.push("sign_missing");
    if ((draft.kind === "situation" || (draft.kind === "safety_image" && !q600)) && !draft.media_id) p.push("media_missing");
    if ((draft.kind === "priority_order" || draft.kind === "priority_match") && effectiveBasis.type !== "law") p.push("law_required");
    return [...new Set(p)];
  }, [draft, effectiveBasis, signKind, q600]);

  if (!draft) return msg ? <Notice tone={msg.tone}>{msg.text}</Notice> : <Spinner />;
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft({ ...draft, [k]: v });
  const dirty = row ? JSON.stringify(toInput(draft)) !== JSON.stringify(toInput(fromRow(row))) : true;

  async function save(e?: FormEvent) {
    e?.preventDefault();
    if (!draft) return;
    setBusy(true);
    setMsg(null);
    try {
      const r = await saveQuestion(toInput(draft));
      if (isNew) {
        navigate(`../${r.id}`, { replace: true, relative: "path" });
        return;
      }
      await load();
      setMsg({ tone: "safe", text: "Đã lưu." + (row?.status === "approved" ? " Nếu đã sửa nội dung / căn cứ, câu trở về “chờ duyệt”." : "") });
    } catch (err) {
      setMsg({ tone: "danger", text: errText(err) });
    } finally {
      setBusy(false);
    }
  }

  async function changeStatus(s: BankStatus) {
    if (!draft?.id) return;
    setBusy(true);
    setMsg(null);
    try {
      const [r] = await setStatus("question", [draft.id], s);
      if (r?.ok) setMsg({ tone: "safe", text: `Đã chuyển sang “${s === "approved" ? "đã duyệt" : s === "pending" ? "chờ duyệt" : s === "retired" ? "ngừng dùng" : "nháp"}”.` });
      else setMsg({ tone: "warn", text: "Chưa đổi được trạng thái.", problems: r?.problems ?? [] });
      await load();
    } catch (err) {
      setMsg({ tone: "danger", text: errText(err) });
    } finally {
      setBusy(false);
    }
  }

  // --------------------------------------------------------------------- Phần 3: dữ liệu Điều 27
  const insertDieu27Order = (picked: string[]) => {
    const items: OptionItem[] = [];
    const levels: Record<string, number> = {};
    const points = new Set<string>();
    PRIORITY_LEVELS.forEach((l) =>
      l.groups.forEach((g, gi) => {
        const key = `${l.point}${gi}`;
        if (!picked.includes(key)) return;
        const id = `x${items.length + 1}`;
        items.push({ id, text: capitalize(g) });
        levels[id] = l.level;
        points.add(l.point);
      }),
    );
    setDraft({ ...draft, options: items, answer: { levels }, basis: { ...dieu27Basis(2, [...points]), checked_date: draft.basis.checked_date, reviewer: draft.basis.reviewer } });
  };
  const insertDieu27Signals = () => {
    const k3 = DIEU27_CLAUSES.find((k) => k.no === 3)!;
    const left: OptionItem[] = k3.points.map((p, i) => ({ id: `v${i + 1}`, text: p.text.replace(/ có đèn nhấp nháy .*$/, ""), side: "left" }));
    const colors = [...new Set(PRIORITY_SIGNALS.map((s) => s.color))];
    const right: OptionItem[] = colors.map((c, i) => ({ id: `d${i + 1}`, text: capitalize(c), side: "right" }));
    const pairs = Object.fromEntries(PRIORITY_SIGNALS.map((s, i) => [`v${i + 1}`, `d${colors.indexOf(s.color) + 1}`]));
    setDraft({ ...draft, options: [...left, ...right], answer: { pairs }, basis: { ...dieu27Basis(3, PRIORITY_SIGNALS.map((s) => s.point)), checked_date: draft.basis.checked_date, reviewer: draft.basis.reviewer } });
  };

  const mediaChoices = media.filter((m) => m.status !== "retired" && (draft.kind === "safety_image" || draft.kind === "sign_full" ? m.kind === "image" : true));
  const selectedMedia = media.find((m) => m.id === draft.media_id) ?? null;

  return (
    <div className="grid gap-5">
      <Link to=".." relative="path" className="inline-flex items-center gap-2 font-bold text-muted hover:text-ink">
        <ArrowLeft className="size-5" aria-hidden /> Danh sách câu hỏi
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-2xl">{isNew ? "Câu hỏi mới" : `Câu ${row?.ref ?? ""}`}</h2>
        {row && <StatusBadge status={row.status} />}
        {row && <span className="text-sm text-muted">Phiên bản {row.version} · sửa lần cuối {new Date(row.updated_at).toLocaleString("vi-VN")} {row.updated_by_name ? `bởi ${row.updated_by_name}` : ""}</span>}
        {row && row.used_in_sets > 0 && <span className="text-sm text-muted">· đang nằm trong {row.used_in_sets} bộ đề</span>}
      </div>

      {msg && (
        <Notice tone={msg.tone}>
          {msg.text}
          {msg.problems && msg.problems.length > 0 && (
            <ul className="mt-1 list-disc pl-5">
              {msg.problems.map((p) => (
                <li key={p}>{problemText(p)}</li>
              ))}
            </ul>
          )}
        </Notice>
      )}

      <form onSubmit={save} className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
        <fieldset disabled={readOnly || busy} className="grid min-w-0 content-start gap-5">
          <section className="card grid gap-4 p-4 md:grid-cols-2 lg:grid-cols-3 md:p-5">
            <Field label="Mã câu" hint="Tự đặt, vd. TH-001">
              <input className={field} value={draft.ref} maxLength={40} onChange={(e) => set("ref", e.target.value)} />
            </Field>
            <Field label="Phần thi">
              <select
                className={field}
                value={draft.part}
                disabled={!!row}
                onChange={(e) => {
                  const p = Number(e.target.value) as ContestPart;
                  setDraft({ ...emptyDraft(p), ref: draft.ref, prompt: draft.prompt, explanation: draft.explanation, tags: draft.tags });
                }}
              >
                {([1, 2, 3, 4] as ContestPart[]).map((p) => (
                  <option key={p} value={p}>
                    {PART_LABELS[p]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Dạng câu" hint={row ? "Câu đã lưu không đổi dạng được – cần dạng khác thì tạo câu mới." : undefined}>
              <select
                className={field}
                value={draft.kind}
                // Câu đã lưu: khoá dạng câu (đổi dạng = đổi cả lựa chọn / đáp án – dễ lỡ tay làm hỏng câu đang dùng)
                disabled={!!row}
                onChange={(e) => {
                  const k = e.target.value as ContestKind;
                  // Câu chọn giữ lựa chọn A–D khi đổi qua lại; xếp thứ tự ↔ ghép có cấu trúc khác nhau → làm lại từ đầu
                  const keep = isChoiceKind(k) && isChoiceKind(draft.kind);
                  setDraft({ ...draft, kind: k, ...(keep ? {} : { options: isChoiceKind(k) ? ABCD.map((id) => ({ id, text: "" })) : [], answer: isChoiceKind(k) ? { choice: "a" } : {} }) });
                }}
              >
                {PART_KINDS[draft.part].map((k) => (
                  <option key={k} value={k}>
                    {KIND_LABELS[k]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Đề" className="md:col-span-3">
              <textarea className={area} value={draft.prompt} maxLength={600} onChange={(e) => set("prompt", e.target.value)} required />
            </Field>

            {signKind && (
              <Field label="Biển báo" className="md:col-span-3" hint={sign ? `${sign.group_name} · ${sign.status === "approved" ? "đã duyệt" : "CHƯA duyệt"}` : "Chọn biển trong kho (nhập biển ở mục Biển báo). Câu lấy từ bộ 600 câu: bỏ chọn “dùng căn cứ của biển”, ghi Câu số ở phần căn cứ rồi chọn hình bên dưới."}>
                <div className="flex items-center gap-3">
                  <MediaThumb media={sign?.image ?? null} className="size-16" />
                  <select className={field} value={draft.sign_id ?? ""} onChange={(e) => set("sign_id", e.target.value || null)}>
                    <option value="">– Chọn biển –</option>
                    {signs.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} – {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </Field>
            )}
            {(draft.kind === "situation" || draft.kind === "safety_image" || (draft.kind === "sign_full" && q600)) && (
              <Field
                label={draft.kind === "situation" ? "Video / hình tình huống" : draft.kind === "sign_full" ? "Hình biển (bộ 600 câu – thay cho chọn biển)" : q600 ? "Hình ảnh (không bắt buộc với câu bộ 600)" : "Hình ảnh"}
                className="md:col-span-3"
                hint={
                  <>
                    Chưa có? Tải lên ở mục <Link to="../../media" relative="path" className="font-bold underline">Hình & video</Link>.
                  </>
                }
              >
                <div className="flex items-center gap-3">
                  <MediaThumb media={selectedMedia ? { id: selectedMedia.id, kind: selectedMedia.kind, storage: selectedMedia.storage, path: selectedMedia.path } : null} className="size-16" />
                  <select className={field} value={draft.media_id ?? ""} onChange={(e) => set("media_id", e.target.value || null)}>
                    <option value="">– Chọn –</option>
                    {mediaChoices.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.kind === "video" ? "🎬" : "🖼"} {m.title ?? m.path} {m.status === "approved" ? "" : `(${m.status === "pending" ? "chờ duyệt" : "nháp"})`}
                      </option>
                    ))}
                  </select>
                </div>
              </Field>
            )}
          </section>

          <section className="card grid gap-3 p-4 md:p-5" aria-label="Đáp án">
            <h3 className="text-lg">Đáp án</h3>
            {isChoiceKind(draft.kind) && (
              <div className="grid gap-2">
                {draft.options.map((o, i) => (
                  <div key={o.id} className="flex items-center gap-2">
                    <label className="flex min-h-12 shrink-0 items-center gap-2 font-bold">
                      <input type="radio" name="correct" className="size-5" checked={draft.answer.choice === o.id} onChange={() => set("answer", { choice: o.id })} />
                      {o.id.toUpperCase()}
                    </label>
                    <input
                      className={field}
                      value={o.text}
                      maxLength={300}
                      placeholder={i < 2 ? "Bắt buộc" : "Có thể bỏ trống"}
                      onChange={(e) => set("options", draft.options.map((x) => (x.id === o.id ? { ...x, text: e.target.value } : x)))}
                    />
                  </div>
                ))}
                <p className="text-sm text-muted">Chọn nút tròn ở đáp án ĐÚNG. Điền liền từ A; ô trống ở cuối được bỏ.</p>
              </div>
            )}
            {draft.kind === "priority_order" && <OrderEditor draft={draft} setDraft={setDraft} onInsert={insertDieu27Order} />}
            {draft.kind === "priority_match" && <MatchEditor draft={draft} setDraft={setDraft} onInsertSignals={insertDieu27Signals} />}
            <Field label="Giải thích (hiện sau khi trả lời)">
              <textarea className={area} value={draft.explanation} maxLength={1500} onChange={(e) => set("explanation", e.target.value)} />
            </Field>
          </section>

          <section className="card grid gap-4 p-4 md:grid-cols-2 lg:grid-cols-3 md:p-5" aria-label="Thời gian và điểm">
            <Field label="Đọc đề (giây)" hint={selectedMedia?.kind === "video" ? "Câu video: đáp án hiện khi video phát xong." : fmtSec(draft.read_sec)}>
              <input className={field} type="number" min={0} max={120} value={draft.read_sec} onChange={(e) => set("read_sec", Number(e.target.value))} />
            </Field>
            <Field label="Trả lời (giây)" hint={`${fmtSec(draft.answer_sec)} · câu khó tới 3 phút`}>
              <input className={field} type="number" min={5} max={180} value={draft.answer_sec} onChange={(e) => set("answer_sec", Number(e.target.value))} />
            </Field>
            <Field label="Độ khó">
              <select className={field} value={draft.difficulty} onChange={(e) => set("difficulty", Number(e.target.value))}>
                <option value={1}>1 – Dễ</option>
                <option value={2}>2 – Vừa</option>
                <option value={3}>3 – Khó</option>
              </select>
            </Field>
            <Field label="Điểm tối đa">
              <input className={field} type="number" min={10} max={1000} value={draft.max_points} onChange={(e) => set("max_points", Number(e.target.value))} />
            </Field>
            <Field label="Điểm sàn khi đúng" hint={draft.kind.startsWith("priority") ? "Câu xếp hạng 40–30–20–10 không dùng điểm sàn." : "Trả lời đúng sát giờ vẫn được ít nhất ngần này."}>
              <input className={field} type="number" min={0} max={draft.max_points} value={draft.min_points} onChange={(e) => set("min_points", Number(e.target.value))} />
            </Field>
            {draft.kind === "sign_puzzle" && (
              <Field label="Mở thêm 1 mảnh mỗi (giây)" hint="Mặc định 10">
                <input className={field} type="number" min={3} max={60} value={draft.piece_sec ?? 10} onChange={(e) => set("piece_sec", Number(e.target.value))} />
              </Field>
            )}
            <div className="md:col-span-3">
              <TagPicker tags={tags} value={draft.tags} onChange={(v) => set("tags", v)} />
            </div>
          </section>

          <section className="card grid gap-4 p-4 md:p-5" aria-label="Căn cứ">
            <h3 className="flex items-center gap-2 text-lg">
              <Gavel className="size-5" aria-hidden /> Căn cứ (bắt buộc để duyệt)
            </h3>
            {signKind && (
              <label className="flex items-center gap-2 font-bold">
                <input type="checkbox" className="size-5" checked={draft.useSignBasis} onChange={(e) => set("useSignBasis", e.target.checked)} />
                Dùng căn cứ của biển {sign?.code ?? ""} (QCVN 41:2024/BGTVT)
              </label>
            )}
            {!(signKind && draft.useSignBasis) && <BasisFields value={draft.basis} onChange={(b) => set("basis", b)} lockSignCode={signKind ? (sign?.code ?? undefined) : undefined} />}
            <ProblemList problems={localProblems} title="Kiểm tra nhanh – chưa duyệt được vì:" />
          </section>

          {!readOnly && (
            <div className="sticky bottom-2 z-10 flex flex-wrap items-center gap-2 rounded-2xl bg-white/95 p-3 shadow-lg">
              <Button type="submit" loading={busy}>
                Lưu
              </Button>
              {dirty && !isNew && <span className="text-sm font-bold text-danger-ink">Có thay đổi chưa lưu</span>}
            </div>
          )}
        </fieldset>

        <aside className="grid content-start gap-4">
          {row && (
            <section className="card grid gap-2 p-4">
              <h3 className="text-lg">Trạng thái</h3>
              <ProblemList problems={row.problems} title="Máy chủ kiểm tra – chưa duyệt được vì:" />
              <div className="flex flex-wrap gap-2">
                {access.can_bank && row.status === "draft" && (
                  <button type="button" className={smallBtn} disabled={busy || dirty} onClick={() => void changeStatus("pending")}>
                    Gửi duyệt
                  </button>
                )}
                {access.can_review && row.status !== "approved" && (
                  <button type="button" className={smallBtn} disabled={busy || dirty} onClick={() => void changeStatus("approved")}>
                    Duyệt
                  </button>
                )}
                {access.can_review && row.status !== "retired" && (
                  <button type="button" className={smallBtn} disabled={busy} onClick={() => void changeStatus("retired")}>
                    Ngừng dùng
                  </button>
                )}
                {access.can_review && row.status !== "draft" && (
                  <button type="button" className={smallBtn} disabled={busy} onClick={() => void changeStatus("draft")}>
                    Về nháp
                  </button>
                )}
              </div>
              {dirty && <p className="text-sm text-muted">Lưu trước khi đổi trạng thái.</p>}
            </section>
          )}
          <section className="card grid gap-2 p-4">
            <h3 className="text-lg">Xem trước như học sinh</h3>
            {payload ? (
              <>
                {dirty && <p className="text-sm font-bold text-danger-ink">Đang xem bản ĐÃ LƯU – lưu để xem thay đổi.</p>}
                <PreviewPanel key={`${payload.question_id}-${payload.question_version}`} payload={payload} />
              </>
            ) : (
              <p className="text-muted">Lưu câu hỏi để xem trước.</p>
            )}
          </section>
          {row && <HistoryPanel entity="question" id={row.id} refreshKey={row.version} />}
        </aside>
      </form>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
function OrderEditor({ draft, setDraft, onInsert }: { draft: Draft; setDraft: (d: Draft) => void; onInsert: (keys: string[]) => void }) {
  const levels = draft.answer.levels ?? {};
  const all = PRIORITY_LEVELS.flatMap((l) => l.groups.map((g, gi) => ({ key: `${l.point}${gi}`, level: l.level, point: l.point, text: g })));
  const [picked, setPicked] = useState<string[]>(all.map((a) => a.key));
  const update = (options: OptionItem[], lv: Record<string, number>) => setDraft({ ...draft, options, answer: { levels: lv } });
  return (
    <div className="grid gap-3">
      <details className="rounded-2xl bg-cream p-3">
        <summary className="cursor-pointer font-bold">Chèn các xe theo Điều 27 khoản 2 (nguyên văn Luật 36/2024/QH15)</summary>
        <ul className="mt-2 grid gap-1">
          {all.map((a) => (
            <li key={a.key}>
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-1 size-4"
                  checked={picked.includes(a.key)}
                  onChange={(e) => setPicked(e.target.checked ? [...picked, a.key] : picked.filter((x) => x !== a.key))}
                />
                <span>
                  <span className="font-bold">Mức {a.level} (điểm {a.point}):</span> {a.text}
                </span>
              </label>
            </li>
          ))}
        </ul>
        <button type="button" className={`${smallBtn} mt-2`} disabled={picked.length < 3 || picked.length > 6} onClick={() => onInsert(picked)}>
          Dùng {picked.length} xe đã chọn (3–6 xe)
        </button>
      </details>
      <p className="text-sm text-muted">Ghi MỨC ưu tiên của từng xe (1 = đi trước nhất). Xe cùng một điểm của khoản 2 cùng mức – đổi chỗ cho nhau vẫn đúng.</p>
      {draft.options.map((o) => (
        <div key={o.id} className="flex items-center gap-2">
          <input
            className={`${fieldBase} w-20 shrink-0`}
            type="number"
            min={1}
            max={5}
            aria-label={`Mức của ${o.text}`}
            value={levels[o.id] ?? ""}
            onChange={(e) => update(draft.options, { ...levels, [o.id]: Number(e.target.value) })}
          />
          <input className={field} value={o.text} maxLength={300} onChange={(e) => update(draft.options.map((x) => (x.id === o.id ? { ...x, text: e.target.value } : x)), levels)} />
          <button
            type="button"
            className="grid size-11 shrink-0 place-items-center rounded-xl border-2 border-line"
            aria-label={`Xoá ${o.text}`}
            onClick={() => {
              const rest = { ...levels };
              delete rest[o.id];
              update(draft.options.filter((x) => x.id !== o.id), rest);
            }}
          >
            <Trash2 className="size-4" aria-hidden />
          </button>
        </div>
      ))}
      <button
        type="button"
        className={smallBtn}
        disabled={draft.options.length >= 6}
        onClick={() => {
          const id = `x${Date.now().toString(36)}`;
          update([...draft.options, { id, text: "" }], { ...levels, [id]: 1 });
        }}
      >
        <Plus className="size-4" aria-hidden /> Thêm xe
      </button>
    </div>
  );
}

function MatchEditor({ draft, setDraft, onInsertSignals }: { draft: Draft; setDraft: (d: Draft) => void; onInsertSignals: () => void }) {
  const pairs = draft.answer.pairs ?? {};
  const left = draft.options.filter((o) => o.side === "left");
  const right = draft.options.filter((o) => o.side === "right");
  const update = (options: OptionItem[], p: Record<string, string>) => setDraft({ ...draft, options, answer: { pairs: p } });
  const editText = (id: string, text: string) => update(draft.options.map((x) => (x.id === id ? { ...x, text } : x)), pairs);
  const remove = (id: string) => {
    const p = Object.fromEntries(Object.entries(pairs).filter(([k, v]) => k !== id && v !== id));
    update(draft.options.filter((x) => x.id !== id), p);
  };
  return (
    <div className="grid gap-3">
      <button type="button" className={smallBtn} onClick={onInsertSignals}>
        Chèn ghép xe – màu đèn ưu tiên (Điều 27 khoản 3, nguyên văn)
      </button>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid content-start gap-2">
          <p className="font-bold">Cột trái – loại xe</p>
          {left.map((o) => (
            <div key={o.id} className="grid gap-1 rounded-2xl border-2 border-line p-2">
              <textarea className={`${area} min-h-16`} value={o.text} maxLength={300} onChange={(e) => editText(o.id, e.target.value)} aria-label="Loại xe" />
              <div className="flex gap-2">
                <select className={field} value={pairs[o.id] ?? ""} onChange={(e) => update(draft.options, { ...pairs, [o.id]: e.target.value })} aria-label="Ghép với">
                  <option value="">– Ghép với –</option>
                  {right.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.text || "(trống)"}
                    </option>
                  ))}
                </select>
                <button type="button" className="grid size-12 shrink-0 place-items-center rounded-xl border-2 border-line" aria-label="Xoá" onClick={() => remove(o.id)}>
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
            </div>
          ))}
          <button type="button" className={smallBtn} disabled={left.length >= 5} onClick={() => update([...draft.options, { id: `v${Date.now().toString(36)}`, text: "", side: "left" }], pairs)}>
            <Plus className="size-4" aria-hidden /> Thêm xe
          </button>
        </div>
        <div className="grid content-start gap-2">
          <p className="font-bold">Cột phải – nhiệm vụ / điều kiện / tín hiệu</p>
          {right.map((o) => (
            <div key={o.id} className="flex gap-2">
              <input className={field} value={o.text} maxLength={300} onChange={(e) => editText(o.id, e.target.value)} aria-label="Chức năng" />
              <button type="button" className="grid size-12 shrink-0 place-items-center rounded-xl border-2 border-line" aria-label="Xoá" onClick={() => remove(o.id)}>
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
          ))}
          <button type="button" className={smallBtn} disabled={right.length >= 6} onClick={() => update([...draft.options, { id: `d${Date.now().toString(36)}`, text: "", side: "right" }], pairs)}>
            <Plus className="size-4" aria-hidden /> Thêm ô bên phải
          </button>
        </div>
      </div>
      <p className="text-sm text-muted">Mỗi xe nối đúng một ô bên phải, hai xe không nối cùng một ô. Có thể thêm ô “nhiễu” không nối với xe nào.</p>
    </div>
  );
}
