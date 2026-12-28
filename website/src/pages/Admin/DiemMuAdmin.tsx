// /admin/thoat-diem-mu – THOÁT ĐIỂM MÙ (migration 082; quyền "diem_mu" + đăng nhập 2 lớp).
//   * Danh sách tình huống theo nhóm (100 – đã bỏ BM006, xem diemMu/daBo.ts): số ảnh đã đăng / tổng, số nguồn, đã có bối cảnh chưa; lọc theo nhóm, tìm chữ.
//     + khung "Tải cả bộ ảnh minh hoạ" (DiemMuNhapAnh.tsx).
//   * /admin/thoat-diem-mu/:id – sửa một tình huống:
//       - Ảnh: tải nhiều ảnh (nén WebP ≤ 150 KB, bỏ EXIF trên trình duyệt), điền tác giả / giấy phép / nguồn / chú thích,
//         đặt ảnh bìa, đổi thứ tự, Nháp ↔ Đã đăng ↔ Ẩn. Máy chủ từ chối "Đã đăng" khi thiếu tác giả / giấy phép / nguồn.
//       - Nguồn tham khảo (đường dẫn) – thêm được trước khi có ảnh.
//       - 7 mục bối cảnh (gợi ý điền sẵn từ ngân hàng tình huống).
// Chữ của tình huống (tên, mô tả, đáp án…) KHÔNG sửa ở đây: lấy từ ngân hàng JSON đang chờ thẩm định.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, ExternalLink, ImagePlus, Plus, Save, Star, Trash2 } from "lucide-react";
import { Badge, Button, Notice, Spinner } from "@/components/ui";
import { getTinhHuong, NGAN_HANG, soNhom, tenVai } from "@/diemMu/data";
import { DM_IMAGE_KINDS, DM_LICENSES, DM_STATUS, dmPublishMissing, type DmImageKind, type DmStatus } from "@/diemMu/constants";
import { BOI_CANH_MUC, goiYBoiCanh } from "@/diemMu/goiY";
import type { BoiCanh } from "@/diemMu/types";
import {
  adminDmAll,
  adminDmDeleteImage,
  adminDmDeleteSource,
  adminDmSaveContext,
  adminDmSaveSource,
  adminDmSetCover,
  adminDmUpdateImage,
  adminDmUpload,
  dmImageUrl,
  type DmAdminData,
  type DmImage,
  type DmSource,
} from "@/lib/diemMuApi";
import { errText, field, smallBtn } from "./contest/shared";
import { AdminHeader } from "./AdminLayout";
import { NhapCaBo } from "./DiemMuNhapAnh";

const input = "min-h-11 w-full rounded-xl border-2 border-line bg-white px-3 text-[15px]";
const label = "block text-sm font-bold text-muted";

export default function DiemMuAdmin() {
  const { id } = useParams();
  const [data, setData] = useState<DmAdminData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(async () => {
    try {
      setData(await adminDmAll());
      setError(null);
    } catch (e) {
      setError(errText(e, "Không tải được dữ liệu."));
    }
  }, []);
  useEffect(() => {
    void reload();
  }, [reload]);

  if (error)
    return (
      <Notice tone="danger" title="Lỗi">
        {error}
      </Notice>
    );
  if (!data) return <Spinner label="Đang tải…" />;
  if (!NGAN_HANG.tinh_huong.length) return <Notice tone="info">Chưa nạp ngân hàng tình huống (chạy npm run diem-mu:gen).</Notice>;
  return id ? <Editor key={id} id={id} data={data} reload={reload} /> : <List data={data} reload={reload} />;
}

