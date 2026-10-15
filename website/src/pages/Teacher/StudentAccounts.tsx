// Tài khoản học sinh của một trường: cấp theo lớp (mật khẩu ban đầu chung, học sinh tự đổi ở lần đầu),
// xác nhận khi mã đang có người dùng, cấp lại mật khẩu, khoá tài khoản (chuyển trường / hết năm học), in phiếu, tải Excel.
// Dùng ở Góc thầy cô (trường của giáo viên) và trang quản trị (admin có quyền "students").
// SECURITY: quyền kiểm tra ở server (can_manage_students trong SQL và Edge Function manage-students).

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { ChevronDown, ChevronRight, ClipboardPaste, Download, KeyRound, Lock, Printer, RefreshCw, UserPlus } from "lucide-react";
import { Badge, Button, Notice, Spinner } from "@/components/ui";
import {
  ApiError,
  StudentConflictError,
  archiveStudents,
  getSchoolCodeInfo,
  issueStudents,
  listSchoolStudents,
  resetStudentPasswords,
  type SchoolCodeInfo,
  type StudentAccount,
  type StudentConflict,
} from "@/lib/api";
import { buildStudentCode, classCode, currentSchoolYear, randomInitialPassword, shiftSchoolYear } from "@/lib/studentCode";
import { classNameSchema, firstError, studentPasswordSchema } from "@/lib/schemas";
import { formatDateTime } from "@/lib/chart";
import { compareVi } from "@/lib/text";
import { downloadXlsx } from "@/lib/xlsx";
import { printStudentSlips } from "@/lib/printSlips";
import { setStudentNames } from "@/lib/contestRoomsApi";

type Msg = { tone: "safe" | "warn"; text: string } | null;
const input = "min-h-12 w-full rounded-2xl border-2 border-line bg-white px-4";
const today = () => new Date().toISOString().slice(0, 10);
const numberOf = (code: string) => Number(code.slice(-2));

/** Chia mảng thành từng phần ≤ n (Edge Function nhận tối đa 100–500 id mỗi lần). */
function chunks<T>(arr: T[], n: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}

interface Group {
  key: string;
  schoolYear: string;
  className: string;
  students: StudentAccount[];
}

