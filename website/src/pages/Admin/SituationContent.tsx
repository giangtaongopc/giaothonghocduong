// /admin/noi-dung-tinh-huong – QUẢN LÝ NỘI DUNG TÌNH HUỐNG (migration 032; quyền "Kho đề thi đấu" + đăng nhập 2 lớp):
// thêm / sửa / ẩn / hiện / xoá phần CHỮ của tình huống (tên, lời dẫn, câu hỏi, 3 cách xử lý, giải thích, bài học, căn
// cứ). Phần 3D (đường đi, tốc độ, hậu quả) là KỊCH BẢN trong code: thêm mới = chọn một kịch bản có sẵn + viết chữ mới;
// hậu quả mỗi cách xử lý theo kịch bản (hiện để người viết khớp lời giải thích). Căn cứ luật chỉ chọn trong các đoạn
// trích nguyên văn đã đối chiếu (law36.ts) – không gõ tay nội dung luật.
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { Eye, EyeOff, Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { LAW36, type LawKey } from "@/content/law36";
import { adminSitDelete, adminSitItems, adminSitPublish, adminSitSave, type SitAdminItem } from "@/lib/situationApi";
import { formatDateTime } from "@/lib/chart";
import { SITUATIONS } from "@/situations/catalog";
import { baseScenario, itemFromSituation, loadSituations, type SitItem } from "@/situations/content";
import { STAGES, type Outcome, type StageId } from "@/situations/types";
import { area, errText, Field, field, smallBtn } from "./contest/shared";
import { AdminHeader } from "./AdminLayout";

const OUTCOME: Record<Outcome, { text: string; cls: string }> = {
  safe: { text: "An toàn", cls: "bg-safe-soft text-safe-ink" },
  near: { text: "Suýt va chạm", cls: "bg-primary-soft" },
  crash: { text: "Va chạm", cls: "bg-danger-soft text-danger-ink" },
};
const STAGE_IDS = Object.keys(STAGES) as StageId[];
/** Tiền tố mã tình huống theo chặng (mã phải dạng "xx-ten-tinh-huong"). */
const PREFIX: Record<StageId, string> = {
  "khu-dan-cu": "kd",
  "cong-truong-tieu-hoc": "th",
  "vong-xoay": "vx",
  "nga-tu-den": "nt",
  "nga-ba-khuc-cua": "nb",
  "cau-duong-ray": "cr",
  "cong-truong": "ct",
};
const LAW_KEYS = Object.keys(LAW36) as LawKey[];
const lawLabel = (k: LawKey) => `${LAW36[k].article}, ${LAW36[k].clause}`;

function slug(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36);
}

type Draft = SitItem & { published: boolean };

