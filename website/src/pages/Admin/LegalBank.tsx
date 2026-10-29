// /admin/kho-can-cu – KHO CĂN CỨ PHÁP LÝ (migration 037; xem: quyền "legal" / "contest_bank" / "contest_review";
// nhập, xoá: quyền "legal"; mọi thao tác cần đăng nhập 2 lớp).
//  * Văn bản: lọc theo tình trạng, cảnh báo văn bản hết / sắp hết hiệu lực mà căn cứ của nó còn được dùng.
//  * Căn cứ: nguyên văn, các phiên bản, trạng thái đối chiếu, nơi đang dùng (câu hỏi, biển báo, tình huống).
//  * Nhập Excel 2 trang tính: kiểm tra từng dòng trên máy → chạy thử trên máy chủ → nhập thật (còn lỗi là không nhập gì).
//    Xuất Excel kho hiện tại để sửa rồi nhập lại.
// SECURITY: nguyên văn hiển thị dạng chữ (React tự thoát ký tự) – không render HTML; máy chủ tự kiểm tra lại mọi thứ.
import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from "react";
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet, Search, Trash2, Upload } from "lucide-react";
import { Badge, Button, Notice, Spinner } from "@/components/ui";
import {
  docInForce,
  indexLegalKho,
  LEGAL_DOC_COLUMNS,
  LEGAL_DOC_STATUS_LABELS,
  LEGAL_KIND_LABELS,
  LEGAL_PROV_COLUMNS,
  LEGAL_REVIEW_LABELS,
  LEGAL_ROW_ERROR_LABELS,
  legalCitation,
  legalFold,
  legalLocation,
  legalWorkbookTables,
  parseLegalWorkbook,
  provisionAt,
  validateLegalRows,
  vnDate,
  type LegalDocStatus,
  type LegalDocument,
  type LegalKind,
  type LegalReviewStatus,
  type LegalRowError,
  type ParsedLegalWorkbook,
} from "@/lib/legal";
import {
  adminLegalDeleteDocument,
  adminLegalDeleteProvision,
  adminLegalImport,
  adminLegalKho,
  type AdminLegalKho,
  type LegalImportResult,
} from "@/lib/legalApi";
import { downloadXlsxBook } from "@/lib/xlsx";
import { readXlsxSheets } from "@/lib/xlsxRead";
import { errText, field, fieldBase, smallBtn } from "./contest/shared";
import { AdminHeader } from "./AdminLayout";

type Tab = "docs" | "provs" | "import";
const TABS: { id: Tab; label: string }[] = [
  { id: "docs", label: "Văn bản" },
  { id: "provs", label: "Căn cứ" },
  { id: "import", label: "Nhập / xuất Excel" },
];

const STATUS_TONE: Record<LegalDocStatus, "safe" | "info" | "danger"> = { in_force: "safe", amended: "info", expired: "danger" };
const REVIEW_TONE: Record<LegalReviewStatus, "safe" | "warn" | "danger"> = { verified: "safe", unverified: "warn", needs_review: "danger" };

/** Cộng n ngày vào YYYY-MM-DD. */
function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function usageText(u: { questions: number; signs: number; situations: number } | undefined): string {
  if (!u) return "";
  return [u.questions && `${u.questions} câu hỏi`, u.signs && `${u.signs} biển`, u.situations && `${u.situations} tình huống`].filter(Boolean).join(" · ");
}

function saveTables(filename: string, kho?: AdminLegalKho) {
  const tables = legalWorkbookTables(kho);
  // dòng gợi ý ngay dưới tiêu đề (bắt đầu bằng "↳" – nhập lại thì bị bỏ qua)
  downloadXlsxBook(
    filename,
    tables.map((t) => ({ name: t.name, header: t.header, rows: [t.hint, ...t.rows], widths: t.widths })),
  );
}