// ---------------------------------------------------------------------------
// Danh sách
// ---------------------------------------------------------------------------
function List({ data, reload }: { data: DmAdminData; reload: () => Promise<void> }) {
  const [nhom, setNhom] = useState(0);
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState<"" | "chua-anh" | "co-nhap" | "chua-boi-canh">("");
  const stat = useMemo(() => {
    const m = new Map<string, { anh: number; dang: number; nhap: number; nguon: number; ctx: boolean }>();
    for (const t of NGAN_HANG.tinh_huong) m.set(t.id, { anh: 0, dang: 0, nhap: 0, nguon: 0, ctx: false });
    for (const i of data.images) {
      const s = m.get(i.situation_id);
      if (!s) continue;
      s.anh++;
      if (i.status === "da_dang") s.dang++;
      if (i.status === "nhap") s.nhap++;
    }
    for (const x of data.sources) {
      const s = m.get(x.situation_id);
      if (s) s.nguon++;
    }
    for (const c of data.contexts) {
      const s = m.get(c.situation_id);
      if (s) s.ctx = true;
    }
    return m;
  }, [data]);

  const needle = q.trim().toLowerCase();
  const list = NGAN_HANG.tinh_huong.filter((t) => {
    const s = stat.get(t.id)!;
    if (nhom && t.nhom !== nhom) return false;
    if (needle && !`${t.id} ${t.ten}`.toLowerCase().includes(needle)) return false;
    if (loc === "chua-anh" && s.dang > 0) return false;
    if (loc === "co-nhap" && s.nhap === 0) return false;
    if (loc === "chua-boi-canh" && s.ctx) return false;
    return true;
  });
  const total = NGAN_HANG.tinh_huong.length;
  const coAnh = [...stat.values()].filter((s) => s.dang > 0).length;
  const coCtx = [...stat.values()].filter((s) => s.ctx).length;

  return (
    <div>
      <AdminHeader
        title="Thoát Điểm Mù"
        intro={`Ảnh, nguồn tham khảo và 7 mục bối cảnh của ${total} tình huống. Chữ của tình huống lấy từ ngân hàng ${NGAN_HANG.phien_ban} (không sửa ở đây). Đã có ảnh đăng: ${coAnh}/${total} · đã có bối cảnh: ${coCtx}/${total}.`}
        actions={
          <>
            <Link to="/admin/vung-mu-xe" className={smallBtn}>
              Vùng mù theo loại xe
            </Link>
            <Link to="/thoat-diem-mu" target="_blank" className={smallBtn}>
              <ExternalLink className="size-4" aria-hidden /> Xem trang công khai
            </Link>
          </>
        }
      />
      <NhapCaBo images={data.images} reload={reload} />
      <div className="mb-4 grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
        <input className={field} placeholder="Tìm theo mã hoặc tên tình huống" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Tìm" />
        <select className={field} value={nhom} onChange={(e) => setNhom(Number(e.target.value))} aria-label="Lọc theo nhóm">
          <option value={0}>Tất cả 26 nhóm</option>
          {NGAN_HANG.nhom.map((n) => (
            <option key={n.so} value={n.so}>
              Nhóm {soNhom(n.so)}: {n.ten}
            </option>
          ))}
        </select>
        <select className={field} value={loc} onChange={(e) => setLoc(e.target.value as typeof loc)} aria-label="Lọc theo trạng thái">
          <option value="">Mọi trạng thái</option>
          <option value="chua-anh">Chưa có ảnh đăng</option>
          <option value="co-nhap">Có ảnh nháp</option>
          <option value="chua-boi-canh">Chưa có bối cảnh</option>
        </select>
      </div>
      <p className="mb-2 text-sm text-muted">{list.length} tình huống</p>
      <ul className="divide-y-2 divide-line overflow-hidden rounded-2xl border-2 border-line bg-white">
        {list.map((t) => {
          const s = stat.get(t.id)!;
          return (
            <li key={t.id}>
              <Link to={`/admin/thoat-diem-mu/${t.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-cream">
                <span className="w-16 font-bold text-muted">{t.id}</span>
                <span className="min-w-0 flex-1 font-bold">{t.ten}</span>
                <span className="text-sm text-muted">Nhóm {soNhom(t.nhom)}</span>
                <span className="flex flex-wrap gap-1.5">
                  <Badge tone={s.dang ? "safe" : "warn"}>
                    Ảnh {s.dang}/{s.anh}
                  </Badge>
                  {s.nhap > 0 && <Badge tone="info">{s.nhap} nháp</Badge>}
                  <Badge tone={s.nguon ? "safe" : "info"}>{s.nguon} nguồn</Badge>
                  <Badge tone={s.ctx ? "safe" : "warn"}>{s.ctx ? "Có bối cảnh" : "Chưa bối cảnh"}</Badge>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sửa một tình huống
// ---------------------------------------------------------------------------
function Editor({ id, data, reload }: { id: string; data: DmAdminData; reload: () => Promise<void> }) {
  const t = getTinhHuong(id);
  if (!t) return <Notice tone="danger">Không có tình huống {id}.</Notice>;
  const images = data.images.filter((i) => i.situation_id === t.id).sort((a, b) => a.sort_order - b.sort_order);
  const sources = data.sources.filter((s) => s.situation_id === t.id).sort((a, b) => a.sort_order - b.sort_order);
  const ctx = data.contexts.find((c) => c.situation_id === t.id) ?? null;

  return (
    <div>
      <Link to="/admin/thoat-diem-mu" className="mb-3 inline-flex min-h-11 items-center gap-2 font-bold hover:underline">
        <ArrowLeft className="size-5" aria-hidden /> Danh sách tình huống
      </Link>
      <AdminHeader
        title={`${t.id} · ${t.ten}`}
        intro={`Nhóm ${soNhom(t.nhom)} · ${tenVai(t.vai_choi)} · ${t.loai_diem_mu}`}
        actions={
          <Link to={`/thoat-diem-mu/${t.id}`} target="_blank" className={smallBtn}>
            <ExternalLink className="size-4" aria-hidden /> Xem trang công khai
          </Link>
        }
      />
      <details className="mb-6 rounded-2xl border-2 border-line bg-cream p-4">
        <summary className="cursor-pointer font-bold">Nội dung tình huống (từ ngân hàng, chỉ đọc)</summary>
        <dl className="mt-3 space-y-2 text-[15px]">
          <Row k="Hiện trường">{t.mo_ta}</Row>
          <Row k="Cái gì che ai">{t.giai_thich_replay}</Row>
          <Row k="Đừng làm">{t.hanh_dong_sai.join(" ")}</Row>
          <Row k="Nên làm">{t.dap_an.join(" ")}</Row>
        </dl>
      </details>

      <ImagesSection situationId={t.id} defaultAlt={t.ten} images={images} reload={reload} />
      <SourcesSection situationId={t.id} sources={sources} reload={reload} />
      <ContextSection situationId={t.id} current={ctx} suggestion={goiYBoiCanh(t)} reload={reload} />
    </div>
  );
}

function Row({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-bold">{k}</dt>
      <dd className="text-muted">{children}</dd>
    </div>
  );
}

function Section({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="text-xl">{title}</h2>
      {intro && <p className="mt-1 max-w-3xl text-[15px] text-muted">{intro}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

// ---- Ảnh ----
function ImagesSection({
  situationId,
  defaultAlt,
  images,
  reload,
}: {
  situationId: string;
  defaultAlt: string;
  images: DmImage[];
  reload: () => Promise<void>;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ tone: "danger" | "safe"; text: string } | null>(null);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = [...files];
    const errs: string[] = [];
    for (let k = 0; k < list.length; k++) {
      setBusy(`Đang nén và tải ảnh ${k + 1}/${list.length}…`);
      try {
        await adminDmUpload(situationId, list[k], defaultAlt);
      } catch (e) {
        errs.push(`${list[k].name}: ${errText(e)}`);
      }
    }
    setBusy(null);
    if (fileRef.current) fileRef.current.value = "";
    await reload();
    setMsg(
      errs.length
        ? { tone: "danger", text: errs.join(" · ") }
        : { tone: "safe", text: `Đã tải ${list.length} ảnh (đang là Nháp). Điền tác giả, giấy phép, nguồn rồi chuyển “Đã đăng”.` },
    );
  };

  return (
    <Section
      title={`Ảnh (${images.length})`}
      intro="Tải được nhiều ảnh. Ảnh được thu nhỏ, nén WebP ≤ 150 KB và bỏ thông tin vị trí chụp ngay trên máy này trước khi tải. Muốn “Đã đăng” phải có tác giả, giấy phép, và đường dẫn nguồn nếu không phải tự chụp / tự vẽ. Không dùng ảnh có biển số xe hoặc khuôn mặt nhận ra được khi chưa được đồng ý."
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => void upload(e.target.files)} />
        <Button type="button" onClick={() => fileRef.current?.click()} disabled={!!busy}>
          <ImagePlus className="size-5" aria-hidden /> Tải ảnh lên
        </Button>
        {busy && <span className="text-[15px] font-bold text-muted">{busy}</span>}
      </div>
      {msg && (
        <Notice tone={msg.tone} className="mb-4">
          {msg.text}
        </Notice>
      )}
      {images.length === 0 ? (
        <p className="text-muted">Chưa có ảnh nào.</p>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {images.map((im) => (
            <li key={im.id}>
              <ImageCard im={im} reload={reload} />
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

function ImageCard({ im, reload }: { im: DmImage; reload: () => Promise<void> }) {
  const [f, setF] = useState({
    kind: im.kind,
    alt: im.alt,
    caption: im.caption ?? "",
    author: im.author ?? "",
    license: im.license ?? "",
    source_title: im.source_title ?? "",
    source_url: im.source_url ?? "",
    sort_order: im.sort_order,
    status: im.status,
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const url = dmImageUrl(im.path);
  const miss = dmPublishMissing({ author: f.author, license: f.license || null, source_url: f.source_url });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setErr(null);
    try {
      await fn();
      await reload();
    } catch (e) {
      setErr(errText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`rounded-2xl border-2 bg-white p-3 ${im.is_cover ? "border-primary" : "border-line"}`}>
      <div className="flex gap-3">
        {url ? <img src={url} alt={im.alt} className="aspect-[16/10] w-40 shrink-0 rounded-xl bg-line object-cover" /> : <span className="w-40" />}
        <div className="min-w-0 space-y-1 text-sm">
          <div className="flex flex-wrap gap-1.5">
            <Badge tone={im.status === "da_dang" ? "safe" : im.status === "an" ? "danger" : "info"}>{DM_STATUS[im.status]}</Badge>
            {im.is_cover && <Badge tone="warn">Ảnh bìa</Badge>}
          </div>
          <p className="text-muted">
            {im.width}×{im.height} · {Math.round(im.bytes / 1024)} KB
          </p>
        </div>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <L t="Mô tả ảnh cho người khiếm thị (alt)" wide>
          <input className={input} value={f.alt} onChange={(e) => set("alt", e.target.value)} maxLength={200} />
        </L>
        <L t="Chú thích hiện dưới ảnh" wide>
          <input className={input} value={f.caption} onChange={(e) => set("caption", e.target.value)} maxLength={300} />
        </L>
        <L t="Loại ảnh">
          <select className={input} value={f.kind} onChange={(e) => set("kind", e.target.value as DmImageKind)}>
            {Object.entries(DM_IMAGE_KINDS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </L>
        <L t="Tác giả / đơn vị">
          <input className={input} value={f.author} onChange={(e) => set("author", e.target.value)} maxLength={120} />
        </L>
        <L t="Giấy phép">
          <select className={input} value={f.license} onChange={(e) => set("license", e.target.value)}>
            <option value="">— Chọn —</option>
            {DM_LICENSES.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </L>
        <L t="Thứ tự">
          <input className={input} type="number" min={0} max={999} value={f.sort_order} onChange={(e) => set("sort_order", Number(e.target.value) || 0)} />
        </L>
        <L t="Tên nguồn (bài báo, trang web…)">
          <input className={input} value={f.source_title} onChange={(e) => set("source_title", e.target.value)} maxLength={200} />
        </L>
        <L t="Đường dẫn nguồn (https://…)">
          <input className={input} value={f.source_url} onChange={(e) => set("source_url", e.target.value)} maxLength={500} inputMode="url" />
        </L>
        <L t="Trạng thái">
          <select className={input} value={f.status} onChange={(e) => set("status", e.target.value as DmStatus)}>
            {Object.entries(DM_STATUS).map(([k, v]) => (
              <option key={k} value={k} disabled={k === "da_dang" && miss.length > 0}>
                {v}
              </option>
            ))}
          </select>
        </L>
      </div>
      {miss.length > 0 && <p className="mt-2 text-sm text-muted">Muốn “Đã đăng” cần thêm: {miss.join(", ")}.</p>}
      {err && (
        <Notice tone="danger" className="mt-2">
          {err}
        </Notice>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={smallBtn} disabled={busy} onClick={() => void run(() => adminDmUpdateImage(im.id, f))}>
          <Save className="size-4" aria-hidden /> Lưu
        </button>
        {!im.is_cover && (
          <button type="button" className={smallBtn} disabled={busy} onClick={() => void run(() => adminDmSetCover(im.id))}>
            <Star className="size-4" aria-hidden /> Đặt làm ảnh bìa
          </button>
        )}
        <button
          type="button"
          className={`${smallBtn} text-danger-ink`}
          disabled={busy}
          onClick={() => {
            if (window.confirm("Xoá hẳn ảnh này khỏi kho?")) void run(() => adminDmDeleteImage(im.id));
          }}
        >
          <Trash2 className="size-4" aria-hidden /> Xoá
        </button>
      </div>
    </div>
  );
}

function L({ t, wide, children }: { t: string; wide?: boolean; children: ReactNode }) {
  return (
    <label className={`space-y-1 ${wide ? "sm:col-span-2" : ""}`}>
      <span className={label}>{t}</span>
      {children}
    </label>
  );
}

// ---- Nguồn tham khảo ----
function SourcesSection({ situationId, sources, reload }: { situationId: string; sources: DmSource[]; reload: () => Promise<void> }) {
  const [adding, setAdding] = useState(false);
  return (
    <Section
      title={`Nguồn tham khảo (${sources.length})`}
      intro="Đường dẫn bài báo, tài liệu, video về tình huống này. Thêm được trước khi có ảnh. Chỉ nguồn “Đã đăng” mới hiện trên trang."
    >
      <ul className="space-y-3">
        {sources.map((s) => (
          <li key={s.id}>
            <SourceForm situationId={situationId} source={s} reload={reload} />
          </li>
        ))}
        {adding && (
          <li>
            <SourceForm situationId={situationId} source={null} reload={reload} onDone={() => setAdding(false)} />
          </li>
        )}
      </ul>
      {!adding && (
        <button type="button" className={`${smallBtn} mt-3`} onClick={() => setAdding(true)}>
          <Plus className="size-4" aria-hidden /> Thêm nguồn
        </button>
      )}
    </Section>
  );
}

function SourceForm({
  situationId,
  source,
  reload,
  onDone,
}: {
  situationId: string;
  source: DmSource | null;
  reload: () => Promise<void>;
  onDone?: () => void;
}) {
  const [f, setF] = useState({
    title: source?.title ?? "",
    url: source?.url ?? "",
    publisher: source?.publisher ?? "",
    note: source?.note ?? "",
    sort_order: source?.sort_order ?? 0,
    status: (source?.status ?? "nhap") as DmStatus,
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setErr(null);
    try {
      await fn();
      await reload();
      onDone?.();
    } catch (e) {
      setErr(errText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border-2 border-line bg-white p-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <L t="Tiêu đề" wide>
          <input className={input} value={f.title} onChange={(e) => set("title", e.target.value)} maxLength={200} />
        </L>
        <L t="Đường dẫn (https://…)" wide>
          <input className={input} value={f.url} onChange={(e) => set("url", e.target.value)} maxLength={500} inputMode="url" />
        </L>
        <L t="Nơi đăng (báo, cơ quan…)">
          <input className={input} value={f.publisher} onChange={(e) => set("publisher", e.target.value)} maxLength={120} />
        </L>
        <L t="Ghi chú">
          <input className={input} value={f.note} onChange={(e) => set("note", e.target.value)} maxLength={300} />
        </L>
        <L t="Thứ tự">
          <input className={input} type="number" min={0} max={999} value={f.sort_order} onChange={(e) => set("sort_order", Number(e.target.value) || 0)} />
        </L>
        <L t="Trạng thái">
          <select className={input} value={f.status} onChange={(e) => set("status", e.target.value as DmStatus)}>
            {Object.entries(DM_STATUS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </L>
      </div>
      {err && (
        <Notice tone="danger" className="mt-2">
          {err}
        </Notice>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className={smallBtn}
          disabled={busy}
          onClick={() => void run(() => adminDmSaveSource({ id: source?.id ?? null, situation_id: situationId, ...f }))}
        >
          <Save className="size-4" aria-hidden /> Lưu
        </button>
        {source ? (
          <button
            type="button"
            className={`${smallBtn} text-danger-ink`}
            disabled={busy}
            onClick={() => {
              if (window.confirm("Xoá nguồn này?")) void run(() => adminDmDeleteSource(source.id));
            }}
          >
            <Trash2 className="size-4" aria-hidden /> Xoá
          </button>
        ) : (
          <button type="button" className={smallBtn} onClick={onDone}>
            Huỷ
          </button>
        )}
      </div>
    </div>
  );
}

// ---- 7 mục bối cảnh ----
function ContextSection({
  situationId,
  current,
  suggestion,
  reload,
}: {
  situationId: string;
  current: BoiCanh | null;
  suggestion: BoiCanh;
  reload: () => Promise<void>;
}) {
  const empty: BoiCanh = { nguyen_nhan: "", loai_xe_thuong_gap: "", loai_duong: "", xe_co_mat: "", mat_do: "", bien_bao: "", dac_biet: "" };
  const [f, setF] = useState<BoiCanh>(current ?? empty);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "danger" | "safe"; text: string } | null>(null);
  const save = async () => {
    setBusy(true);
    setMsg(null);
    try {
      await adminDmSaveContext(situationId, f);
      await reload();
      setMsg({ tone: "safe", text: "Đã lưu bối cảnh." });
    } catch (e) {
      setMsg({ tone: "danger", text: errText(e) });
    } finally {
      setBusy(false);
    }
  };
  const fill = () => setF((x) => Object.fromEntries(BOI_CANH_MUC.map(({ key }) => [key, x[key].trim() ? x[key] : suggestion[key]])) as unknown as BoiCanh);

  return (
    <Section
      title="Bối cảnh 7 mục"
      intro={
        current ? "Đã lưu. Dùng để dựng cảnh minh hoạ vùng mù." : "Chưa lưu. Bấm “Điền gợi ý” để lấy chữ có sẵn từ ngân hàng tình huống rồi sửa / xác nhận."
      }
    >
      <ol className="space-y-3">
        {BOI_CANH_MUC.map(({ key, hoi }, k) => (
          <li key={key}>
            <label className="block space-y-1">
              <span className={label}>
                {k + 1}. {hoi}
              </span>
              <textarea
                className={`${input} min-h-20 py-2`}
                value={f[key]}
                placeholder={suggestion[key] ? `Gợi ý: ${suggestion[key]}` : ""}
                onChange={(e) => setF((x) => ({ ...x, [key]: e.target.value }))}
                maxLength={1000}
              />
            </label>
          </li>
        ))}
      </ol>
      {msg && (
        <Notice tone={msg.tone} className="mt-3">
          {msg.text}
        </Notice>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" onClick={() => void save()} loading={busy}>
          <Save className="size-5" aria-hidden /> Lưu bối cảnh
        </Button>
        <button type="button" className={smallBtn} onClick={fill}>
          Điền gợi ý vào ô trống
        </button>
      </div>
    </Section>
  );
}