export default function SituationContent() {
  const [items, setItems] = useState<SitAdminItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [edit, setEdit] = useState<{ draft: Draft; isNew: boolean } | null>(null);
  const [stage, setStage] = useState<StageId | "">("");

  const reload = () =>
    adminSitItems()
      .then((r) => {
        setItems(r);
        setError(null);
      })
      .catch((e) => setError(errText(e)));
  useEffect(() => {
    void reload();
  }, []);

  const shown = useMemo(() => (items ?? []).filter((i) => !stage || i.stage === stage), [items, stage]);

  async function act(f: () => Promise<unknown>, ok: string) {
    setMsg(null);
    try {
      await f();
      setMsg(ok);
      await reload();
      void loadSituations(true);
    } catch (e) {
      setError(errText(e));
    }
  }

  async function remove(i: SitAdminItem) {
    setMsg(null);
    try {
      const r = await adminSitDelete(i.id);
      setMsg(r === "deleted" ? `Đã xoá “${i.title}”.` : `Đã có học sinh làm “${i.title}” nên chỉ ẩn để giữ số liệu thống kê.`);
      await reload();
      void loadSituations(true);
    } catch (e) {
      setError(errText(e));
    }
  }

  function startNew() {
    const base = SITUATIONS[0];
    const it = itemFromSituation(base);
    setEdit({ draft: { ...it, id: "", base_id: base.id, title: "", no: nextNo(it.stage), published: false }, isNew: true });
  }
  function nextNo(st: StageId) {
    return Math.max(0, ...(items ?? []).filter((i) => i.stage === st).map((i) => i.no)) + 1;
  }

  return (
    <>
      <AdminHeader
        title="Nội dung tình huống"
        intro={
          <>
            Thêm, sửa, ẩn, xoá phần chữ của tình huống trên đường. Phần 3D (xe chạy, hậu quả) là kịch bản có sẵn – thêm tình huống mới bằng cách chọn một kịch
            bản rồi viết nội dung mới. Xem thống kê học sinh ở{" "}
            <Link to="/admin/tinh-huong" className="font-bold underline underline-offset-2">
              Tình huống
            </Link>
            .
          </>
        }
        actions={
          <Button onClick={startNew} disabled={items === null}>
            <Plus className="size-4" aria-hidden /> Thêm tình huống
          </Button>
        }
      />
      {msg && (
        <Notice tone="safe" className="mb-4">
          {msg}
        </Notice>
      )}
      {error && (
        <Notice tone="danger" className="mb-4">
          {error}
        </Notice>
      )}
      {edit && (
        <Editor
          key={edit.draft.id || "new"}
          initial={edit.draft}
          isNew={edit.isNew}
          taken={new Set((items ?? []).map((i) => i.id))}
          onCancel={() => setEdit(null)}
          onSave={(d) =>
            act(
              async () => {
                await adminSitSave(d, edit.isNew);
                setEdit(null);
              },
              edit.isNew ? `Đã thêm “${d.title}”.` : `Đã lưu “${d.title}”.`,
            )
          }
          nextNo={nextNo}
        />
      )}
      {items === null && !error ? (
        <Spinner label="Đang tải…" />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-sm font-bold">
              Chặng
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as StageId | "")}
                className="min-h-11 rounded-xl border-2 border-line bg-white px-2"
              >
                <option value="">Tất cả ({items?.length ?? 0})</option>
                {STAGE_IDS.map((s) => (
                  <option key={s} value={s}>
                    {STAGES[s].name} ({(items ?? []).filter((i) => i.stage === s).length})
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="card overflow-auto p-0">
            <table className="w-full min-w-[820px] text-left">
              <thead className="bg-cream text-sm text-muted">
                <tr>
                  <th className="px-3 py-2">Tình huống</th>
                  <th className="px-3 py-2">Kịch bản 3D</th>
                  <th className="px-3 py-2">Trạng thái</th>
                  <th className="px-3 py-2 text-right">Lượt chọn</th>
                  <th className="px-3 py-2">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((i) => (
                  <tr key={i.id} className="border-t border-line align-top">
                    <td className="px-3 py-2">
                      <strong className="block">{i.title}</strong>
                      <span className="text-xs text-muted">
                        {STAGES[i.stage]?.name} · {i.no} · {i.id}
                        {i.updated_by_name && ` · sửa ${formatDateTime(i.updated_at)} bởi ${i.updated_by_name}`}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-sm">
                      {i.builtin ? <span className="text-muted">Có sẵn</span> : (baseScenario(i.base_id)?.title ?? i.base_id)}
                    </td>
                    <td className="px-3 py-2">
                      <span className={`rounded-lg px-2 py-0.5 text-sm font-bold ${i.published ? "bg-safe-soft text-safe-ink" : "bg-cream text-muted"}`}>
                        {i.published ? "Đang hiện" : "Đang ẩn"}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{i.results}</td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-1.5">
                        <button type="button" className={smallBtn} onClick={() => setEdit({ draft: { ...i }, isNew: false })}>
                          <Pencil className="size-4" aria-hidden /> Sửa
                        </button>
                        <button
                          type="button"
                          className={smallBtn}
                          onClick={() => void act(() => adminSitPublish(i.id, !i.published), i.published ? `Đã ẩn “${i.title}”.` : `Đã hiện “${i.title}”.`)}
                        >
                          {i.published ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />} {i.published ? "Ẩn" : "Hiện"}
                        </button>
                        {!i.builtin && (
                          <button
                            type="button"
                            className={smallBtn}
                            onClick={() => {
                              if (!window.confirm(`Xoá tình huống “${i.title}”? (Nếu đã có học sinh làm thì chỉ ẩn để giữ số liệu.)`)) return;
                              void remove(i);
                            }}
                          >
                            <Trash2 className="size-4" aria-hidden /> Xoá
                          </button>
                        )}
                        {i.published && (
                          <Link to={`/tinh-huong/${i.id}`} className={smallBtn} target="_blank" rel="noreferrer">
                            Xem
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

function Editor({
  initial,
  isNew,
  taken,
  onCancel,
  onSave,
  nextNo,
}: {
  initial: Draft;
  isNew: boolean;
  taken: Set<string>;
  onCancel: () => void;
  onSave: (d: Draft) => Promise<void>;
  nextNo: (s: StageId) => number;
}) {
  const [d, setD] = useState<Draft>(initial);
  const [idTouched, setIdTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const base = baseScenario(d.base_id);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((p) => ({ ...p, [k]: v }));
  const autoId = `${PREFIX[d.stage]}-${slug(d.title) || "moi"}`;
  const id = isNew ? (idTouched ? d.id : autoId) : d.id;
  const idOk = /^[a-z]{2}-[a-z0-9-]{2,40}$/.test(id) && (!isNew || !taken.has(id));

  /** Đổi kịch bản 3D (chỉ khi thêm mới): lấy chữ của kịch bản làm mẫu. */
  function pickBase(bid: string) {
    const b = baseScenario(bid);
    if (!b) return;
    const it = itemFromSituation(b);
    setD((p) => ({ ...it, id: p.id, title: p.title, base_id: bid, stage: b.stage, no: nextNo(b.stage), published: p.published }));
  }
  function restore() {
    if (!base || !window.confirm("Đưa phần chữ về nội dung gốc trong code?")) return;
    setD((p) => ({ ...itemFromSituation(base), published: p.published }));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!idOk) return;
    setBusy(true);
    try {
      await onSave({ ...d, id, laws: d.laws.filter((l) => l.key && l.gist.trim()) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(e) => void submit(e)} className="card mb-6 grid gap-4 border-2 border-ink p-5" aria-label={isNew ? "Thêm tình huống" : "Sửa tình huống"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl">{isNew ? "Thêm tình huống mới" : `Sửa: ${initial.title}`}</h2>
        <button type="button" onClick={onCancel} className={smallBtn} aria-label="Đóng">
          <X className="size-4" aria-hidden /> Đóng
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <Field
          label="Kịch bản 3D (xe chạy, hậu quả)"
          hint={isNew ? "Chọn cảnh có sẵn – chữ của cảnh được điền sẵn làm mẫu để sửa." : "Không đổi được kịch bản của tình huống đã có."}
        >
          <select className={field} value={d.base_id} disabled={!isNew} onChange={(e) => pickBase(e.target.value)}>
            {STAGE_IDS.map((st) => (
              <optgroup key={st} label={STAGES[st].name}>
                {SITUATIONS.filter((s) => s.stage === st).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.no}. {s.title}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>
        <Field
          label="Mã (dùng trong link /tinh-huong/…, mã QR)"
          hint={
            isNew
              ? idOk
                ? "Tự đặt theo tên – có thể sửa."
                : "Mã đã có hoặc sai dạng (chữ thường không dấu, số, gạch nối)."
              : "Không đổi được mã (mã QR đã in)."
          }
        >
          <input
            className={field}
            value={id}
            disabled={!isNew}
            maxLength={43}
            onChange={(e) => {
              setIdTouched(true);
              set("id", e.target.value.toLowerCase());
            }}
          />
        </Field>
        <Field label="Chặng">
          <select className={field} value={d.stage} onChange={(e) => set("stage", e.target.value as StageId)}>
            {STAGE_IDS.map((s) => (
              <option key={s} value={s}>
                {STAGES[s].name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Thứ tự trong chặng">
          <input
            className={field}
            type="number"
            min={1}
            max={99}
            value={d.no}
            onChange={(e) => set("no", Math.max(1, Math.min(99, Number(e.target.value) || 1)))}
          />
        </Field>
      </div>

      <Field label="Tên tình huống">
        <input className={field} value={d.title} minLength={3} maxLength={120} required onChange={(e) => set("title", e.target.value)} />
      </Field>
      <Field label="Lời dẫn (em đang ở đâu, làm gì – hiện trước khi cảnh chạy)">
        <textarea className={area} value={d.brief} minLength={10} maxLength={600} required onChange={(e) => set("brief", e.target.value)} />
      </Field>
      <Field label="Câu hỏi (hiện lúc cảnh dừng)">
        <input className={field} value={d.question} minLength={5} maxLength={300} required onChange={(e) => set("question", e.target.value)} />
      </Field>

      <fieldset className="grid gap-3">
        <legend className="mb-1 font-bold">3 cách xử lý (thứ tự trên trang được đảo ngẫu nhiên)</legend>
        {d.choices.map((c, k) => {
          const oc = base?.choices.find((b) => b.id === c.id)?.outcome ?? "crash";
          return (
            <div key={c.id} className="grid gap-2 rounded-2xl border-2 border-line p-3">
              <p className="flex flex-wrap items-center gap-2 text-sm">
                <span className={`rounded-lg px-2 py-0.5 font-bold ${OUTCOME[oc].cls}`}>Hậu quả trong cảnh 3D: {OUTCOME[oc].text}</span>
                <span className="text-muted">Viết cách xử lý và lời giải thích khớp với hậu quả này.</span>
              </p>
              <input
                className={field}
                aria-label={`Cách xử lý ${k + 1}`}
                value={c.text}
                minLength={3}
                maxLength={300}
                required
                onChange={(e) =>
                  set(
                    "choices",
                    d.choices.map((x, j) => (j === k ? { ...x, text: e.target.value } : x)),
                  )
                }
              />
              <textarea
                className={`${area} min-h-20`}
                aria-label={`Giải thích cách ${k + 1}`}
                value={c.explain}
                minLength={3}
                maxLength={600}
                required
                onChange={(e) =>
                  set(
                    "choices",
                    d.choices.map((x, j) => (j === k ? { ...x, explain: e.target.value } : x)),
                  )
                }
              />
            </div>
          );
        })}
      </fieldset>

      <Field label="Bài học rút ra (một câu)">
        <textarea className={`${area} min-h-20`} value={d.lesson} minLength={5} maxLength={400} required onChange={(e) => set("lesson", e.target.value)} />
      </Field>

      <fieldset className="grid gap-2">
        <legend className="mb-1 font-bold">Căn cứ Luật 36/2024/QH15 (chọn đoạn trích nguyên văn có sẵn, tối đa 4)</legend>
        {d.laws.map((l, k) => (
          <div key={k} className="grid gap-2 rounded-2xl border-2 border-line p-3 md:grid-cols-[minmax(0,16rem)_1fr_auto]">
            <select
              className={field}
              value={l.key}
              aria-label="Đoạn luật"
              onChange={(e) =>
                set(
                  "laws",
                  d.laws.map((x, j) => (j === k ? { ...x, key: e.target.value } : x)),
                )
              }
            >
              {LAW_KEYS.map((key) => (
                <option key={key} value={key}>
                  {lawLabel(key)}
                </option>
              ))}
            </select>
            <input
              className={field}
              aria-label="Tóm tắt dễ hiểu"
              placeholder="Tóm tắt dễ hiểu (đúng ý đoạn luật)"
              value={l.gist}
              maxLength={400}
              onChange={(e) =>
                set(
                  "laws",
                  d.laws.map((x, j) => (j === k ? { ...x, gist: e.target.value } : x)),
                )
              }
            />
            <button
              type="button"
              className={smallBtn}
              onClick={() =>
                set(
                  "laws",
                  d.laws.filter((_, j) => j !== k),
                )
              }
            >
              <X className="size-4" aria-hidden /> Bỏ
            </button>
            {l.key in LAW36 && <p className="text-sm text-muted md:col-span-3">Nguyên văn: {LAW36[l.key as LawKey].lines.join(" ")}</p>}
          </div>
        ))}
        {d.laws.length < 4 && (
          <button type="button" className={`${smallBtn} justify-self-start`} onClick={() => set("laws", [...d.laws, { key: LAW_KEYS[0], gist: "" }])}>
            <Plus className="size-4" aria-hidden /> Thêm căn cứ luật
          </button>
        )}
      </fieldset>
      <Field label="Kỹ năng / khuyến cáo (không phải câu chữ của luật – để trống nếu không có)">
        <textarea className={`${area} min-h-20`} value={d.skill ?? ""} maxLength={600} onChange={(e) => set("skill", e.target.value || null)} />
      </Field>

      <label className="flex items-center gap-2 font-bold">
        <input type="checkbox" className="size-5" checked={d.published} onChange={(e) => set("published", e.target.checked)} /> Hiện trên trang /tinh-huong
      </label>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={busy} disabled={!idOk}>
          {isNew ? "Thêm tình huống" : "Lưu thay đổi"}
        </Button>
        {!isNew && base && d.id === d.base_id && (
          <Button type="button" variant="secondary" onClick={restore}>
            <RotateCcw className="size-4" aria-hidden /> Khôi phục chữ gốc
          </Button>
        )}
        <Button type="button" variant="secondary" onClick={onCancel}>
          Huỷ
        </Button>
      </div>
    </form>
  );
}