export default function LegalBank() {
  const [kho, setKho] = useState<AdminLegalKho | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("docs");

  const reload = useCallback(async () => {
    try {
      setKho(await adminLegalKho());
      setError(null);
    } catch (e) {
      setError(errText(e));
    }
  }, []);
  useEffect(() => {
    void reload();
  }, [reload]);

  const idx = useMemo(() => (kho ? indexLegalKho(kho) : null), [kho]);

  if (error && !kho) return <Notice tone="warn">{error}</Notice>;
  if (!kho || !idx) return <Spinner />;

  const verified = kho.provisions.filter((p) => p.review_status === "verified").length;
  return (
    <div className="grid gap-5">
      <AdminHeader
        title="Kho căn cứ pháp lý"
        intro={
          <>
            Danh mục văn bản và NGUYÊN VĂN từng căn cứ (mã CC-…). Câu hỏi, mẫu tình huống, quy tắc nhường đường chỉ được duyệt khi mọi mã căn cứ đã đối chiếu và
            văn bản còn hiệu lực. Sửa kho bằng tệp Excel: xuất → sửa → nhập lại.
          </>
        }
      />
      <div className="flex flex-wrap gap-2 text-sm">
        <Badge tone="info">{kho.documents.length} văn bản</Badge>
        <Badge tone="info">
          {new Set(kho.provisions.map((p) => p.code)).size} mã căn cứ · {kho.provisions.length} phiên bản
        </Badge>
        <Badge tone="safe">{verified} phiên bản đã đối chiếu</Badge>
        <Badge tone="warn">{kho.provisions.length - verified} chưa đối chiếu / cần xem lại</Badge>
        <span className="self-center text-muted">Hôm nay (giờ máy chủ): {vnDate(kho.today)}</span>
      </div>
      {error && <Notice tone="warn">{error}</Notice>}
      {msg && <Notice tone="safe">{msg}</Notice>}
      <nav className="flex flex-wrap gap-2" aria-label="Phần của kho căn cứ">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`${smallBtn} ${tab === t.id ? "border-ink bg-primary" : ""}`}
            aria-current={tab === t.id ? "page" : undefined}
          >
            {t.label}
          </button>
        ))}
      </nav>
      {tab === "docs" && <DocsTab kho={kho} onChanged={reload} setMsg={setMsg} setError={setError} />}
      {tab === "provs" && <ProvsTab kho={kho} onChanged={reload} setMsg={setMsg} setError={setError} />}
      {tab === "import" && <ImportTab kho={kho} onImported={reload} setMsg={setMsg} />}
    </div>
  );
}

interface TabProps {
  kho: AdminLegalKho;
  onChanged: () => Promise<void>;
  setMsg: (m: string | null) => void;
  setError: (m: string | null) => void;
}

// ---------------------------------------------------------------------------------------------------------------------
// Văn bản
// ---------------------------------------------------------------------------------------------------------------------
interface DocWarn {
  tone: "danger" | "warn";
  text: string;
}

function docWarnings(d: LegalDocument, kho: AdminLegalKho): DocWarn[] {
  const out: DocWarn[] = [];
  const codes = new Set(kho.provisions.filter((p) => p.doc_code === d.code).map((p) => p.code));
  const inUse = [...codes].filter((c) => kho.usage[c]).length;
  if (!docInForce(d, kho.today)) {
    const notYet = (d.applies_from ?? d.effective_from ?? "") > kho.today;
    out.push({
      tone: inUse ? "danger" : "warn",
      text: `${notYet ? "Chưa tới ngày áp dụng" : "Hết hiệu lực"}${inUse ? ` – còn ${inUse} mã căn cứ đang được dùng` : ""}`,
    });
  } else if (d.effective_to && d.effective_to <= addDays(kho.today, 30)) {
    out.push({ tone: inUse ? "danger" : "warn", text: `Sắp hết hiệu lực (${vnDate(d.effective_to)})${inUse ? ` – ${inUse} mã căn cứ đang được dùng` : ""}` });
  }
  if (d.status !== "expired" && !d.effective_from && !d.applies_from) out.push({ tone: "warn", text: "Chưa ghi ngày hiệu lực" });
  if (d.status === "expired" && !d.effective_to) out.push({ tone: "warn", text: "Hết hiệu lực nhưng chưa ghi ngày hết" });
  if (!d.source_url) out.push({ tone: "warn", text: "Chưa có link nguồn chính thức" });
  return out;
}