export function StudentAccounts({ schoolId }: { schoolId: string }) {
  const [info, setInfo] = useState<SchoolCodeInfo | null>(null);
  const [students, setStudents] = useState<StudentAccount[] | null>(null);
  const [archived, setArchived] = useState<StudentAccount[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<Msg>(null);
  const year = currentSchoolYear();

  const reload = useCallback(async () => {
    try {
      const [i, s] = await Promise.all([getSchoolCodeInfo(schoolId), listSchoolStudents(schoolId)]);
      setInfo(i);
      setStudents(s);
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Không tải được danh sách tài khoản.");
    }
  }, [schoolId]);

  useEffect(() => {
    setInfo(null);
    setStudents(null);
    setArchived(null);
    void reload();
  }, [reload]);

  const groups = useMemo<Group[]>(() => {
    const map = new Map<string, Group>();
    for (const s of students ?? []) {
      const key = `${s.school_year ?? ""}|${s.class_name ?? ""}`;
      if (!map.has(key)) map.set(key, { key, schoolYear: s.school_year ?? "", className: s.class_name ?? "", students: [] });
      map.get(key)!.students.push(s);
    }
    return [...map.values()].sort((a, b) => b.schoolYear.localeCompare(a.schoolYear) || compareVi(a.className, b.className));
  }, [students]);

  const oldYear = useMemo(() => (students ?? []).filter((s) => s.school_year && s.school_year < year), [students, year]);

  if (error) return <Notice tone="warn">{error}</Notice>;
  if (!info || !students) return <Spinner />;

  const prefix = info.province_code && info.code ? `${info.province_code}-${info.code}` : null;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-primary-soft p-4">
        <KeyRound className="size-6" aria-hidden />
        <p className="flex-1">
          {prefix ? (
            <>
              Mã học sinh của trường bắt đầu bằng <strong className="font-mono text-xl">{prefix}</strong> · Năm học hiện tại <strong>{year}</strong>
            </>
          ) : (
            <>Trường chưa có mã trường.</>
          )}
        </p>
        <p className="text-sm text-muted">Ví dụ: {prefix ?? "HN-ND"}-7A2-05 = lớp 7A2, số thứ tự 05.</p>
      </div>

      {!prefix && (
        <Notice tone="warn" title="Chưa cấp được tài khoản">
          Nhờ quản trị viên đặt <strong>mã trường</strong> (2–4 chữ, ví dụ ND) cho “{info.name}” ở trang quản trị → Trường học.
        </Notice>
      )}

      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}

      {oldYear.length > 0 && (
        <ArchiveOldYear schoolId={schoolId} students={oldYear} onDone={async (n) => {
          setMsg({ tone: "safe", text: `Đã khoá ${n} tài khoản năm học cũ.` });
          await reload();
        }} />
      )}

      {prefix && <IssueForm schoolId={schoolId} info={info} students={students} year={year} onIssued={reload} />}

      <section aria-labelledby="class-list" className="grid gap-3">
        <h3 id="class-list" className="text-lg">
          Danh sách theo lớp ({students.length} tài khoản đang dùng)
        </h3>
        {groups.length === 0 ? (
          <p className="text-muted">Chưa cấp tài khoản nào.</p>
        ) : (
          groups.map((g) => (
            <ClassGroup
              key={g.key}
              group={g}
              schoolId={schoolId}
              schoolLabel={info.label}
              current={g.schoolYear === year}
              onChanged={async (text) => {
                setMsg({ tone: "safe", text });
                await reload();
              }}
            />
          ))
        )}
      </section>

      <section className="grid gap-2">
        {archived === null ? (
          <div>
            <Button
              variant="ghost"
              onClick={() =>
                listSchoolStudents(schoolId, true)
                  .then((all) => setArchived(all.filter((s) => s.archived_at)))
                  .catch(() => setArchived([]))
              }
            >
              Xem tài khoản đã khoá
            </Button>
          </div>
        ) : (
          <details open className="rounded-2xl border border-line bg-white p-4">
            <summary className="cursor-pointer font-bold">Tài khoản đã khoá ({archived.length})</summary>
            {archived.length === 0 ? (
              <p className="mt-2 text-muted">Chưa có.</p>
            ) : (
              <div className="mt-3 max-h-80 overflow-auto">
                <table className="w-full min-w-[480px] text-left text-sm">
                  <thead className="text-muted">
                    <tr>
                      <th className="py-1 pr-3">Mã</th>
                      <th className="py-1 pr-3">Biệt danh</th>
                      <th className="py-1 pr-3">Năm học</th>
                      <th className="py-1">Khoá lúc</th>
                    </tr>
                  </thead>
                  <tbody>
                    {archived.map((s) => (
                      <tr key={s.user_id} className="border-t border-line">
                        <td className="py-1 pr-3 font-mono">{s.login_code}</td>
                        <td className="py-1 pr-3">{s.display_name}</td>
                        <td className="py-1 pr-3">{s.school_year}</td>
                        <td className="py-1">{s.archived_at ? formatDateTime(s.archived_at) : ""}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </details>
        )}
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------- cấp tài khoản
function IssueForm({ schoolId, info, students, year, onIssued }: { schoolId: string; info: SchoolCodeInfo; students: StudentAccount[]; year: string; onIssued: () => Promise<void> }) {
  const [className, setClassName] = useState("");
  const [schoolYear, setSchoolYear] = useState(year);
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(40);
  const [password, setPassword] = useState(() => randomInitialPassword());
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const [conflicts, setConflicts] = useState<StudentConflict[] | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [result, setResult] = useState<null | { codes: string[]; failed: { code: string; error: string }[]; className: string; schoolYear: string; password: string; archived: number }>(null);

  const cls = classCode(className);
  const taken = useMemo(
    () => students.filter((s) => s.school_year === schoolYear && s.class_name && classCode(s.class_name) === cls).map((s) => numberOf(s.login_code)),
    [students, schoolYear, cls],
  );

  // Lớp đã có tài khoản → gợi ý số tiếp theo; lớp mới → 01–40
  useEffect(() => {
    const next = taken.length ? Math.max(...taken) + 1 : 1;
    setFrom(Math.min(next, 99));
    setTo(taken.length ? Math.min(next, 99) : 40);
    setConflicts(null);
    setConfirmed(false);
  }, [cls, schoolYear, taken]);

  const count = to - from + 1;
  const preview = cls && info.code && info.province_code && count > 0
    ? `${buildStudentCode(info.province_code, info.code, cls, from)}${count > 1 ? ` → ${buildStudentCode(info.province_code, info.code, cls, to)}` : ""}`
    : null;
  // Chưa xem trước được mã → nói rõ lý do (thay vì chỉ làm mờ nút)
  const hint = !className.trim()
    ? "Nhập tên lớp (ví dụ 7A2, 10A10, 12TN11) để xem trước mã sẽ cấp."
    : !cls
      ? `“${className.trim()}” chưa dùng làm mã lớp được: tên lớp phải bắt đầu bằng số và dài tối đa 8 chữ/số (không tính dấu cách, dấu chấm, gạch).`
      : count <= 0
        ? "“Đến số” phải lớn hơn hoặc bằng “Từ số”."
        : null;

  async function submit(e: FormEvent, replace = false) {
    e.preventDefault();
    setMsg(null);
    const c = classNameSchema.safeParse(className);
    if (!c.success || !c.data) return setMsg({ tone: "warn", text: c.success ? "Nhập tên lớp, ví dụ 7A2." : firstError(c.error) });
    if (!cls) return setMsg({ tone: "warn", text: "Tên lớp phải bắt đầu bằng số, tối đa 8 chữ/số, ví dụ 7A2, 10A3, 12TN11." });
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to > 99 || to < from) return setMsg({ tone: "warn", text: "Số thứ tự từ 01 đến 99, “đến số” không nhỏ hơn “từ số”." });
    if (count > 60) return setMsg({ tone: "warn", text: "Mỗi lần cấp tối đa 60 tài khoản." });
    const p = studentPasswordSchema.safeParse(password);
    if (!p.success) return setMsg({ tone: "warn", text: firstError(p.error) });
    if (replace && !confirmed) return setMsg({ tone: "warn", text: "Tích ô xác nhận trước khi khoá tài khoản cũ." });
    setBusy(true);
    try {
      const r = await issueStudents({ school_id: schoolId, class_name: c.data, from, to, school_year: schoolYear, password, replace });
      setResult({ codes: r.created, failed: r.failed, className: c.data, schoolYear, password, archived: r.archived });
      setConflicts(null);
      setConfirmed(false);
      setClassName("");
      setPassword(randomInitialPassword());
      await onIssued();
    } catch (err) {
      if (err instanceof StudentConflictError) {
        setConflicts(err.conflicts);
        setConfirmed(false);
      } else setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : "Chưa cấp được tài khoản." });
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    const slips = result.codes.map((code) => ({ code, className: result.className }));
    return (
      <section className="card grid gap-4 border-2 border-safe/40 p-5" aria-live="polite">
        <h3 className="text-lg">
          Đã cấp {result.codes.length} tài khoản – lớp {result.className}, năm học {result.schoolYear}
        </h3>
        {result.archived > 0 && <p className="text-sm text-muted">Đã khoá {result.archived} tài khoản cũ trùng mã.</p>}
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-primary-soft p-4">
          <span>Mật khẩu ban đầu (chung cả lớp):</span>
          <strong className="font-mono text-2xl tracking-wider">{result.password}</strong>
        </div>
        <Notice tone="info">
          Mật khẩu này <strong>không được lưu</strong> trên máy chủ – hãy in phiếu hoặc tải Excel ngay. Học sinh phải đổi mật khẩu ở lần đăng nhập đầu tiên.
        </Notice>
        {result.failed.length > 0 && (
          <Notice tone="warn" title={`${result.failed.length} mã chưa tạo được`}>
            {result.failed.map((f) => f.code).join(", ")} – bấm cấp lại cho các số này sau.
          </Notice>
        )}
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => printStudentSlips({ schoolLabel: info.label, schoolYear: result.schoolYear, slips, password: result.password })} disabled={!slips.length}>
            <Printer className="size-5" aria-hidden /> In phiếu phát cho học sinh
          </Button>
          <Button
            variant="secondary"
            disabled={!slips.length}
            onClick={() =>
              downloadXlsx(
                `tai-khoan_${result.className}_${today()}.xlsx`,
                `Lớp ${result.className}`,
                ["Mã học sinh", "Lớp", "Năm học", "Mật khẩu ban đầu", "Họ tên (thầy cô tự ghi)"],
                result.codes.map((c) => [c, result.className, result.schoolYear, result.password, ""]),
                [18, 8, 12, 18, 30],
              )
            }
          >
            <Download className="size-5" aria-hidden /> Tải Excel
          </Button>
          <Button variant="ghost" onClick={() => setResult(null)}>
            Xong
          </Button>
        </div>
      </section>
    );
  }

  return (
    <form onSubmit={(e) => void submit(e)} className="card grid gap-4 p-5" aria-labelledby="issue-title">
      <h3 id="issue-title" className="flex items-center gap-2 text-lg">
        <UserPlus className="size-5" aria-hidden /> Cấp tài khoản cho lớp
      </h3>
      <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto_auto]">
        <label>
          <span className="mb-1 block font-bold">Lớp</span>
          <input className={input} value={className} onChange={(e) => setClassName(e.target.value)} maxLength={10} placeholder="VD: 7A2" />
        </label>
        <label>
          <span className="mb-1 block font-bold">Năm học</span>
          <select className={input} value={schoolYear} onChange={(e) => setSchoolYear(e.target.value)}>
            <option value={year}>{year} (hiện tại)</option>
            <option value={shiftSchoolYear(year, 1)}>{shiftSchoolYear(year, 1)} (năm sau)</option>
          </select>
        </label>
        <label className="md:w-28">
          <span className="mb-1 block font-bold">Từ số</span>
          <input className={input} type="number" min={1} max={99} value={from} onChange={(e) => setFrom(Number(e.target.value))} />
        </label>
        <label className="md:w-28">
          <span className="mb-1 block font-bold">Đến số</span>
          <input className={input} type="number" min={1} max={99} value={to} onChange={(e) => setTo(Number(e.target.value))} />
        </label>
      </div>
      {taken.length > 0 && <p className="-mt-2 text-sm text-muted">Lớp này đã có {taken.length} tài khoản (đến số {String(Math.max(...taken)).padStart(2, "0")}).</p>}
      <div>
        <span className="mb-1 block font-bold">Mật khẩu ban đầu (chung cho cả lớp)</span>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input className={`${input} font-mono text-lg tracking-wider`} value={password} onChange={(e) => setPassword(e.target.value)} maxLength={72} spellCheck={false} autoComplete="off" />
          <Button type="button" variant="secondary" onClick={() => setPassword(randomInitialPassword())} className="shrink-0">
            <RefreshCw className="size-4" aria-hidden /> Tạo mật khẩu khác
          </Button>
        </div>
        <p className="mt-1 text-sm text-muted">Ít nhất 8 ký tự. Học sinh bắt buộc đổi mật khẩu riêng ở lần đăng nhập đầu tiên.</p>
      </div>
      {preview ? (
        <p className="rounded-2xl bg-cream px-4 py-3">
          Sẽ cấp <strong>{count}</strong> tài khoản: <span className="font-mono font-bold">{preview}</span>
        </p>
      ) : (
        hint && <p className="rounded-2xl bg-cream px-4 py-3 text-muted">{hint}</p>
      )}

      {conflicts && (
        <div className="grid gap-3 rounded-2xl border-2 border-primary-dark/50 bg-primary-soft p-4" role="alert">
          <p className="font-bold">{conflicts.length} mã đang có tài khoản dùng:</p>
          <ul className="grid max-h-48 gap-1 overflow-auto text-sm">
            {conflicts.map((c) => (
              <li key={c.login_code}>
                <span className="font-mono font-bold">{c.login_code}</span> – {c.display_name}
                {c.school_year && ` · năm học ${c.school_year}`} · {c.activated ? "đã đăng nhập" : "chưa đăng nhập"}
              </li>
            ))}
          </ul>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1 size-5 shrink-0 accent-[#1f2a44]" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
            <span>
              Tôi xác nhận <strong>khoá các tài khoản cũ</strong> này (học sinh đã lên lớp, chuyển trường hoặc hết năm học) và cấp mã mới. Điểm cũ vẫn được giữ trong lịch sử nhưng tài khoản cũ không đăng nhập được nữa.
            </span>
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="button" loading={busy} disabled={!confirmed} onClick={(e) => void submit(e as unknown as FormEvent, true)}>
              <Lock className="size-4" aria-hidden /> Khoá tài khoản cũ và cấp mới
            </Button>
            <Button type="button" variant="ghost" onClick={() => setConflicts(null)}>
              Huỷ
            </Button>
          </div>
        </div>
      )}

      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      {!conflicts && (
        <div>
          <Button type="submit" loading={busy}>
            <UserPlus className="size-5" aria-hidden /> Cấp {count > 0 ? count : ""} tài khoản
          </Button>
        </div>
      )}
    </form>
  );
}

// ---------------------------------------------------------------------------------------------- khoá năm học cũ
function ArchiveOldYear({ schoolId, students, onDone }: { schoolId: string; students: StudentAccount[]; onDone: (n: number) => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const years = [...new Set(students.map((s) => s.school_year))].sort().join(", ");

  async function run() {
    setBusy(true);
    setError(null);
    try {
      let n = 0;
      for (const part of chunks(students.map((s) => s.user_id), 200)) n += (await archiveStudents(schoolId, part)).archived;
      await onDone(n);
      setOpen(false);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Chưa khoá được.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Notice tone="warn" title={`Còn ${students.length} tài khoản của năm học cũ (${years})`}>
      <p>Đầu năm học mới: khoá các tài khoản này rồi cấp mã mới theo lớp mới. Học sinh chuyển đến / chuyển đi cũng làm như vậy.</p>
      {!open ? (
        <Button variant="secondary" className="mt-3" onClick={() => setOpen(true)}>
          <Lock className="size-4" aria-hidden /> Khoá tài khoản năm học cũ…
        </Button>
      ) : (
        <div className="mt-3 grid gap-3">
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1 size-5 shrink-0 accent-[#1f2a44]" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
            <span>Tôi xác nhận khoá {students.length} tài khoản của năm học {years}. Các em sẽ không đăng nhập bằng mã cũ được nữa.</span>
          </label>
          {error && <p className="font-bold text-danger-ink">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <Button loading={busy} disabled={!confirmed} onClick={() => void run()}>
              Khoá {students.length} tài khoản
            </Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Huỷ
            </Button>
          </div>
        </div>
      )}
    </Notice>
  );
}

// ---------------------------------------------------------------------------------------------- một lớp
function ClassGroup({ group, schoolId, schoolLabel, current, onChanged }: { group: Group; schoolId: string; schoolLabel: string; current: boolean; onChanged: (text: string) => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [action, setAction] = useState<null | "reset" | "archive" | "print" | "names">(null);
  const [names, setNames] = useState<Record<string, string>>(() => Object.fromEntries(group.students.map((s) => [s.user_id, s.full_name ?? ""])));
  const [pasted, setPasted] = useState("");
  const [password, setPassword] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activated = group.students.filter((s) => s.activated).length;
  const chosen = group.students.filter((s) => selected.has(s.user_id));
  const allSelected = selected.size === group.students.length && group.students.length > 0;

  function startAction(a: "reset" | "archive" | "print" | "names") {
    setAction(a);
    setConfirmed(false);
    setError(null);
    setPassword(a === "reset" ? randomInitialPassword() : "");
  }

  /** Dán danh sách: "01 Họ tên" / "mã HS<tab>Họ tên" → khớp theo mã học sinh hoặc số thứ tự trong lớp. */
  async function saveNames() {
    setError(null);
    const rows: { user_id: string; full_name: string }[] = [];
    const missing: string[] = [];
    for (const line of pasted.split(/\r?\n/)) {
      const m = line.trim().match(/^(\S+)[\s;,]+(.+)$/);
      if (!m) continue;
      const key = m[1].toUpperCase();
      const st = group.students.find((x) => x.login_code === key || x.login_code.endsWith(`-${key.padStart(2, "0")}`));
      if (st) rows.push({ user_id: st.user_id, full_name: m[2].trim() });
      else missing.push(m[1]);
    }
    if (rows.length === 0) return setError("Không khớp được dòng nào với mã học sinh của lớp.");
    setBusy(true);
    try {
      await setStudentNames(schoolId, rows);
      setNames((prev) => ({ ...prev, ...Object.fromEntries(rows.map((r) => [r.user_id, r.full_name])) }));
      setPasted("");
      setAction(null);
      await onChanged(`Đã lưu họ tên ${rows.length} học sinh lớp ${group.className}.` + (missing.length ? ` Không khớp: ${missing.join(", ")}.` : ""));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Chưa lưu được họ tên.");
    } finally {
      setBusy(false);
    }
  }

  async function run() {
    setError(null);
    if (action === "reset") {
      const p = studentPasswordSchema.safeParse(password);
      if (!p.success) return setError(firstError(p.error));
    }
    if (!confirmed) return setError("Tích ô xác nhận trước.");
    setBusy(true);
    try {
      const ids = chosen.map((s) => s.user_id);
      if (action === "reset") {
        let n = 0;
        for (const part of chunks(ids, 100)) n += (await resetStudentPasswords(schoolId, part, password)).updated;
        await onChanged(`Đã cấp lại mật khẩu cho ${n} học sinh lớp ${group.className}. Mật khẩu mới: ${password} – các em phải đổi ở lần đăng nhập tới (bấm “In phiếu” nếu cần phát lại).`);
      } else {
        let n = 0;
        for (const part of chunks(ids, 200)) n += (await archiveStudents(schoolId, part)).archived;
        await onChanged(`Đã khoá ${n} tài khoản lớp ${group.className}.`);
      }
      setSelected(new Set());
      setAction(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Chưa thực hiện được.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-white">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex min-h-14 w-full flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-left">
        {open ? <ChevronDown className="size-5" aria-hidden /> : <ChevronRight className="size-5" aria-hidden />}
        <span className="text-lg font-bold">Lớp {group.className || "(chưa ghi)"}</span>
        <Badge tone={current ? "safe" : "warn"}>{group.schoolYear || "?"}</Badge>
        <span className="text-sm text-muted">
          {group.students.length} tài khoản · {activated} đã đăng nhập
        </span>
      </button>
      {open && (
        <div className="grid gap-3 border-t border-line p-4">
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" disabled={!chosen.length} onClick={() => startAction("reset")}>
              <KeyRound className="size-4" aria-hidden /> Cấp lại mật khẩu ({chosen.length})
            </Button>
            <Button variant="secondary" disabled={!chosen.length} onClick={() => startAction("archive")}>
              <Lock className="size-4" aria-hidden /> Khoá ({chosen.length})
            </Button>
            <Button variant="ghost" onClick={() => startAction("print")}>
              <Printer className="size-4" aria-hidden /> In phiếu
            </Button>
            <Button variant="ghost" onClick={() => startAction("names")}>
              <ClipboardPaste className="size-4" aria-hidden /> Dán họ tên
            </Button>
            <Button
              variant="ghost"
              onClick={() =>
                downloadXlsx(
                  `lop-${group.className}_${group.schoolYear}_${today()}.xlsx`,
                  `Lớp ${group.className}`,
                  ["Mã học sinh", "Biệt danh", "Lớp", "Năm học", "Trạng thái", "Đăng nhập gần nhất", "Họ tên"],
                  group.students.map((s) => [
                    s.login_code,
                    s.display_name,
                    s.class_name,
                    s.school_year,
                    s.activated ? "Đã đăng nhập" : "Chưa đăng nhập",
                    s.last_sign_in_at ? formatDateTime(s.last_sign_in_at) : "",
                    names[s.user_id] ?? "",
                  ]),
                  [18, 18, 8, 12, 16, 18, 30],
                )
              }
            >
              <Download className="size-4" aria-hidden /> Tải Excel
            </Button>
          </div>

          {action && (
            <div className="grid gap-3 rounded-2xl bg-cream p-4">
              {action === "names" ? (
                <>
                  <p className="font-bold">Dán danh sách họ tên của lớp (mỗi dòng: số thứ tự hoặc mã học sinh, rồi họ tên)</p>
                  <p className="text-sm text-muted">
                    Ví dụ: <code>01 Nguyễn Văn An</code> hoặc <code>{group.students[0]?.login_code ?? "CT-LM-12A1-01"} Nguyễn Văn An</code> – chép thẳng 2 cột từ Excel được.
                    Họ tên chỉ thầy cô của trường và quản trị thấy (phòng chờ thi đấu, danh sách lớp); không hiện cho học sinh khác, không lên màn hình chung.
                  </p>
                  <textarea className="min-h-40 w-full rounded-2xl border-2 border-line bg-white p-3 font-mono text-sm" value={pasted} onChange={(e) => setPasted(e.target.value)} aria-label="Danh sách họ tên" />
                  {error && <p className="font-bold text-danger-ink">{error}</p>}
                  <div className="flex flex-wrap gap-2">
                    <Button loading={busy} disabled={!pasted.trim()} onClick={() => void saveNames()}>
                      Lưu họ tên
                    </Button>
                    <Button variant="ghost" onClick={() => setAction(null)}>
                      Huỷ
                    </Button>
                  </div>
                </>
              ) : action === "print" ? (
                <>
                  <p className="font-bold">In phiếu cho {chosen.length || group.students.length} học sinh {chosen.length ? "đã chọn" : "của lớp"}</p>
                  <label>
                    <span className="mb-1 block text-sm font-bold">Mật khẩu ghi trên phiếu (để trống nếu muốn tự viết tay)</span>
                    <input className={input} value={password} onChange={(e) => setPassword(e.target.value)} maxLength={72} spellCheck={false} />
                  </label>
                  <p className="text-sm text-muted">Máy chủ không lưu mật khẩu ban đầu. Em nào đã đổi mật khẩu thì phiếu chỉ còn tác dụng ghi mã.</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      onClick={() => {
                        const list = chosen.length ? chosen : group.students;
                        printStudentSlips({ schoolLabel, schoolYear: group.schoolYear, slips: list.map((s) => ({ code: s.login_code, className: s.class_name })), password: password.trim() || undefined });
                        setAction(null);
                      }}
                    >
                      <Printer className="size-4" aria-hidden /> Mở trang in
                    </Button>
                    <Button variant="ghost" onClick={() => setAction(null)}>
                      Huỷ
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <p className="font-bold">
                    {action === "reset" ? "Cấp lại mật khẩu" : "Khoá tài khoản"} cho {chosen.length} học sinh:{" "}
                    <span className="font-mono font-normal">{chosen.map((s) => s.login_code.slice(-2)).join(", ")}</span>
                  </p>
                  {action === "reset" && (
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input className={`${input} font-mono tracking-wider`} value={password} onChange={(e) => setPassword(e.target.value)} maxLength={72} spellCheck={false} aria-label="Mật khẩu mới" />
                      <Button type="button" variant="secondary" className="shrink-0" onClick={() => setPassword(randomInitialPassword())}>
                        <RefreshCw className="size-4" aria-hidden /> Tạo khác
                      </Button>
                    </div>
                  )}
                  <label className="flex items-start gap-3">
                    <input type="checkbox" className="mt-1 size-5 shrink-0 accent-[#1f2a44]" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
                    <span>
                      {action === "reset"
                        ? "Tôi xác nhận đặt mật khẩu mới cho các em đã chọn. Các em phải đổi mật khẩu ở lần đăng nhập tới."
                        : "Tôi xác nhận khoá các tài khoản đã chọn (chuyển trường, nghỉ học…). Các em không đăng nhập bằng mã này được nữa."}
                    </span>
                  </label>
                  {error && <p className="font-bold text-danger-ink">{error}</p>}
                  <div className="flex flex-wrap gap-2">
                    <Button loading={busy} disabled={!confirmed} onClick={() => void run()}>
                      {action === "reset" ? "Cấp lại mật khẩu" : "Khoá tài khoản"}
                    </Button>
                    <Button variant="ghost" onClick={() => setAction(null)}>
                      Huỷ
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}

          <div className="max-h-[28rem] overflow-auto">
            <table className="w-full min-w-[560px] text-left">
              <thead className="sticky top-0 bg-white text-sm text-muted">
                <tr>
                  <th className="w-10 py-2 pr-2">
                    <input
                      type="checkbox"
                      className="size-5 accent-[#1f2a44]"
                      checked={allSelected}
                      aria-label="Chọn cả lớp"
                      onChange={(e) => setSelected(e.target.checked ? new Set(group.students.map((s) => s.user_id)) : new Set())}
                    />
                  </th>
                  <th className="py-2 pr-3">Mã học sinh</th>
                  <th className="py-2 pr-3">Họ tên</th>
                  <th className="py-2 pr-3">Biệt danh</th>
                  <th className="py-2 pr-3">Trạng thái</th>
                  <th className="py-2">Đăng nhập gần nhất</th>
                </tr>
              </thead>
              <tbody>
                {group.students.map((s) => (
                  <tr key={s.user_id} className="border-t border-line">
                    <td className="py-2 pr-2">
                      <input
                        type="checkbox"
                        className="size-5 accent-[#1f2a44]"
                        checked={selected.has(s.user_id)}
                        aria-label={`Chọn ${s.login_code}`}
                        onChange={(e) =>
                          setSelected((prev) => {
                            const next = new Set(prev);
                            if (e.target.checked) next.add(s.user_id);
                            else next.delete(s.user_id);
                            return next;
                          })
                        }
                      />
                    </td>
                    <td className="py-2 pr-3 font-mono font-bold">{s.login_code}</td>
                    <td className="py-2 pr-3">
                      <NameCell schoolId={schoolId} userId={s.user_id} value={names[s.user_id] ?? ""} onSaved={(v) => setNames((x) => ({ ...x, [s.user_id]: v }))} />
                    </td>
                    <td className="py-2 pr-3">{s.activated ? s.display_name : <span className="text-muted">—</span>}</td>
                    <td className="py-2 pr-3">{s.activated ? <Badge tone="safe">Đã đăng nhập</Badge> : <Badge tone="warn">Chưa đăng nhập</Badge>}</td>
                    <td className="py-2 text-sm text-muted">{s.last_sign_in_at ? formatDateTime(s.last_sign_in_at) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/** Ô họ tên: lưu khi rời ô (chỉ khi đổi). Họ tên chỉ giáo viên của trường / quản trị thấy. */
function NameCell({ schoolId, userId, value, onSaved }: { schoolId: string; userId: string; value: string; onSaved: (v: string) => void }) {
  const [v, setV] = useState(value);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  useEffect(() => setV(value), [value]);
  async function save() {
    const next = v.trim();
    if (next === value) return;
    setState("saving");
    try {
      await setStudentNames(schoolId, [{ user_id: userId, full_name: next }]);
      onSaved(next);
      setState("saved");
    } catch {
      setState("error");
    }
  }
  return (
    <span className="flex items-center gap-1">
      <input
        className="min-h-10 w-44 rounded-xl border-2 border-line bg-white px-2 text-sm"
        value={v}
        maxLength={80}
        placeholder="Họ tên"
        aria-label="Họ tên học sinh"
        onChange={(e) => {
          setV(e.target.value);
          setState("idle");
        }}
        onBlur={() => void save()}
      />
      <span className="w-4 text-xs" aria-live="polite">
        {state === "saving" ? "…" : state === "saved" ? "✓" : state === "error" ? "!" : ""}
      </span>
    </span>
  );
}
