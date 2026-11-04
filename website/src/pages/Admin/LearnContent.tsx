// /admin/noi-dung-hoc-tap – QUẢN LÝ NỘI DUNG HỌC TẬP (migration 042; quyền "Kho đề thi đấu" + đăng nhập 2 lớp):
// thêm / sửa / ẩn / hiện / xoá / sắp xếp / khôi phục bản gốc / xem lịch sử + quay về bản cũ cho:
//   Con đường đến trường (trạm, câu ghép biển, tuyến), Nhận biết các loại xe (xe, bảng biển – xe), Soi nhãn mũ, tên + ghi
//   chú bộ phận xe bóc tách 3D.
// Căn cứ pháp lý, mã biển, kiểu cảnh, mẫu hình xe: CHỈ CHỌN trong danh mục (learn_refs – đoạn trích nguyên văn đã đối chiếu
// trong code); không gõ tay nội dung luật. Máy chủ kiểm lại mọi trường (learn_check).
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router";
import { ArrowDown, ArrowUp, Eye, EyeOff, History, Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import {
  adminLearnDelete,
  adminLearnHistory,
  adminLearnItems,
  adminLearnPublish,
  adminLearnRefs,
  adminLearnReorder,
  adminLearnRestore,
  adminLearnRevert,
  adminLearnSave,
  type LearnAdminItem,
  type LearnHistoryRow,
} from "@/lib/learnApi";
import { formatDateTime } from "@/lib/chart";
import { loadLearn } from "@/learn/store";
import { LEARN_KINDS, type LearnItem, type LearnKind, type LearnRef, type RefKind } from "@/learn/types";
import { RouteScene } from "@/route/RouteScene";
import type { SceneArt } from "@/route/scene";
import { SignIcon } from "@/signs/SignIcon";
import { QCVN41, type SignCode } from "@/signs/qcvn41";
import { area, errText, Field, field, smallBtn } from "./contest/shared";
import { AdminHeader } from "./AdminLayout";

const KIND: Record<LearnKind, { label: string; hint: string; view?: (i: LearnItem) => string }> = {
  "route-station": { label: "Trạm (Con đường đến trường)", hint: "Nhận diện loại đường, cách đi an toàn + căn cứ.", view: (i) => `/duong-den-truong/${i.id}` },
  "route-question": {
    label: "Câu ghép biển",
    hint: "Mỗi câu thuộc một trạm: cảnh 2D, biển đúng, 2 biển nhiễu mức Dễ (cùng hình dạng), 2 mức Khó.",
    view: (i) => `/duong-den-truong/${i.parent}`,
  },
  "route-line": { label: "Tuyến đường", hint: "Danh sách trạm theo thứ tự trên bản đồ.", view: (i) => `/duong-den-truong?tuyen=${i.id}` },
  vehicle: { label: "Loại xe", hint: "Trang Nhận biết các loại xe – mẫu hình 3D / 2D chọn trong các mẫu có sẵn.", view: () => "/chuyen-de/nhan-biet-xe" },
  "sign-rule": {
    label: "Bảng biển – xe",
    hint: "Trò Ghép biển – ghép xe: biển này cấm xe nào, không cấm xe nào (theo ý nghĩa biển QCVN 41).",
    view: () => "/chuyen-de/nhan-biet-xe#ghep",
  },
  "helmet-label": {
    label: "Soi nhãn mũ",
    hint: "Mỗi chiếc mũ: nhãn có những mục nào (QCVN 2:2021 mục 2.3.1), có dấu CR không.",
    view: () => "/chuyen-de/mu-bao-hiem",
  },
  "explode-part": { label: "Bộ phận bóc tách 3D", hint: "Chỉ sửa tên + ghi chú (hình 3D, căn cứ nằm trong code).", view: () => "/chuyen-de/cau-tao-xe" },
};
const PART_VEHICLE: Record<string, string> = { "xe-dap": "Xe đạp", "xe-dap-dien": "Xe đạp điện", "xe-may": "Xe máy" };
const REORDER: readonly LearnKind[] = ["route-question", "route-line", "vehicle", "sign-rule", "helmet-label"];
const ACTION: Record<LearnHistoryRow["action"], string> = {
  create: "Thêm",
  update: "Sửa",
  publish: "Hiện",
  hide: "Ẩn",
  delete: "Xoá",
  restore: "Khôi phục gốc",
  revert: "Quay về bản cũ",
  reorder: "Sắp xếp",
};

type Obj = Record<string, unknown>;
type Refs = Record<RefKind, LearnRef[]>;
type All = Partial<Record<LearnKind, LearnAdminItem[]>>;
const str = (v: unknown) => (typeof v === "string" ? v : "");
const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

function slug(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

function title(i: LearnItem, refs: Refs): string {
  const d = i.data;
  switch (i.kind) {
    case "route-station":
      return `${d.no}. ${str(d.emoji)} ${str(d.name)}`;
    case "route-question":
      return str(d.prompt);
    case "route-line":
      return `${str(d.emoji)} ${str(d.name)}`;
    case "sign-rule":
      return `${i.id} – ${refs.sign.find((r) => r.key === i.id)?.label ?? ""}`;
    case "helmet-label":
      return str(d.title);
    default:
      return str(d.name);
  }
}

/** Mục trống khi thêm mới. */
function blank(kind: LearnKind, parent: string | null, ord: number): LearnItem {
  const data: Record<LearnKind, Obj> = {
    "route-station": { no: ord, name: "", emoji: "🛣️", short: "", recognize: [{ text: "" }], safe: [{ text: "" }] },
    "route-question": { art: { backdrop: "pho", road: "thang" }, prompt: "", answer: "", easy: ["", ""], hard: ["", ""], why: "" },
    "route-line": { name: "", emoji: "🗺️", stations: [] },
    vehicle: { model: "xe-con", name: "", group: "o-to", recognize: [""], law: [], todo: [{ text: "" }] },
    "sign-rule": { ban: true, yes: [], no: [] },
    "helmet-label": { title: "", color: "#E5383B", items: [], cr: true },
    "explode-part": { name: "", note: "" },
  };
  return { kind, id: "", parent, ord, data: data[kind] };
}

// ---------------------------------------------------------------------------------------------------------------
// Trang
// ---------------------------------------------------------------------------------------------------------------

export default function LearnContent() {
  const [kind, setKind] = useState<LearnKind>("route-station");
  const [all, setAll] = useState<All>({});
  const [refs, setRefs] = useState<Refs | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [edit, setEdit] = useState<{ item: LearnItem; isNew: boolean } | null>(null);
  const [hist, setHist] = useState<LearnAdminItem | null>(null);
  const [parent, setParent] = useState("");

  const reload = async (kinds: readonly LearnKind[] = LEARN_KINDS) => {
    try {
      const got = await Promise.all(kinds.map((k) => adminLearnItems(k)));
      setAll((a) => ({ ...a, ...Object.fromEntries(kinds.map((k, n) => [k, got[n]])) }));
      setError(null);
    } catch (e) {
      setError(errText(e));
    }
  };
  useEffect(() => {
    void reload();
    adminLearnRefs()
      .then((r) => {
        const m = Object.fromEntries(
          ["sign", "law36", "other", "backdrop", "road", "prop", "vehicle-group", "model", "blind-spot", "label-item", "explode-part"].map((k) => [
            k,
            [] as LearnRef[],
          ]),
        ) as Refs;
        r.forEach((x) => m[x.kind]?.push(x));
        setRefs(m);
      })
      .catch((e) => setError(errText(e)));
  }, []);

  const items = all[kind];
  const parents =
    kind === "route-question" ? (all["route-station"] ?? []) : kind === "explode-part" ? [...new Set((items ?? []).map((i) => i.parent ?? ""))] : null;
  const shown = useMemo(() => (items ?? []).filter((i) => !parent || i.parent === parent), [items, parent]);

  async function act(f: () => Promise<unknown>, ok: string, kinds: readonly LearnKind[] = [kind]) {
    setMsg(null);
    try {
      await f();
      setMsg(ok);
      await reload(kinds);
      void loadLearn(true);
    } catch (e) {
      setError(errText(e));
    }
  }

  async function remove(i: LearnAdminItem, t: string) {
    if (!window.confirm(i.builtin ? `“${t}” là nội dung có sẵn – sẽ ẨN (khôi phục được). Tiếp tục?` : `Xoá hẳn “${t}”?`)) return;
    setMsg(null);
    try {
      const r = await adminLearnDelete(i.kind, i.id);
      setMsg(r === "deleted" ? `Đã xoá “${t}”.` : `“${t}” là nội dung có sẵn nên chỉ ẩn – bấm Hiện hoặc Khôi phục gốc để dùng lại.`);
      await reload([i.kind]);
      void loadLearn(true);
    } catch (e) {
      setError(errText(e));
    }
  }

  function move(i: LearnAdminItem, dir: -1 | 1) {
    const list = (items ?? []).filter((x) => x.parent === i.parent);
    const at = list.findIndex((x) => x.id === i.id);
    const to = at + dir;
    if (to < 0 || to >= list.length) return;
    const ids = list.map((x) => x.id);
    [ids[at], ids[to]] = [ids[to], ids[at]];
    void act(() => adminLearnReorder(i.kind, i.parent, ids), "Đã đổi thứ tự.");
  }

  function startNew() {
    const p = kind === "route-question" ? parent || (all["route-station"]?.[0]?.id ?? null) : null;
    const same = (items ?? []).filter((x) => x.parent === p);
    const ord = Math.max(0, ...same.map((x) => (kind === "route-station" ? Number(x.data.no) || 0 : x.ord))) + 1;
    setEdit({ item: blank(kind, p, ord), isNew: true });
  }

  return (
    <>
      <AdminHeader
        title="Nội dung học tập"
        intro={
          <>
            Sửa nội dung các trang Con đường đến trường, Nhận biết các loại xe, Ghép biển – ghép xe, Soi nhãn mũ, Cấu tạo xe. Căn cứ luật và mã biển chỉ chọn
            trong danh mục đoạn trích nguyên văn đã đối chiếu. Nội dung có sẵn không xoá được (chỉ ẩn) và luôn khôi phục lại được bản gốc. Tình huống 3D sửa ở{" "}
            <Link to="/admin/noi-dung-tinh-huong" className="font-bold underline underline-offset-2">
              Nội dung tình huống
            </Link>
            .
          </>
        }
        actions={
          kind !== "explode-part" && (
            <Button onClick={startNew} disabled={!items || !refs}>
              <Plus className="size-4" aria-hidden /> Thêm
            </Button>
          )
        }
      />
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Loại nội dung">
        {LEARN_KINDS.map((k) => (
          <button
            key={k}
            role="tab"
            aria-selected={k === kind}
            onClick={() => {
              setKind(k);
              setParent("");
              setEdit(null);
              setHist(null);
            }}
            className={`min-h-11 rounded-full border-2 px-3 text-sm font-bold ${k === kind ? "border-ink bg-primary" : "border-line bg-white text-muted"}`}
          >
            {KIND[k].label} {all[k] && <span className="font-normal">({all[k]!.length})</span>}
          </button>
        ))}
      </div>
      <p className="mb-3 text-sm text-muted">{KIND[kind].hint}</p>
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
      {edit && refs && (
        <Editor
          key={`${edit.item.kind}-${edit.item.id || "new"}`}
          initial={edit.item}
          isNew={edit.isNew}
          refs={refs}
          all={all}
          onCancel={() => setEdit(null)}
          onSave={(it) =>
            act(
              async () => {
                await adminLearnSave(it, edit.isNew);
                setEdit(null);
              },
              edit.isNew ? `Đã thêm “${title(it, refs)}”.` : `Đã lưu “${title(it, refs)}”.`,
            )
          }
        />
      )}
      {hist && refs && (
        <HistoryBox
          item={hist}
          name={title(hist, refs)}
          onClose={() => setHist(null)}
          onRevert={(h) => act(() => adminLearnRevert(h.hid), `Đã quay về bản ${formatDateTime(h.at)}.`).then(() => setHist(null))}
        />
      )}
      {!items || !refs ? (
        !error && <Spinner label="Đang tải…" />
      ) : (
        <>
          {parents && (
            <label className="mb-3 flex items-center gap-2 text-sm font-bold">
              {kind === "route-question" ? "Trạm" : "Xe"}
              <select value={parent} onChange={(e) => setParent(e.target.value)} className="min-h-11 rounded-xl border-2 border-line bg-white px-2">
                <option value="">Tất cả ({items.length})</option>
                {parents.map((p) => {
                  const id = typeof p === "string" ? p : p.id;
                  return (
                    <option key={id} value={id}>
                      {typeof p === "string" ? (PART_VEHICLE[id] ?? id) : title(p, refs)} ({items.filter((i) => i.parent === id).length})
                    </option>
                  );
                })}
              </select>
            </label>
          )}
          <div className="card overflow-auto p-0">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-cream text-sm text-muted">
                <tr>
                  <th className="px-3 py-2">Nội dung</th>
                  <th className="px-3 py-2">Trạng thái</th>
                  <th className="px-3 py-2">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((i) => {
                  const t = title(i, refs);
                  return (
                    <tr key={i.id} className="border-t border-line align-top">
                      <td className="px-3 py-2">
                        <strong className="block">{t || <i className="text-muted">(chưa có tên)</i>}</strong>
                        <span className="text-xs text-muted">
                          {i.id}
                          {i.parent && kind === "route-question" && ` · trạm ${i.parent}`}
                          {i.updated_by_name && ` · sửa ${formatDateTime(i.updated_at)} bởi ${i.updated_by_name}`}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap gap-1 text-sm font-bold">
                          <span className={`rounded-lg px-2 py-0.5 ${i.published ? "bg-safe-soft text-safe-ink" : "bg-cream text-muted"}`}>
                            {i.published ? "Đang hiện" : "Đang ẩn"}
                          </span>
                          <span className={`rounded-lg px-2 py-0.5 ${!i.builtin ? "bg-info-soft" : i.edited ? "bg-primary-soft" : "bg-cream text-muted"}`}>
                            {!i.builtin ? "Thêm mới" : i.edited ? "Đã sửa" : "Bản gốc"}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap gap-1.5">
                          <button type="button" className={smallBtn} onClick={() => setEdit({ item: i, isNew: false })}>
                            <Pencil className="size-4" aria-hidden /> Sửa
                          </button>
                          {kind !== "explode-part" && (
                            <button
                              type="button"
                              className={smallBtn}
                              onClick={() => void act(() => adminLearnPublish(i.kind, i.id, !i.published), i.published ? `Đã ẩn “${t}”.` : `Đã hiện “${t}”.`)}
                            >
                              {i.published ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />} {i.published ? "Ẩn" : "Hiện"}
                            </button>
                          )}
                          {REORDER.includes(kind) && (
                            <>
                              <button type="button" className={smallBtn} onClick={() => move(i, -1)} aria-label={`Đưa “${t}” lên`}>
                                <ArrowUp className="size-4" aria-hidden />
                              </button>
                              <button type="button" className={smallBtn} onClick={() => move(i, 1)} aria-label={`Đưa “${t}” xuống`}>
                                <ArrowDown className="size-4" aria-hidden />
                              </button>
                            </>
                          )}
                          {i.builtin && (i.edited || !i.published) && (
                            <button
                              type="button"
                              className={smallBtn}
                              onClick={() => {
                                if (window.confirm(`Đưa “${t}” về bản gốc (mất phần đã sửa – vẫn xem lại được trong Lịch sử)?`))
                                  void act(() => adminLearnRestore(i.kind, i.id), `Đã khôi phục bản gốc “${t}”.`);
                              }}
                            >
                              <RotateCcw className="size-4" aria-hidden /> Khôi phục gốc
                            </button>
                          )}
                          <button type="button" className={smallBtn} onClick={() => setHist(i)}>
                            <History className="size-4" aria-hidden /> Lịch sử
                          </button>
                          {kind !== "explode-part" && (!i.builtin || i.published) && (
                            <button type="button" className={smallBtn} onClick={() => void remove(i, t)}>
                              <Trash2 className="size-4" aria-hidden /> {i.builtin ? "Ẩn hẳn" : "Xoá"}
                            </button>
                          )}
                          {i.published && KIND[kind].view && (
                            <Link to={KIND[kind].view!(i)} className={smallBtn} target="_blank" rel="noreferrer">
                              Xem
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Lịch sử
// ---------------------------------------------------------------------------------------------------------------

function HistoryBox({ item, name, onClose, onRevert }: { item: LearnAdminItem; name: string; onClose: () => void; onRevert: (h: LearnHistoryRow) => void }) {
  const [rows, setRows] = useState<LearnHistoryRow[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    adminLearnHistory(item.kind, item.id)
      .then(setRows)
      .catch((e) => setErr(errText(e)));
  }, [item]);
  return (
    <section className="card mb-4 grid gap-3" aria-label="Lịch sử sửa">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl">Lịch sử: {name}</h2>
        <button type="button" className={smallBtn} onClick={onClose}>
          <X className="size-4" aria-hidden /> Đóng
        </button>
      </div>
      {err && <Notice tone="danger">{err}</Notice>}
      {!rows && !err && <Spinner label="Đang tải…" />}
      {rows?.length === 0 && <p className="text-muted">Chưa sửa lần nào – đang là bản gốc.</p>}
      <ol className="grid gap-2">
        {rows?.map((h, n) => (
          <li key={h.hid} className="rounded-xl border border-line p-2 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <b>{ACTION[h.action]}</b>
              <span className="text-muted">
                {formatDateTime(h.at)}
                {h.by_name && ` · ${h.by_name}`}
              </span>
              {h.data && (
                <button type="button" className={smallBtn} onClick={() => setOpen(open === h.hid ? null : h.hid)}>
                  {open === h.hid ? "Ẩn dữ liệu" : "Xem dữ liệu"}
                </button>
              )}
              {h.data && n > 0 && h.action !== "delete" && (
                <button
                  type="button"
                  className={smallBtn}
                  onClick={() => {
                    if (window.confirm("Quay về bản này? (Bản hiện tại vẫn còn trong lịch sử.)")) onRevert(h);
                  }}
                >
                  <RotateCcw className="size-4" aria-hidden /> Quay về bản này
                </button>
              )}
            </div>
            {open === h.hid && <pre className="mt-2 max-h-72 overflow-auto rounded-lg bg-cream p-2 text-xs">{JSON.stringify(h.data, null, 2)}</pre>}
          </li>
        ))}
      </ol>
    </section>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Ô nhập dùng chung
// ---------------------------------------------------------------------------------------------------------------

function Group({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <fieldset className="grid content-start gap-2 rounded-2xl border border-line p-3">
      <legend className="px-1 font-bold">{label}</legend>
      {children}
      {hint && <p className="text-sm text-muted">{hint}</p>}
    </fieldset>
  );
}

function RefSelect({ refs, value, onChange, empty, label }: { refs: LearnRef[]; value: string; onChange: (v: string) => void; empty?: string; label: string }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={field}>
      <option value="">{empty ?? "– chọn –"}</option>
      {refs.map((r) => (
        <option key={r.key} value={r.key}>
          {r.key ? `${r.key} – ${r.label}` : r.label}
        </option>
      ))}
    </select>
  );
}

/** Chọn biển: ô chọn + hình biển xem trước. */
function SignPick({ refs, value, onChange, label }: { refs: LearnRef[]; value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="grid size-12 shrink-0 place-items-center">{value in QCVN41 && <SignIcon code={value as SignCode} size={44} />}</div>
      <RefSelect refs={refs} value={value} onChange={onChange} label={label} />
    </div>
  );
}

/** Danh sách mã (thêm / bỏ / đổi thứ tự). */
function RefList({
  refs,
  value,
  onChange,
  label,
  max = 8,
  sign,
}: {
  refs: LearnRef[];
  value: string[];
  onChange: (v: string[]) => void;
  label: string;
  max?: number;
  sign?: boolean;
}) {
  const [add, setAdd] = useState("");
  const name = (k: string) => refs.find((r) => r.key === k)?.label ?? "(mã không còn trong danh mục)";
  return (
    <div className="grid gap-1">
      {value.map((k, n) => (
        <div key={k} className="flex items-center gap-2 rounded-xl bg-cream px-2 py-1 text-sm">
          {sign && k in QCVN41 && <SignIcon code={k as SignCode} size={32} />}
          <span className="flex-1">
            <b>{k}</b> {name(k)}
          </span>
          <button
            type="button"
            className="p-1"
            aria-label="Lên"
            disabled={n === 0}
            onClick={() => onChange(value.map((x, i) => (i === n - 1 ? k : i === n ? value[n - 1] : x)))}
          >
            <ArrowUp className="size-4" aria-hidden />
          </button>
          <button type="button" className="p-1" aria-label={`Bỏ ${k}`} onClick={() => onChange(value.filter((x) => x !== k))}>
            <X className="size-4" aria-hidden />
          </button>
        </div>
      ))}
      {value.length < max && (
        <div className="flex gap-2">
          <RefSelect refs={refs.filter((r) => !value.includes(r.key))} value={add} onChange={setAdd} label={`Thêm ${label}`} empty={`– thêm ${label} –`} />
          <button
            type="button"
            className={smallBtn}
            disabled={!add}
            onClick={() => {
              onChange([...value, add]);
              setAdd("");
            }}
          >
            <Plus className="size-4" aria-hidden /> Thêm
          </button>
        </div>
      )}
    </div>
  );
}

type Basis = { law36: string } | { other: string } | { sign: string };
type TipT = { text: string; basis?: Basis[] };

/** Các ý (nhận diện / đi an toàn), mỗi ý có thể gắn căn cứ: Luật 36, luật khác, biển QCVN 41. Không gắn = lời khuyên. */
function TipsEditor({ value, onChange, refs, label }: { value: TipT[]; onChange: (v: TipT[]) => void; refs: Refs; label: string }) {
  const set = (n: number, t: TipT) => onChange(value.map((x, i) => (i === n ? t : x)));
  return (
    <Group label={label} hint="Ý không gắn căn cứ hiện là “Lời khuyên”. Căn cứ chỉ chọn trong danh mục đoạn trích nguyên văn.">
      {value.map((t, n) => {
        const basis = t.basis ?? [];
        return (
          <div key={n} className="grid gap-2 rounded-xl border border-line p-2">
            <div className="flex gap-2">
              <textarea
                aria-label={`${label} – ý ${n + 1}`}
                className={`${area} min-h-16`}
                value={t.text}
                maxLength={400}
                onChange={(e) => set(n, { ...t, text: e.target.value })}
              />
              <button
                type="button"
                className="self-start p-2"
                aria-label={`Bỏ ý ${n + 1}`}
                disabled={value.length <= 1}
                onClick={() => onChange(value.filter((_, i) => i !== n))}
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
            {basis.map((b, j) => {
              const k = Object.keys(b)[0] as "law36" | "other" | "sign";
              const v = (b as Record<string, string>)[k];
              return (
                <div key={j} className="flex items-center gap-2 text-sm">
                  <select
                    aria-label="Loại căn cứ"
                    value={k}
                    onChange={(e) => set(n, { ...t, basis: basis.map((x, i) => (i === j ? ({ [e.target.value]: "" } as Basis) : x)) })}
                    className="min-h-11 rounded-xl border-2 border-line bg-white px-2"
                  >
                    <option value="law36">Luật 36</option>
                    <option value="other">Luật khác</option>
                    <option value="sign">Biển QCVN 41</option>
                  </select>
                  <RefSelect
                    refs={refs[k]}
                    value={v}
                    label="Căn cứ"
                    onChange={(nv) => set(n, { ...t, basis: basis.map((x, i) => (i === j ? ({ [k]: nv } as Basis) : x)) })}
                  />
                  <button type="button" className="p-1" aria-label="Bỏ căn cứ" onClick={() => set(n, { ...t, basis: basis.filter((_, i) => i !== j) })}>
                    <X className="size-4" aria-hidden />
                  </button>
                </div>
              );
            })}
            {basis.length < 4 && (
              <button type="button" className={`${smallBtn} justify-self-start`} onClick={() => set(n, { ...t, basis: [...basis, { law36: "" }] })}>
                <Plus className="size-4" aria-hidden /> Gắn căn cứ
              </button>
            )}
          </div>
        );
      })}
      {value.length < 8 && (
        <button type="button" className={`${smallBtn} justify-self-start`} onClick={() => onChange([...value, { text: "" }])}>
          <Plus className="size-4" aria-hidden /> Thêm ý
        </button>
      )}
    </Group>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Ô sửa một mục
// ---------------------------------------------------------------------------------------------------------------

function Editor({
  initial,
  isNew,
  refs,
  all,
  onCancel,
  onSave,
}: {
  initial: LearnItem;
  isNew: boolean;
  refs: Refs;
  all: All;
  onCancel: () => void;
  onSave: (i: LearnItem) => Promise<void>;
}) {
  const [it, setIt] = useState<LearnItem>(() => structuredClone(initial));
  const [idPart, setIdPart] = useState("");
  const [busy, setBusy] = useState(false);
  const d = it.data;
  const set = (patch: Obj) => setIt((x) => ({ ...x, data: { ...x.data, ...patch } }));
  const taken = new Set((all[it.kind] ?? []).map((x) => x.id));

  // mã mục mới: câu = "<trạm>.<mã>", bảng biển – xe = mã biển, còn lại = mã tự đặt (gợi ý từ tên)
  const newId = it.kind === "route-question" ? `${it.parent}.${idPart}` : it.kind === "sign-rule" ? idPart : idPart;
  const idOk = !isNew || (/^[A-Za-z0-9][A-Za-z0-9.:_-]{0,79}$/.test(newId) && !taken.has(newId) && idPart !== "");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!idOk) return;
    setBusy(true);
    try {
      await onSave({ ...it, id: isNew ? newId : it.id });
    } finally {
      setBusy(false);
    }
  }

  const k = it.kind;
  return (
    <form onSubmit={submit} className="card mb-6 grid gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl">
          {isNew ? "Thêm" : "Sửa"}: {KIND[k].label}
        </h2>
        <button type="button" className={smallBtn} onClick={onCancel}>
          <X className="size-4" aria-hidden /> Đóng
        </button>
      </div>

      {isNew && k !== "sign-rule" && (
        <Field label="Mã (không dấu, dùng trong đường dẫn – không đổi được sau khi lưu)" hint={taken.has(newId) ? "Mã này đã có." : undefined}>
          <div className="flex items-center gap-1">
            {k === "route-question" && <span className="font-mono text-sm text-muted">{it.parent}.</span>}
            <input className={field} value={idPart} maxLength={40} onChange={(e) => setIdPart(slug(e.target.value))} required />
          </div>
        </Field>
      )}

      {k === "route-station" && (
        <>
          <div className="grid gap-3 sm:grid-cols-[8rem_6rem_1fr]">
            <Field label="Số trạm">
              <input
                type="number"
                min={1}
                max={99}
                className={field}
                value={Number(d.no) || ""}
                onChange={(e) => set({ no: Number(e.target.value) })}
                required
              />
            </Field>
            <Field label="Biểu tượng">
              <input className={field} value={str(d.emoji)} maxLength={8} onChange={(e) => set({ emoji: e.target.value })} required />
            </Field>
            <Field label="Tên loại đường">
              <input
                className={field}
                value={str(d.name)}
                maxLength={80}
                onChange={(e) => {
                  set({ name: e.target.value });
                  if (isNew) setIdPart(slug(e.target.value));
                }}
                required
              />
            </Field>
          </div>
          <Field label="Câu giới thiệu trên bản đồ">
            <input className={field} value={str(d.short)} maxLength={200} onChange={(e) => set({ short: e.target.value })} required />
          </Field>
          <TipsEditor label="Nhận diện – đường này trông thế nào" value={(d.recognize as TipT[]) ?? []} onChange={(v) => set({ recognize: v })} refs={refs} />
          <TipsEditor label="Đi an toàn" value={(d.safe as TipT[]) ?? []} onChange={(v) => set({ safe: v })} refs={refs} />
          <Field label="Ghi chú phần còn chờ văn bản (không bắt buộc)">
            <textarea className={area} value={str(d.pending)} maxLength={600} onChange={(e) => set({ pending: e.target.value })} />
          </Field>
        </>
      )}

      {k === "route-question" && <QuestionFields it={it} setIt={setIt} refs={refs} stations={all["route-station"] ?? []} isNew={isNew} />}

      {k === "route-line" && (
        <>
          <div className="grid gap-3 sm:grid-cols-[6rem_1fr]">
            <Field label="Biểu tượng">
              <input className={field} value={str(d.emoji)} maxLength={8} onChange={(e) => set({ emoji: e.target.value })} required />
            </Field>
            <Field label="Tên tuyến">
              <input
                className={field}
                value={str(d.name)}
                maxLength={60}
                onChange={(e) => {
                  set({ name: e.target.value });
                  if (isNew) setIdPart(slug(e.target.value));
                }}
                required
              />
            </Field>
          </div>
          <Group label="Các trạm theo thứ tự (2–15 trạm)">
            <RefList
              label="trạm"
              max={15}
              refs={(all["route-station"] ?? []).map((s) => ({ kind: "sign", key: s.id, label: title(s, refs) }))}
              value={strs(d.stations)}
              onChange={(v) => set({ stations: v })}
            />
          </Group>
        </>
      )}

      {k === "vehicle" && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Tên xe">
              <input
                className={field}
                value={str(d.name)}
                maxLength={80}
                onChange={(e) => {
                  set({ name: e.target.value });
                  if (isNew) setIdPart(slug(e.target.value));
                }}
                required
              />
            </Field>
            <Field label="Nhóm">
              <RefSelect refs={refs["vehicle-group"]} value={str(d.group)} onChange={(v) => set({ group: v })} label="Nhóm" />
            </Field>
            <Field label="Mẫu hình 3D / 2D" hint="Chọn mẫu có sẵn gần nhất (hình 3D dựng trong code).">
              <RefSelect refs={refs.model} value={str(d.model)} onChange={(v) => set({ model: v })} label="Mẫu hình" />
            </Field>
          </div>
          <Group label="Nhận biết (1–6 ý)">
            {strs(d.recognize).map((r, n) => (
              <div key={n} className="flex gap-2">
                <input
                  className={field}
                  value={r}
                  maxLength={300}
                  aria-label={`Nhận biết ${n + 1}`}
                  onChange={(e) => set({ recognize: strs(d.recognize).map((x, i) => (i === n ? e.target.value : x)) })}
                />
                <button
                  type="button"
                  className="p-2"
                  aria-label="Bỏ"
                  disabled={strs(d.recognize).length <= 1}
                  onClick={() => set({ recognize: strs(d.recognize).filter((_, i) => i !== n) })}
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
            ))}
            {strs(d.recognize).length < 6 && (
              <button type="button" className={`${smallBtn} justify-self-start`} onClick={() => set({ recognize: [...strs(d.recognize), ""] })}>
                <Plus className="size-4" aria-hidden /> Thêm ý
              </button>
            )}
          </Group>
          <Group label="Thuộc loại xe gì theo luật (1–4 đoạn Luật 36)">
            <RefList label="căn cứ" max={4} refs={refs.law36} value={strs(d.law)} onChange={(v) => set({ law: v })} />
          </Group>
          <Group label="Gặp xe này em cần (1–5 việc)">
            {((d.todo as { text: string; law?: string }[]) ?? []).map((t, n, list) => (
              <div key={n} className="grid gap-2 rounded-xl border border-line p-2 sm:grid-cols-[1fr_16rem_auto]">
                <input
                  className={field}
                  value={t.text}
                  maxLength={300}
                  aria-label={`Việc ${n + 1}`}
                  onChange={(e) => set({ todo: list.map((x, i) => (i === n ? { ...x, text: e.target.value } : x)) })}
                />
                <RefSelect
                  refs={refs.law36}
                  value={t.law ?? ""}
                  empty="– không gắn căn cứ –"
                  label={`Căn cứ việc ${n + 1}`}
                  onChange={(v) => set({ todo: list.map((x, i) => (i === n ? (v ? { text: x.text, law: v } : { text: x.text }) : x)) })}
                />
                <button type="button" className="p-2" aria-label="Bỏ" disabled={list.length <= 1} onClick={() => set({ todo: list.filter((_, i) => i !== n) })}>
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
            ))}
            {((d.todo as unknown[]) ?? []).length < 5 && (
              <button
                type="button"
                className={`${smallBtn} justify-self-start`}
                onClick={() => set({ todo: [...((d.todo as unknown[]) ?? []), { text: "" }] })}
              >
                <Plus className="size-4" aria-hidden /> Thêm việc
              </button>
            )}
          </Group>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Đèn ưu tiên (xe ưu tiên)">
              <select className={field} value={str(d.light)} onChange={(e) => set({ light: e.target.value || null })}>
                <option value="">Không có</option>
                <option value="do">Đỏ (Điều 27 khoản 3 điểm a)</option>
                <option value="xanh-do">Xanh – đỏ (Điều 27 khoản 3 điểm b)</option>
              </select>
            </Field>
            <Field label="Liên kết trang điểm mù">
              <select
                className={field}
                value={d.blindSpot === undefined || d.blindSpot === null ? "-" : str(d.blindSpot)}
                onChange={(e) => set({ blindSpot: e.target.value === "-" ? null : e.target.value })}
              >
                <option value="-">Không liên kết</option>
                {refs["blind-spot"].map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Group label="Biển liên quan (0–4)">
            <RefList label="biển" sign max={4} refs={refs.sign} value={strs(d.signs)} onChange={(v) => set({ signs: v.length ? v : null })} />
          </Group>
        </>
      )}

      {k === "sign-rule" && (
        <RuleFields it={it} setIt={setIt} setIdPart={setIdPart} idPart={idPart} refs={refs} vehicles={all.vehicle ?? []} isNew={isNew} taken={taken} />
      )}

      {k === "helmet-label" && (
        <>
          <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
            <Field label="Tên mũ">
              <input
                className={field}
                value={str(d.title)}
                maxLength={60}
                onChange={(e) => {
                  set({ title: e.target.value });
                  if (isNew) setIdPart(slug(e.target.value));
                }}
                required
              />
            </Field>
            <Field label="Màu viền nhãn">
              <input
                type="color"
                className="h-12 w-full rounded-2xl border-2 border-line"
                value={str(d.color) || "#E5383B"}
                onChange={(e) => set({ color: e.target.value.toUpperCase() })}
              />
            </Field>
          </div>
          <Group label="Nhãn có những mục nào (QCVN 2:2021 mục 2.3.1)">
            <div className="grid gap-1 sm:grid-cols-2">
              {refs["label-item"].map((r) => (
                <label key={r.key} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="size-5"
                    checked={strs(d.items).includes(r.key)}
                    onChange={(e) =>
                      set({ items: refs["label-item"].map((x) => x.key).filter((x) => (x === r.key ? e.target.checked : strs(d.items).includes(x))) })
                    }
                  />
                  {r.label}
                </label>
              ))}
            </div>
          </Group>
          <Field label="Chữ thay mục a) – tên hàng ghi sai (không bắt buộc)" hint="Có chữ ở đây thì mục a) coi như thiếu (ví dụ “Mũ thời trang”).">
            <input className={field} value={str(d.overrideA)} maxLength={120} onChange={(e) => set({ overrideA: e.target.value })} />
          </Field>
          <label className="flex items-center gap-2 font-bold">
            <input type="checkbox" className="size-5" checked={d.cr === true} onChange={(e) => set({ cr: e.target.checked })} /> Có dấu hợp quy CR
          </label>
        </>
      )}

      {k === "explode-part" && (
        <>
          <p className="text-sm text-muted">Bộ phận: {it.id}</p>
          <Field label="Tên bộ phận">
            <input className={field} value={str(d.name)} maxLength={60} onChange={(e) => set({ name: e.target.value })} required />
          </Field>
          <Field label="Ghi chú – bộ phận này dùng để làm gì">
            <textarea className={area} value={str(d.note)} maxLength={400} onChange={(e) => set({ note: e.target.value })} required />
          </Field>
        </>
      )}

      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={busy} disabled={!idOk}>
          {isNew ? "Thêm" : "Lưu"}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Huỷ
        </Button>
      </div>
    </form>
  );
}

function QuestionFields({
  it,
  setIt,
  refs,
  stations,
  isNew,
}: {
  it: LearnItem;
  setIt: (f: (x: LearnItem) => LearnItem) => void;
  refs: Refs;
  stations: LearnAdminItem[];
  isNew: boolean;
}) {
  const d = it.data;
  const art = (d.art ?? {}) as Obj;
  const set = (patch: Obj) => setIt((x) => ({ ...x, data: { ...x.data, ...patch } }));
  const setArt = (patch: Obj) => set({ art: { ...art, ...patch } });
  const pair = (key: "easy" | "hard", n: number, v: string) => set({ [key]: [0, 1].map((i) => (i === n ? v : (strs(d[key])[i] ?? ""))) });
  const props = strs(art.props);
  const sceneArt = {
    backdrop: str(art.backdrop) || "pho",
    road: str(art.road) || "thang",
    ...(props.length ? { props } : {}),
    ...(art.rain ? { rain: true } : {}),
  } as SceneArt;
  const answer = str(d.answer);
  const dupe = [...strs(d.easy), ...strs(d.hard)].includes(answer) && answer !== "";
  return (
    <>
      <Field label="Trạm">
        <select className={field} value={it.parent ?? ""} disabled={!isNew} onChange={(e) => setIt((x) => ({ ...x, parent: e.target.value }))}>
          {stations.map((s) => (
            <option key={s.id} value={s.id}>
              {Number(s.data.no)}. {str(s.data.name)}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="grid content-start gap-2">
          <RouteScene art={sceneArt} label="Xem trước cảnh" />
          <div className="grid gap-2 sm:grid-cols-2">
            <Field label="Nền cảnh">
              <RefSelect refs={refs.backdrop} value={str(art.backdrop)} onChange={(v) => setArt({ backdrop: v })} label="Nền" />
            </Field>
            <Field label="Kiểu đường">
              <RefSelect refs={refs.road} value={str(art.road)} onChange={(v) => setArt({ road: v })} label="Đường" />
            </Field>
          </div>
          <Group label="Vật trong cảnh (tối đa 6)">
            <div className="grid gap-1 sm:grid-cols-2">
              {refs.prop.map((r) => (
                <label key={r.key} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="size-5"
                    checked={props.includes(r.key)}
                    disabled={!props.includes(r.key) && props.length >= 6}
                    onChange={(e) => setArt({ props: e.target.checked ? [...props, r.key] : props.filter((p) => p !== r.key) })}
                  />
                  {r.label}
                </label>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm font-bold">
              <input type="checkbox" className="size-5" checked={art.rain === true} onChange={(e) => setArt({ rain: e.target.checked })} /> Trời mưa
            </label>
          </Group>
        </div>
        <div className="grid content-start gap-3">
          <Field label="Câu hỏi">
            <textarea className={`${area} min-h-20`} value={str(d.prompt)} maxLength={160} onChange={(e) => set({ prompt: e.target.value })} required />
          </Field>
          <Field label="Biển đúng">
            <SignPick refs={refs.sign} value={answer} onChange={(v) => set({ answer: v })} label="Biển đúng" />
          </Field>
          <Group label="2 biển nhiễu mức Dễ (cùng hình dạng với biển đúng)">
            {[0, 1].map((n) => (
              <SignPick key={n} refs={refs.sign} value={strs(d.easy)[n] ?? ""} onChange={(v) => pair("easy", n, v)} label={`Biển nhiễu Dễ ${n + 1}`} />
            ))}
          </Group>
          <Group label="2 biển nhiễu mức Khó (khác hình dạng / gần nghĩa)">
            {[0, 1].map((n) => (
              <SignPick key={n} refs={refs.sign} value={strs(d.hard)[n] ?? ""} onChange={(v) => pair("hard", n, v)} label={`Biển nhiễu Khó ${n + 1}`} />
            ))}
          </Group>
          {dupe && <Notice tone="danger">Biển đúng không được nằm trong các biển nhiễu.</Notice>}
          <Field label="Vì sao đúng (lời giản dị – ý nghĩa nguyên văn của biển hiện riêng)">
            <textarea className={area} value={str(d.why)} maxLength={400} onChange={(e) => set({ why: e.target.value })} required />
          </Field>
        </div>
      </div>
    </>
  );
}

/** Bảng biển – xe: mỗi xe ở một trong ba cột – bị cấm / không bị cấm (làm phương án nhiễu) / không dùng. */
function RuleFields({
  it,
  setIt,
  idPart,
  setIdPart,
  refs,
  vehicles,
  isNew,
  taken,
}: {
  it: LearnItem;
  setIt: (f: (x: LearnItem) => LearnItem) => void;
  idPart: string;
  setIdPart: (v: string) => void;
  refs: Refs;
  vehicles: LearnAdminItem[];
  isNew: boolean;
  taken: Set<string>;
}) {
  const d = it.data;
  const yes = strs(d.yes);
  const no = strs(d.no);
  const ban = d.ban !== false;
  const set = (patch: Obj) => setIt((x) => ({ ...x, data: { ...x.data, ...patch } }));
  const place = (v: string, where: "yes" | "no" | "") =>
    set({
      yes: where === "yes" ? [...yes.filter((x) => x !== v), v] : yes.filter((x) => x !== v),
      no: where === "no" ? [...no.filter((x) => x !== v), v] : no.filter((x) => x !== v),
    });
  const sign = isNew ? idPart : it.id;
  return (
    <>
      <Field label="Biển" hint={isNew && taken.has(idPart) ? "Biển này đã có trong bảng – sửa dòng có sẵn." : undefined}>
        {isNew ? (
          <SignPick refs={refs.sign.filter((r) => !taken.has(r.key))} value={idPart} onChange={setIdPart} label="Biển" />
        ) : (
          <div className="flex items-center gap-2">
            {sign in QCVN41 && <SignIcon code={sign as SignCode} size={44} />}
            <b>{sign}</b> {refs.sign.find((r) => r.key === sign)?.label}
          </div>
        )}
      </Field>
      <label className="flex items-center gap-2 font-bold">
        <input type="checkbox" className="size-5" checked={ban} onChange={(e) => set({ ban: e.target.checked })} /> Biển cấm (bỏ chọn nếu là biển chỉ dẫn – hỏi
        “xe nào dừng đón trả khách ở đây”)
      </label>
      <Group label="Xe" hint="≥ 1 xe ở cột đúng, ≥ 2 xe ở cột nhiễu. Chỉ xếp xe khi ý nghĩa biển trong QCVN 41 nói rõ.">
        <div className="overflow-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="text-muted">
              <tr>
                <th className="py-1 text-left">Xe</th>
                <th className="py-1">{ban ? "Bị cấm" : "Đúng (dừng đón trả khách)"}</th>
                <th className="py-1">{ban ? "Không bị cấm" : "Không phải"}</th>
                <th className="py-1">Không dùng</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((v) => {
                const at = yes.includes(v.id) ? "yes" : no.includes(v.id) ? "no" : "";
                return (
                  <tr key={v.id} className="border-t border-line">
                    <td className="py-1">
                      {str(v.data.name)} {!v.published && <span className="text-muted">(đang ẩn)</span>}
                    </td>
                    {(["yes", "no", ""] as const).map((w) => (
                      <td key={w} className="py-1 text-center">
                        <input
                          type="radio"
                          name={`rule-${v.id}`}
                          className="size-5"
                          aria-label={`${str(v.data.name)} – ${w || "không dùng"}`}
                          checked={at === w}
                          onChange={() => place(v.id, w)}
                        />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Group>
    </>
  );
}