function DocsTab({ kho, onChanged, setMsg, setError }: TabProps) {
  const [status, setStatus] = useState<LegalDocStatus | "" | "warn">("");
  const rows = useMemo(
    () =>
      kho.documents
        .map((d) => ({ d, warns: docWarnings(d, kho), provs: new Set(kho.provisions.filter((p) => p.doc_code === d.code).map((p) => p.code)).size }))
        .filter((r) => (status === "warn" ? r.warns.some((w) => w.tone === "danger") || !docInForce(r.d, kho.today) : !status || r.d.status === status)),
    [kho, status],
  );

  async function remove(code: string) {
    if (!window.confirm(`Xoá văn bản ${code} khỏi danh mục? (Chỉ xoá được khi không còn căn cứ nào thuộc văn bản này.)`)) return;
    setMsg(null);
    try {
      await adminLegalDeleteDocument(code);
      setMsg(`Đã xoá văn bản ${code}.`);
      await onChanged();
    } catch (e) {
      setError(errText(e));
    }
  }

  return (
    <section className="grid gap-3">
      <label className="flex flex-wrap items-center gap-2">
        <span className="font-bold">Tình trạng</span>
        <select className={fieldBase} value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
          <option value="">Tất cả</option>
          {(Object.keys(LEGAL_DOC_STATUS_LABELS) as LegalDocStatus[]).map((s) => (
            <option key={s} value={s}>
              {LEGAL_DOC_STATUS_LABELS[s]}
            </option>
          ))}
          <option value="warn">Cần chú ý (không còn hiệu lực hôm nay)</option>
        </select>
        <span className="text-muted">{rows.length} văn bản</span>
      </label>
      {rows.length === 0 && <Notice>Chưa có văn bản nào – vào “Nhập / xuất Excel” để nhập danh mục.</Notice>}
      <ul className="grid gap-3">
        {rows.map(({ d, warns, provs }) => (
          <li key={d.code} className="grid gap-2 rounded-2xl border-2 border-line bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold">
                  <span className="mr-2 rounded bg-cream px-1.5 font-mono text-sm">{d.code}</span>
                  {d.title}
                </p>
                <p className="text-sm text-muted">{[d.number, d.issuer, d.issued_on && `ban hành ${vnDate(d.issued_on)}`].filter(Boolean).join(" · ")}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={STATUS_TONE[d.status]}>{LEGAL_DOC_STATUS_LABELS[d.status]}</Badge>
                {kho.can_edit && provs === 0 && (
                  <button type="button" className={smallBtn} onClick={() => void remove(d.code)} title="Xoá văn bản nhập nhầm">
                    <Trash2 size={16} aria-hidden /> Xoá
                  </button>
                )}
              </div>
            </div>
            <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="inline text-muted">Hiệu lực: </dt>
                <dd className="inline">{vnDate(d.effective_from) || "—"}</dd>
              </div>
              <div>
                <dt className="inline text-muted">Áp dụng riêng: </dt>
                <dd className="inline">{vnDate(d.applies_from) || "—"}</dd>
              </div>
              <div>
                <dt className="inline text-muted">Hết hiệu lực: </dt>
                <dd className="inline">{vnDate(d.effective_to) || "—"}</dd>
              </div>
              <div>
                <dt className="inline text-muted">Căn cứ thuộc văn bản: </dt>
                <dd className="inline">{provs}</dd>
              </div>
              {d.replaced_by && (
                <div>
                  <dt className="inline text-muted">Thay thế bởi: </dt>
                  <dd className="inline font-mono">{d.replaced_by}</dd>
                </div>
              )}
              {d.issued_with && (
                <div className="sm:col-span-2">
                  <dt className="inline text-muted">Ban hành kèm: </dt>
                  <dd className="inline">{d.issued_with}</dd>
                </div>
              )}
              {d.source_url && (
                <div className="sm:col-span-2">
                  <dt className="inline text-muted">Nguồn: </dt>
                  <dd className="inline break-all">
                    <a className="underline" href={d.source_url} target="_blank" rel="noopener noreferrer">
                      {d.source_url}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
            {d.watch_note && <p className="whitespace-pre-wrap rounded-xl bg-cream px-3 py-2 text-sm">Theo dõi: {d.watch_note}</p>}
            {warns.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {warns.map((w) => (
                  <li key={w.text}>
                    <Badge tone={w.tone}>
                      <AlertTriangle size={14} className="mr-1 inline" aria-hidden />
                      {w.text}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Căn cứ
// ---------------------------------------------------------------------------------------------------------------------
function ProvsTab({ kho, onChanged, setMsg, setError }: TabProps) {
  const idx = useMemo(() => indexLegalKho(kho), [kho]);
  const [doc, setDoc] = useState("");
  const [review, setReview] = useState<LegalReviewStatus | "">("");
  const [kind, setKind] = useState<LegalKind | "">("");
  const [usedOnly, setUsedOnly] = useState(false);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const codes = useMemo(() => {
    const needle = legalFold(q);
    return [...idx.versions.keys()].sort().filter((code) => {
      const versions = idx.versions.get(code)!;
      const latest = versions[versions.length - 1];
      if (doc && !versions.some((v) => v.doc_code === doc)) return false;
      if (review && latest.review_status !== review) return false;
      if (kind && latest.kind !== kind) return false;
      if (usedOnly && !kho.usage[code]) return false;
      if (needle) {
        const hay = legalFold(versions.map((v) => `${code} ${legalLocation(v)} ${v.excerpt} ${v.used_for ?? ""} ${v.legacy_key ?? ""}`).join(" "));
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [idx, kho.usage, doc, review, kind, usedOnly, q]);

  async function remove(code: string, version: number) {
    if (!window.confirm(`Xoá ${code} phiên bản ${version}? (Chỉ xoá được phiên bản cao nhất, chưa đối chiếu, chưa có nơi dùng.)`)) return;
    setMsg(null);
    try {
      await adminLegalDeleteProvision(code, version);
      setMsg(`Đã xoá ${code} phiên bản ${version}.`);
      await onChanged();
    } catch (e) {
      setError(errText(e));
    }
  }

  return (
    <section className="grid gap-3">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <label className="grid gap-1">
          <span className="font-bold">Văn bản</span>
          <select className={field} value={doc} onChange={(e) => setDoc(e.target.value)}>
            <option value="">Tất cả</option>
            {kho.documents.map((d) => (
              <option key={d.code} value={d.code}>
                {d.code} – {d.title.slice(0, 50)}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1">
          <span className="font-bold">Trạng thái (bản mới nhất)</span>
          <select className={field} value={review} onChange={(e) => setReview(e.target.value as LegalReviewStatus | "")}>
            <option value="">Tất cả</option>
            {(Object.keys(LEGAL_REVIEW_LABELS) as LegalReviewStatus[]).map((s) => (
              <option key={s} value={s}>
                {LEGAL_REVIEW_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1">
          <span className="font-bold">Loại căn cứ</span>
          <select className={field} value={kind} onChange={(e) => setKind(e.target.value as LegalKind | "")}>
            <option value="">Tất cả</option>
            {(Object.keys(LEGAL_KIND_LABELS) as LegalKind[]).map((k) => (
              <option key={k} value={k}>
                {LEGAL_KIND_LABELS[k]}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1">
          <span className="font-bold">Tìm (không cần dấu)</span>
          <span className="relative">
            <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
            <input className={`${field} pl-10`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="mã, điều, chữ trong nguyên văn…" />
          </span>
        </label>
      </div>
      <label className="flex items-center gap-2">
        <input type="checkbox" className="size-5" checked={usedOnly} onChange={(e) => setUsedOnly(e.target.checked)} />
        Chỉ mã đang được dùng
        <span className="text-muted">· {codes.length} mã</span>
      </label>
      {codes.length === 0 && <Notice>Không có căn cứ nào khớp.</Notice>}
      <ul className="grid gap-3">
        {codes.map((code) => {
          const versions = idx.versions.get(code)!;
          const latest = versions[versions.length - 1];
          const now = provisionAt(idx, code, kho.today);
          const nowDoc = now ? idx.docs.get(now.doc_code) : undefined;
          const inForce = !!now && !!nowDoc && docInForce(nowDoc, kho.today);
          const usage = kho.usage[code];
          const problem = usage && (!inForce || now?.review_status !== "verified");
          const isOpen = open === code;
          return (
            <li key={code} className={`grid gap-2 rounded-2xl border-2 bg-white p-4 ${problem ? "border-danger" : "border-line"}`}>
              <button type="button" className="grid gap-1 text-left" onClick={() => setOpen(isOpen ? null : code)} aria-expanded={isOpen}>
                <span className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-cream px-1.5 font-mono text-sm font-bold">{code}</span>
                  <span className="font-bold">{legalCitation(latest, idx.docs.get(latest.doc_code)) || latest.doc_code}</span>
                </span>
                <span className="flex flex-wrap items-center gap-2 text-sm">
                  <Badge tone={REVIEW_TONE[latest.review_status]}>{LEGAL_REVIEW_LABELS[latest.review_status]}</Badge>
                  <Badge tone="info">{LEGAL_KIND_LABELS[latest.kind]}</Badge>
                  {versions.length > 1 && <Badge tone="info">{versions.length} phiên bản</Badge>}
                  {!inForce && <Badge tone="danger">Không có phiên bản hiệu lực hôm nay</Badge>}
                  {usage && <span className="text-muted">Đang dùng: {usageText(usage)}</span>}
                  {latest.used_for && <span className="text-muted">· Dùng cho: {latest.used_for}</span>}
                </span>
                {!isOpen && <span className="line-clamp-2 text-sm text-muted">{latest.excerpt}</span>}
              </button>
              {isOpen && (
                <ol className="grid gap-3">
                  {[...versions].reverse().map((v) => (
                    <li key={v.version} className={`grid gap-2 rounded-xl border-2 p-3 ${now?.version === v.version ? "border-safe" : "border-line"}`}>
                      <p className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-bold">Phiên bản {v.version}</span>
                        {now?.version === v.version && <Badge tone="safe">Đang áp dụng</Badge>}
                        <span className="text-muted">
                          {legalCitation(v, idx.docs.get(v.doc_code))}
                          {v.effective_from && ` · từ ${vnDate(v.effective_from)}`}
                          {v.effective_to && ` · đến trước ${vnDate(v.effective_to)}`}
                        </span>
                      </p>
                      <blockquote className="whitespace-pre-wrap rounded-xl bg-cream px-3 py-2">{v.excerpt}</blockquote>
                      <p className="text-sm text-muted">
                        {LEGAL_REVIEW_LABELS[v.review_status]}
                        {v.checked_by && ` · ${v.checked_by}`}
                        {v.checked_on && ` · ${vnDate(v.checked_on)}`}
                        {v.legacy_key && ` · mã cũ ${v.legacy_key}`}
                        {v.note && ` · ${v.note}`}
                      </p>
                      {kho.can_edit && v.version === latest.version && v.review_status !== "verified" && !usage && (
                        <button type="button" className={`${smallBtn} justify-self-start`} onClick={() => void remove(code, v.version)}>
                          <Trash2 size={16} aria-hidden /> Xoá phiên bản nhập nhầm
                        </button>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Nhập / xuất Excel
// ---------------------------------------------------------------------------------------------------------------------
const SHEET_LABEL = { docs: "Danh muc van ban", provs: "Kho can cu" } as const;
const COLUMN_LABEL: Record<"docs" | "provs", Record<string, string>> = {
  docs: Object.fromEntries(LEGAL_DOC_COLUMNS.map((c) => [c.key, c.header])),
  provs: Object.fromEntries(LEGAL_PROV_COLUMNS.map((c) => [c.key, c.header])),
};

function ErrorTable({ errors }: { errors: readonly LegalRowError[] }) {
  return (
    <div className="max-h-96 overflow-auto rounded-2xl border-2 border-line bg-white">
      <table className="w-full text-left text-sm">
        <thead className="sticky top-0 bg-cream">
          <tr>
            <th className="px-3 py-2">Trang</th>
            <th className="px-3 py-2">Dòng</th>
            <th className="px-3 py-2">Cột</th>
            <th className="px-3 py-2">Lỗi</th>
          </tr>
        </thead>
        <tbody>
          {errors.map((e, i) => (
            <tr key={`${e.sheet}-${e.row}-${e.field}-${e.code}-${i}`} className="border-t border-line">
              <td className="px-3 py-1.5">{SHEET_LABEL[e.sheet]}</td>
              <td className="px-3 py-1.5">{e.row}</td>
              <td className="px-3 py-1.5">{COLUMN_LABEL[e.sheet][e.field] ?? e.field}</td>
              <td className="px-3 py-1.5">{LEGAL_ROW_ERROR_LABELS[e.code] ?? e.code}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ImportTab({ kho, onImported, setMsg }: { kho: AdminLegalKho; onImported: () => Promise<void>; setMsg: (m: string | null) => void }) {
  const [fileName, setFileName] = useState("");
  const [parsed, setParsed] = useState<ParsedLegalWorkbook | null>(null);
  const [readError, setReadError] = useState<string | null>(null);
  const [server, setServer] = useState<LegalImportResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const localErrors = useMemo(() => (parsed && parsed.fileErrors.length === 0 ? validateLegalRows(parsed.docs, parsed.provs, kho) : []), [parsed, kho]);
  const canCheck = !!parsed && parsed.fileErrors.length === 0 && localErrors.length === 0 && (parsed.docs.length > 0 || parsed.provs.length > 0);

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    setParsed(null);
    setServer(null);
    setReadError(null);
    setApiError(null);
    setMsg(null);
    if (!f) return;
    setFileName(f.name);
    if (!/\.xlsx$/i.test(f.name)) {
      setReadError("Chỉ nhận tệp Excel .xlsx (lưu lại bằng Excel nếu đang là .xls / .csv).");
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setReadError("Tệp lớn hơn 10 MB.");
      return;
    }
    try {
      setParsed(parseLegalWorkbook(readXlsxSheets(new Uint8Array(await f.arrayBuffer()))));
    } catch {
      setReadError("Không đọc được tệp – hãy mở bằng Excel và lưu lại dạng .xlsx.");
    }
  }

  async function run(dryRun: boolean) {
    if (!parsed) return;
    setBusy(true);
    setApiError(null);
    try {
      const r = await adminLegalImport(parsed.docs, parsed.provs, dryRun);
      setServer(r);
      if (r.ok && !dryRun) {
        setMsg(
          `Đã nhập: ${r.counts?.docs_new ?? 0} văn bản mới, ${r.counts?.docs_changed ?? 0} văn bản cập nhật; ${r.counts?.provs_new ?? 0} căn cứ mới, ${
            r.counts?.provs_changed ?? 0
          } căn cứ cập nhật.`,
        );
        setParsed(null);
        setServer(null);
        await onImported();
      }
    } catch (e) {
      setApiError(errText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="grid gap-4">
      <Notice title="Cách làm">
        Tệp Excel có 2 trang tính “{SHEET_LABEL.docs}” và “{SHEET_LABEL.provs}”. Văn bản mới thay thế → thêm dòng PHIÊN BẢN mới cho mã căn cứ (không sửa dòng
        cũ). Căn cứ “Đã đối chiếu” không đổi được nguyên văn. Còn một dòng lỗi thì không nhập dòng nào.
      </Notice>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => saveTables("mau-kho-can-cu.xlsx")}>
          <Download size={18} aria-hidden /> Tải tệp mẫu
        </Button>
        <Button variant="secondary" onClick={() => saveTables(`kho-can-cu-${kho.today}.xlsx`, kho)} disabled={kho.documents.length === 0}>
          <FileSpreadsheet size={18} aria-hidden /> Xuất kho hiện tại
        </Button>
      </div>
      {kho.can_edit ? (
        <>
          <label className="grid gap-1">
            <span className="font-bold">Chọn tệp kho căn cứ (.xlsx)</span>
            <input
              type="file"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={(e) => void onFile(e)}
              className={field}
            />
          </label>
          {readError && <Notice tone="warn">{readError}</Notice>}
          {parsed && (
            <div className="grid gap-3">
              <p>
                <b>{fileName}</b>: {parsed.docs.length} văn bản, {parsed.provs.length} dòng căn cứ.
                {parsed.unknownColumns.length > 0 && <span className="text-muted"> Bỏ qua cột lạ: {parsed.unknownColumns.join("; ")}.</span>}
              </p>
              {parsed.fileErrors.length > 0 && (
                <Notice tone="warn" title="Tệp chưa đúng mẫu">
                  <ul className="list-disc pl-5">
                    {parsed.fileErrors.map((e) => (
                      <li key={e}>{e}</li>
                    ))}
                  </ul>
                </Notice>
              )}
              {localErrors.length > 0 && (
                <>
                  <Notice tone="warn">{localErrors.length} lỗi – sửa trong Excel rồi chọn lại tệp (chưa nhập dòng nào).</Notice>
                  <ErrorTable errors={localErrors} />
                </>
              )}
              {canCheck && (
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="secondary" loading={busy} onClick={() => void run(true)}>
                    <CheckCircle2 size={18} aria-hidden /> Kiểm tra trên máy chủ
                  </Button>
                  <Button loading={busy} disabled={!server?.ok} onClick={() => void run(false)}>
                    <Upload size={18} aria-hidden /> Nhập vào kho
                  </Button>
                  {!server && <span className="text-sm text-muted">Bước 1: kiểm tra trên máy chủ · Bước 2: nhập.</span>}
                </div>
              )}
              {apiError && <Notice tone="warn">{apiError}</Notice>}
              {server && !server.ok && (
                <>
                  <Notice tone="warn">Máy chủ báo {server.errors.length} lỗi – chưa nhập dòng nào.</Notice>
                  <ErrorTable errors={server.errors} />
                </>
              )}
              {server?.ok && server.dry_run && server.counts && (
                <Notice tone="safe" title="Máy chủ kiểm tra: không lỗi">
                  Sẽ thêm {server.counts.docs_new} văn bản, cập nhật {server.counts.docs_changed} ({server.counts.docs_same} giữ nguyên); thêm{" "}
                  {server.counts.provs_new} căn cứ, cập nhật {server.counts.provs_changed} ({server.counts.provs_same} giữ nguyên).
                </Notice>
              )}
            </div>
          )}
        </>
      ) : (
        <Notice>Tài khoản này chỉ được xem kho. Nhập / xoá cần quyền “Kho căn cứ pháp lý”.</Notice>
      )}
    </section>
  );
}
