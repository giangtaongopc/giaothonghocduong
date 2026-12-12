// Nhập hàng loạt từ Excel / CSV (đặc tả mục 9.2): tải tệp mẫu → chọn tệp dữ liệu + hình / video → kiểm tra từng dòng
// (trên máy rồi chạy thử trên máy chủ) → chỉ khi MỌI dòng hợp lệ mới tải tệp lên và ghi vào kho (không nhập nửa vời).
import { useMemo, useState } from "react";
import { CheckCircle2, Download, FileSpreadsheet, Upload } from "lucide-react";
import { Button, Notice } from "@/components/ui";
import { downloadXlsx } from "@/lib/xlsx";
import { readXlsx } from "@/lib/xlsxRead";
import { csvCell, parseCsv } from "@/lib/csv";
import { importRows, setStatus, uploadMedia, type ImportResult } from "@/lib/contestApi";
import { prepareImport, templateTable, type ImportEntity, type PreparedImport } from "@/contest/importer";
import { importErrorText, problemText } from "@/contest/problems";
import { isVideoFile, prepareImage, videoDurationMs } from "@/contest/mediaPrep";
import { SOURCE_LABELS, type MediaSource } from "@/contest/types";
import { useContestAccess } from "./ContestGate";
import { errText, field, Field, useBankTags } from "./shared";

const ENTITY_LABEL: Record<ImportEntity, string> = { sign: "Biển báo", question: "Câu hỏi" };

function downloadCsv(entity: ImportEntity) {
  const t = templateTable(entity);
  // Dấu ";" để Excel cài định dạng Việt Nam mở đúng cột; BOM để giữ chữ có dấu
  const text = "\uFEFF" + [t.header, t.hint].map((r) => r.map(csvCell).join(";")).join("\r\n") + "\r\n";
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `mau-nhap-${entity === "sign" ? "bien-bao" : "cau-hoi"}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

type Stage = "idle" | "checked" | "server_ok" | "done";

export default function Import() {
  const access = useContestAccess();
  const { tags } = useBankTags();
  const [entity, setEntity] = useState<ImportEntity>("sign");
  const [table, setTable] = useState<string[][] | null>(null);
  const [dataName, setDataName] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [source, setSource] = useState<MediaSource>("drawn");
  const [privacy, setPrivacy] = useState(false);
  // Bộ 600 câu của Cục CSGT: quản trị quyết định (15/10/2026) không duyệt lại – nhập xong duyệt luôn (cần quyền duyệt)
  const [approveNow, setApproveNow] = useState(true);
  const [approved, setApproved] = useState<string | null>(null);
  const [prepared, setPrepared] = useState<PreparedImport | null>(null);
  const [server, setServer] = useState<ImportResult | null>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setPrepared(null);
    setServer(null);
    setStage("idle");
    setError(null);
    setProgress(null);
    setApproved(null);
  };

  async function readData(f: File | undefined) {
    reset();
    setTable(null);
    if (!f) return;
    setDataName(f.name);
    try {
      const rows = /\.xlsx$/i.test(f.name) ? readXlsx(new Uint8Array(await f.arrayBuffer())) : parseCsv(await f.text());
      if (rows.length < 2) throw new Error("empty");
      setTable(rows);
    } catch {
      setError("Không đọc được tệp. Dùng tệp .xlsx hoặc .csv theo mẫu.");
    }
  }

  const lineOf = (row: number) => prepared?.rows[row - 1]?.line ?? row;
  const clientErrors = useMemo(() => (prepared?.rows ?? []).filter((r) => r.errors.length > 0), [prepared]);
  const neededFiles = useMemo(() => [...new Set((prepared?.rows ?? []).map((r) => r.file).filter((f): f is string => !!f))], [prepared]);

  async function check() {
    if (!table) return;
    setBusy(true);
    setError(null);
    setServer(null);
    try {
      const p = prepareImport(entity, table, { tags, files: files.map((f) => f.name) });
      setPrepared(p);
      setStage("checked");
      if (p.headerErrors.length === 0 && p.rows.length === 0) {
        // Chỉ có dòng tiêu đề / dòng gợi ý (↳) – thường là chọn nhầm TỆP MẪU vừa tải về
        setError(`Tệp “${dataName}” không có dòng dữ liệu nào (chỉ có dòng tiêu đề / dòng gợi ý của tệp mẫu). Kiểm tra lại có chọn nhầm tệp mẫu không.`);
        return;
      }
      if (p.headerErrors.length > 0 || p.rows.some((r) => r.errors.length > 0)) return;
      if (p.rows.length > 500) {
        setError("Mỗi lần nhập tối đa 500 dòng – chia tệp ra.");
        return;
      }
      // Chạy thử trên máy chủ (ghi thử rồi huỷ) – chưa tải tệp lên
      const r = await importRows(entity, p.rows.map((x) => x.data), true);
      setServer(r);
      if (r.ok) setStage("server_ok");
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  }

  async function commit() {
    if (!prepared || stage !== "server_ok") return;
    if (source === "self_recorded" && !privacy) return;
    setBusy(true);
    setError(null);
    try {
      const ids = new Map<string, string>();
      for (const [i, name] of neededFiles.entries()) {
        setProgress(`Đang tải tệp ${i + 1}/${neededFiles.length}: ${name}`);
        const f = files.find((x) => x.name === name)!;
        let blob: Blob = f;
        let upName = f.name;
        let duration: number | undefined;
        if (isVideoFile(f)) duration = await videoDurationMs(f);
        else ({ blob, name: upName } = await prepareImage(f));
        const title = f.name.replace(/\.[^.]+$/, "").slice(0, 120);
        const r = await uploadMedia(blob, upName, {
          source,
          title: title.length >= 2 ? title : undefined,
          privacy_checked: source === "self_recorded" ? privacy : undefined,
          duration_ms: duration,
        });
        ids.set(name, r.media.id);
      }
      setProgress("Đang ghi vào kho…");
      const rows = prepared.rows.map((r) => (r.file && r.fileField ? { ...r.data, [r.fileField]: ids.get(r.file) } : r.data));
      const res = await importRows(entity, rows, false);
      setServer(res);
      setStage(res.committed ? "done" : "checked");
      if (res.committed && source === "bo600" && approveNow && access.can_review) {
        // Hình trước (câu chỉ duyệt được khi hình đã duyệt), rồi tới câu / biển – máy chủ vẫn kiểm tra căn cứ từng mục
        setProgress("Đang duyệt các mục vừa nhập…");
        const mediaIds = [...new Set(ids.values())];
        const m = mediaIds.length > 0 ? await setStatus("media", mediaIds, "approved", "Bộ 600 câu (Cục CSGT) – không duyệt lại") : [];
        const okItems: string[] = [];
        for (let i = 0; i < res.ids.length; i += 500) {
          const part = await setStatus(entity, res.ids.slice(i, i + 500), "approved", "Bộ 600 câu (Cục CSGT) – không duyệt lại");
          okItems.push(...part.filter((x) => x.ok).map((x) => x.id));
        }
        const failed = res.ids.length - okItems.length;
        setApproved(
          `Đã duyệt ${m.filter((x) => x.ok).length}/${mediaIds.length} hình và ${okItems.length}/${res.ids.length} ${entity === "sign" ? "biển" : "câu"}.` +
            (failed > 0 ? ` ${failed} mục chưa duyệt được – xem lý do ở mục Kiểm tra căn cứ.` : ""),
        );
      }
    } catch (e) {
      setError(`${errText(e)} Chưa có dòng nào được ghi vào kho (tệp đã tải lên được giữ ở mục Hình & video để dùng lại).`);
    } finally {
      setProgress(null);
      setBusy(false);
    }
  }

  if (!access.can_bank) return <Notice tone="warn">Nhập file cần quyền “Kho đề thi đấu”.</Notice>;

  return (
    <section className="grid gap-4" aria-label="Nhập file">
      <div className="card grid gap-4 p-4 md:p-5">
        <div role="radiogroup" aria-label="Loại dữ liệu" className="flex flex-wrap gap-2">
          {(["sign", "question"] as ImportEntity[]).map((e) => (
            <label key={e} className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 px-4 font-bold ${entity === e ? "border-ink bg-primary-soft" : "border-line bg-white"}`}>
              <input
                type="radio"
                name="entity"
                className="size-4"
                checked={entity === e}
                onChange={() => {
                  setEntity(e);
                  setSource(e === "sign" ? "drawn" : "engine");
                  reset();
                }}
              />
              {ENTITY_LABEL[e]}
            </label>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold">Tải tệp mẫu TRỐNG (chỉ để soạn câu mới – không dùng để chọn tệp nhập):</span>
          <Button
            variant="secondary"
            onClick={() => {
              const t = templateTable(entity);
              downloadXlsx(`mau-nhap-${entity === "sign" ? "bien-bao" : "cau-hoi"}.xlsx`, ENTITY_LABEL[entity], t.header, [t.hint], t.widths);
            }}
          >
            <FileSpreadsheet className="size-5" aria-hidden /> Tải mẫu trống .xlsx
          </Button>
          <Button variant="secondary" onClick={() => downloadCsv(entity)}>
            <Download className="size-5" aria-hidden /> Tải mẫu trống .csv
          </Button>
        </div>
        <p className="text-sm text-muted">
          Cột có (*) là bắt buộc. Dòng thứ 2 của mẫu (bắt đầu bằng ↳) là gợi ý – để nguyên hay xoá đều được.
          {entity === "sign"
            ? " Mã, tên, ý nghĩa biển chỉ chép từ trích đoạn QCVN 41:2024/BGTVT."
            : " Câu phần 1 cần biển đã có trong kho (nhập biển trước). Câu phần 3 (xe ưu tiên) nên soạn ở dashboard với nút chèn Điều 27."}
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="1. Tệp dữ liệu (.xlsx hoặc .csv)" hint={table ? `${dataName}: ${table.length - 1} dòng dữ liệu` : undefined}>
            <input type="file" accept=".xlsx,.csv,text/csv" className={field + " py-2"} onChange={(e) => void readData(e.target.files?.[0])} />
          </Field>
          <Field label="2. Hình / video ghi trong tệp (chọn nhiều tệp)" hint={files.length ? `${files.length} tệp đã chọn` : "Tên tệp phải khớp đúng ô “Hình” / “Hình / video”."}>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/svg+xml,video/mp4,video/webm"
              className={field + " py-2"}
              onChange={(e) => {
                setFiles([...(e.target.files ?? [])]);
                reset();
              }}
            />
          </Field>
          <Field label="Nguồn của các tệp hình / video">
            <select className={field} value={source} onChange={(e) => setSource(e.target.value as MediaSource)}>
              {(Object.keys(SOURCE_LABELS) as MediaSource[])
                .filter((s) => s !== "official")
                .map((s) => (
                  <option key={s} value={s}>
                    {SOURCE_LABELS[s]}
                  </option>
                ))}
            </select>
          </Field>
          {source === "bo600" && access.can_review && (
            <label className="flex items-start gap-2 rounded-2xl bg-primary-soft p-3">
              <input type="checkbox" className="mt-1 size-5" checked={approveNow} onChange={(e) => setApproveNow(e.target.checked)} />
              <span>Duyệt luôn sau khi nhập (bộ 600 câu là tài liệu chính thức của Cục CSGT – không qua bước duyệt lại; máy chủ vẫn kiểm tra đủ căn cứ từng câu).</span>
            </label>
          )}
          {source === "self_recorded" && (
            <label className="flex items-start gap-2 rounded-2xl bg-primary-soft p-3">
              <input type="checkbox" className="mt-1 size-5" checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} />
              <span>Tôi xác nhận các video đã làm mờ mặt người, biển số; quay ở vị trí an toàn.</span>
            </label>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void check()} loading={busy && stage !== "server_ok"} disabled={!table || busy}>
            <CheckCircle2 className="size-5" aria-hidden /> 3. Kiểm tra
          </Button>
          <Button variant="safe" onClick={() => void commit()} loading={busy && stage === "server_ok"} disabled={stage !== "server_ok" || busy || (source === "self_recorded" && !privacy)}>
            <Upload className="size-5" aria-hidden /> 4. Nhập vào kho
          </Button>
        </div>
        {progress && <p aria-live="polite" className="font-bold">{progress}</p>}
        {approved && <p aria-live="polite" className="font-bold text-safe-ink">{approved}</p>}
      </div>

      {error && <Notice tone="danger">{error}</Notice>}

      {prepared && prepared.headerErrors.length > 0 && (
        <Notice tone="danger" title="Tệp chưa đúng mẫu">
          <ul className="list-disc pl-5">
            {prepared.headerErrors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </Notice>
      )}
      {prepared && prepared.unknownColumns.length > 0 && <Notice tone="info">Bỏ qua các cột không có trong mẫu: {prepared.unknownColumns.join(", ")}.</Notice>}

      {clientErrors.length > 0 && (
        <Notice tone="danger" title={`${clientErrors.length} dòng cần sửa – chưa nhập dòng nào`}>
          <ul className="grid gap-1">
            {clientErrors.map((r) => (
              <li key={r.line}>
                <b>Dòng {r.line}:</b> {r.errors.join(" ")}
              </li>
            ))}
          </ul>
        </Notice>
      )}

      {server && server.errors.length > 0 && (
        <Notice tone="danger" title={`Máy chủ báo ${server.errors.length} dòng lỗi – chưa nhập dòng nào`}>
          <ul className="grid gap-1">
            {server.errors.map((e) => (
              <li key={e.row}>
                <b>Dòng {lineOf(e.row)}:</b> {importErrorText(e)}
              </li>
            ))}
          </ul>
        </Notice>
      )}

      {server && server.ok && (
        <Notice tone="safe" title={stage === "done" ? "Đã nhập vào kho" : "Kiểm tra xong – sẵn sàng nhập"}>
          <p>
            {stage === "done" ? "Đã" : "Sẽ"} thêm {server.created} mục mới, cập nhật {server.updated} mục có sẵn (cùng mã).
            {stage !== "done" && neededFiles.length > 0 && ` Sẽ tải lên ${neededFiles.length} tệp hình / video.`}
          </p>
          {server.warnings.length > 0 && (
            <>
              <p className="mt-2 font-bold">{server.warnings.length} dòng vào kho nhưng CHƯA duyệt được tới khi bổ sung căn cứ:</p>
              <ul className="grid gap-1">
                {server.warnings.map((w) => (
                  <li key={w.row}>
                    <b>Dòng {lineOf(w.row)}:</b> {w.problems.map(problemText).join(" ")}
                  </li>
                ))}
              </ul>
            </>
          )}
        </Notice>
      )}
    </section>
  );
}
