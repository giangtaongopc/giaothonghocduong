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
import { useTx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";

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
  const tx = useTx("giaoVien");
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
      setError(e instanceof ApiError ? e.message : tx("Không tải được danh sách tài khoản."));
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
              <Rich
                text={tx("Mã học sinh của trường bắt đầu bằng <m>{prefix}</m> · Năm học hiện tại <b>{year}</b>", { prefix, year })}
                tags={{ m: (c) => <strong className="font-mono text-xl">{c}</strong> }}
              />
            </>
          ) : (
            <>{tx("Trường chưa có mã trường.")}</>
          )}
        </p>
        <p className="text-sm text-muted">{tx("Ví dụ: {prefix}-7A2-05 = lớp 7A2, số thứ tự 05.", { prefix: prefix ?? "HN-ND" })}</p>
      </div>

      {!prefix && (
        <Notice tone="warn" title={tx("Chưa cấp được tài khoản")}>
          <Rich text={tx("Nhờ quản trị viên đặt <b>mã trường</b> (2–4 chữ, ví dụ ND) cho “{name}” ở trang quản trị → Trường học.", { name: info.name })} />
        </Notice>
      )}

      {msg && <Notice tone={msg.tone}>{tx(msg.text)}</Notice>}

      {oldYear.length > 0 && (
        <ArchiveOldYear
          schoolId={schoolId}
          students={oldYear}
          onDone={async (n) => {
            setMsg({ tone: "safe", text: tx("Đã khoá {n} tài khoản năm học cũ.", { n }) });
            await reload();
          }}
        />
      )}

      {prefix && <IssueForm schoolId={schoolId} info={info} students={students} year={year} onIssued={reload} />}

      <section aria-labelledby="class-list" className="grid gap-3">
        <h3 id="class-list" className="text-lg">
          {tx("Danh sách theo lớp ({n} tài khoản đang dùng)", { n: students.length })}
        </h3>
        {groups.length === 0 ? (
          <p className="text-muted">{tx("Chưa cấp tài khoản nào.")}</p>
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
              {tx("Xem tài khoản đã khoá")}
            </Button>
          </div>
        ) : (
          <details open className="rounded-2xl border border-line bg-white p-4">
            <summary className="cursor-pointer font-bold">{tx("Tài khoản đã khoá ({n})", { n: archived.length })}</summary>
            {archived.length === 0 ? (
              <p className="mt-2 text-muted">{tx("Chưa có.")}</p>
            ) : (
              <div className="mt-3 max-h-80 overflow-auto">
                <table className="w-full min-w-[480px] text-left text-sm">
                  <thead className="text-muted">
                    <tr>
                      <th className="py-1 pr-3">{tx("Mã")}</th>
                      <th className="py-1 pr-3">{tx("Biệt danh")}</th>
                      <th className="py-1 pr-3">{tx("Năm học")}</th>
                      <th className="py-1">{tx("Khoá lúc")}</th>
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
function IssueForm({
  schoolId,
  info,
  students,
  year,
  onIssued,
}: {
  schoolId: string;
  info: SchoolCodeInfo;
  students: StudentAccount[];
  year: string;
  onIssued: () => Promise<void>;
}) {
  const tx = useTx("giaoVien");
  const [className, setClassName] = useState("");
  const [schoolYear, setSchoolYear] = useState(year);
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(40);
  const [password, setPassword] = useState(() => randomInitialPassword());
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const [conflicts, setConflicts] = useState<StudentConflict[] | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [result, setResult] = useState<null | {
    codes: string[];
    failed: { code: string; error: string }[];
    className: string;
    schoolYear: string;
    password: string;
    archived: number;
  }>(null);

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
  const preview =
    cls && info.code && info.province_code && count > 0
      ? `${buildStudentCode(info.province_code, info.code, cls, from)}${count > 1 ? ` → ${buildStudentCode(info.province_code, info.code, cls, to)}` : ""}`
      : null;
  // Chưa xem trước được mã → nói rõ lý do (thay vì chỉ làm mờ nút)
  const hint = !className.trim()
    ? tx("Nhập tên lớp (ví dụ 7A2, 10A10, 12TN11) để xem trước mã sẽ cấp.")
    : !cls
      ? tx("“{name}” chưa dùng làm mã lớp được: tên lớp phải bắt đầu bằng số và dài tối đa 8 chữ/số (không tính dấu cách, dấu chấm, gạch).", {
          name: className.trim(),
        })
      : count <= 0
        ? tx("“Đến số” phải lớn hơn hoặc bằng “Từ số”.")
        : null;

  async function submit(e: FormEvent, replace = false) {
    e.preventDefault();
    setMsg(null);
    const c = classNameSchema.safeParse(className);
    if (!c.success || !c.data) return setMsg({ tone: "warn", text: c.success ? tx("Nhập tên lớp, ví dụ 7A2.") : firstError(c.error) });
    if (!cls) return setMsg({ tone: "warn", text: tx("Tên lớp phải bắt đầu bằng số, tối đa 8 chữ/số, ví dụ 7A2, 10A3, 12TN11.") });
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to > 99 || to < from)
      return setMsg({ tone: "warn", text: tx("Số thứ tự từ 01 đến 99, “đến số” không nhỏ hơn “từ số”.") });
    if (count > 60) return setMsg({ tone: "warn", text: tx("Mỗi lần cấp tối đa 60 tài khoản.") });
    const p = studentPasswordSchema.safeParse(password);
    if (!p.success) return setMsg({ tone: "warn", text: firstError(p.error) });
    if (replace && !confirmed) return setMsg({ tone: "warn", text: tx("Tích ô xác nhận trước khi khoá tài khoản cũ.") });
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
      } else setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : tx("Chưa cấp được tài khoản.") });
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    const slips = result.codes.map((code) => ({ code, className: result.className }));
    return (
      <section className="card grid gap-4 border-2 border-safe/40 p-5" aria-live="polite">
        <h3 className="text-lg">
          {tx("Đã cấp {n} tài khoản – lớp {cls}, năm học {year}", { n: result.codes.length, cls: result.className, year: result.schoolYear })}
        </h3>
        {result.archived > 0 && <p className="text-sm text-muted">{tx("Đã khoá {n} tài khoản cũ trùng mã.", { n: result.archived })}</p>}
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-primary-soft p-4">
          <span>{tx("Mật khẩu ban đầu (chung cả lớp):")}</span>
          <strong className="font-mono text-2xl tracking-wider">{result.password}</strong>
        </div>
        <Notice tone="info">
          <Rich
            text={tx(
              "Mật khẩu này <b>không được lưu</b> trên máy chủ – hãy in phiếu hoặc tải Excel ngay. Học sinh phải đổi mật khẩu ở lần đăng nhập đầu tiên.",
            )}
          />
        </Notice>
        {result.failed.length > 0 && (
          <Notice tone="warn" title={tx("{n} mã chưa tạo được", { n: result.failed.length })}>
            {tx("{codes} – bấm cấp lại cho các số này sau.", { codes: result.failed.map((f) => f.code).join(", ") })}
          </Notice>
        )}
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => printStudentSlips({ schoolLabel: info.label, schoolYear: result.schoolYear, slips, password: result.password })}
            disabled={!slips.length}
          >
            <Printer className="size-5" aria-hidden /> {tx("In phiếu phát cho học sinh")}
          </Button>
          <Button
            variant="secondary"
            disabled={!slips.length}
            onClick={() =>
              downloadXlsx(
                `tai-khoan_${result.className}_${today()}.xlsx`,
                tx("Lớp {cls}", { cls: result.className }),
                [tx("Mã học sinh"), tx("Lớp"), tx("Năm học"), tx("Mật khẩu ban đầu"), tx("Họ tên (thầy cô tự ghi)")],
                result.codes.map((c) => [c, result.className, result.schoolYear, result.password, ""]),
                [18, 8, 12, 18, 30],
              )
            }
          >
            <Download className="size-5" aria-hidden /> {tx("Tải Excel")}
          </Button>
          <Button variant="ghost" onClick={() => setResult(null)}>
            {tx("Xong")}
          </Button>
        </div>
      </section>
    );
  }

  return (
    <form onSubmit={(e) => void submit(e)} className="card grid gap-4 p-5" aria-labelledby="issue-title">
      <h3 id="issue-title" className="flex items-center gap-2 text-lg">
        <UserPlus className="size-5" aria-hidden /> {tx("Cấp tài khoản cho lớp")}
      </h3>
      <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto_auto]">
        <label>
          <span className="mb-1 block font-bold">{tx("Lớp")}</span>
          <input className={input} value={className} onChange={(e) => setClassName(e.target.value)} maxLength={10} placeholder={tx("VD: 7A2")} />
        </label>
        <label>
          <span className="mb-1 block font-bold">{tx("Năm học")}</span>
          <select className={input} value={schoolYear} onChange={(e) => setSchoolYear(e.target.value)}>
            <option value={year}>{tx("{year} (hiện tại)", { year })}</option>
            <option value={shiftSchoolYear(year, 1)}>{tx("{year} (năm sau)", { year: shiftSchoolYear(year, 1) })}</option>
          </select>
        </label>
        <label className="md:w-28">
          <span className="mb-1 block font-bold">{tx("Từ số")}</span>
          <input className={input} type="number" min={1} max={99} value={from} onChange={(e) => setFrom(Number(e.target.value))} />
        </label>
        <label className="md:w-28">
          <span className="mb-1 block font-bold">{tx("Đến số")}</span>
          <input className={input} type="number" min={1} max={99} value={to} onChange={(e) => setTo(Number(e.target.value))} />
        </label>
      </div>
      {taken.length > 0 && (
        <p className="-mt-2 text-sm text-muted">
          {tx("Lớp này đã có {n} tài khoản (đến số {m}).", { n: taken.length, m: String(Math.max(...taken)).padStart(2, "0") })}
        </p>
      )}
      <div>
        <span className="mb-1 block font-bold">{tx("Mật khẩu ban đầu (chung cho cả lớp)")}</span>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            className={`${input} font-mono text-lg tracking-wider`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            maxLength={72}
            spellCheck={false}
            autoComplete="off"
          />
          <Button type="button" variant="secondary" onClick={() => setPassword(randomInitialPassword())} className="shrink-0">
            <RefreshCw className="size-4" aria-hidden /> {tx("Tạo mật khẩu khác")}
          </Button>
        </div>
        <p className="mt-1 text-sm text-muted">{tx("Ít nhất 8 ký tự. Học sinh bắt buộc đổi mật khẩu riêng ở lần đăng nhập đầu tiên.")}</p>
      </div>
      {preview ? (
        <p className="rounded-2xl bg-cream px-4 py-3">
          <Rich text={tx("Sẽ cấp <b>{n}</b> tài khoản:", { n: count })} /> <span className="font-mono font-bold">{preview}</span>
        </p>
      ) : (
        hint && <p className="rounded-2xl bg-cream px-4 py-3 text-muted">{hint}</p>
      )}

      {conflicts && (
        <div className="grid gap-3 rounded-2xl border-2 border-primary-dark/50 bg-primary-soft p-4" role="alert">
          <p className="font-bold">{tx("{n} mã đang có tài khoản dùng:", { n: conflicts.length })}</p>
          <ul className="grid max-h-48 gap-1 overflow-auto text-sm">
            {conflicts.map((c) => (
              <li key={c.login_code}>
                <span className="font-mono font-bold">{c.login_code}</span> – {c.display_name}
                {c.school_year && tx(" · năm học {year}", { year: c.school_year })} · {c.activated ? tx("đã đăng nhập") : tx("chưa đăng nhập")}
              </li>
            ))}
          </ul>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1 size-5 shrink-0 accent-[#1f2a44]" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
            <span>
              <Rich
                text={tx(
                  "Tôi xác nhận <b>khoá các tài khoản cũ</b> này (học sinh đã lên lớp, chuyển trường hoặc hết năm học) và cấp mã mới. Điểm cũ vẫn được giữ trong lịch sử nhưng tài khoản cũ không đăng nhập được nữa.",
                )}
              />
            </span>
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="button" loading={busy} disabled={!confirmed} onClick={(e) => void submit(e as unknown as FormEvent, true)}>
              <Lock className="size-4" aria-hidden /> {tx("Khoá tài khoản cũ và cấp mới")}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setConflicts(null)}>
              {tx("Huỷ")}
            </Button>
          </div>
        </div>
      )}

      {msg && <Notice tone={msg.tone}>{tx(msg.text)}</Notice>}
      {!conflicts && (
        <div>
          <Button type="submit" loading={busy}>
            <UserPlus className="size-5" aria-hidden /> {count > 0 ? tx("Cấp {n} tài khoản", { n: count }) : tx("Cấp tài khoản")}
          </Button>
        </div>
      )}
    </form>
  );
}

// ---------------------------------------------------------------------------------------------- khoá năm học cũ
function ArchiveOldYear({ schoolId, students, onDone }: { schoolId: string; students: StudentAccount[]; onDone: (n: number) => Promise<void> }) {
  const tx = useTx("giaoVien");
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
      for (const part of chunks(
        students.map((s) => s.user_id),
        200,
      ))
        n += (await archiveStudents(schoolId, part)).archived;
      await onDone(n);
      setOpen(false);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : tx("Chưa khoá được."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Notice tone="warn" title={tx("Còn {n} tài khoản của năm học cũ ({years})", { n: students.length, years })}>
      <p>{tx("Đầu năm học mới: khoá các tài khoản này rồi cấp mã mới theo lớp mới. Học sinh chuyển đến / chuyển đi cũng làm như vậy.")}</p>
      {!open ? (
        <Button variant="secondary" className="mt-3" onClick={() => setOpen(true)}>
          <Lock className="size-4" aria-hidden /> {tx("Khoá tài khoản năm học cũ…")}
        </Button>
      ) : (
        <div className="mt-3 grid gap-3">
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1 size-5 shrink-0 accent-[#1f2a44]" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
            <span>
              {tx("Tôi xác nhận khoá {n} tài khoản của năm học {years}. Các em sẽ không đăng nhập bằng mã cũ được nữa.", { n: students.length, years })}
            </span>
          </label>
          {error && <p className="font-bold text-danger-ink">{tx(error)}</p>}
          <div className="flex flex-wrap gap-2">
            <Button loading={busy} disabled={!confirmed} onClick={() => void run()}>
              {tx("Khoá {n} tài khoản", { n: students.length })}
            </Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              {tx("Huỷ")}
            </Button>
          </div>
        </div>
      )}
    </Notice>
  );
}

// ---------------------------------------------------------------------------------------------- một lớp
function ClassGroup({
  group,
  schoolId,
  schoolLabel,
  current,
  onChanged,
}: {
  group: Group;
  schoolId: string;
  schoolLabel: string;
  current: boolean;
  onChanged: (text: string) => Promise<void>;
}) {
  const tx = useTx("giaoVien");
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
    if (rows.length === 0) return setError(tx("Không khớp được dòng nào với mã học sinh của lớp."));
    setBusy(true);
    try {
      await setStudentNames(schoolId, rows);
      setNames((prev) => ({ ...prev, ...Object.fromEntries(rows.map((r) => [r.user_id, r.full_name])) }));
      setPasted("");
      setAction(null);
      await onChanged(
        tx("Đã lưu họ tên {n} học sinh lớp {cls}.", { n: rows.length, cls: group.className }) +
          (missing.length ? tx(" Không khớp: {list}.", { list: missing.join(", ") }) : ""),
      );
    } catch (e) {
      setError(e instanceof ApiError ? e.message : tx("Chưa lưu được họ tên."));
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
    if (!confirmed) return setError(tx("Tích ô xác nhận trước."));
    setBusy(true);
    try {
      const ids = chosen.map((s) => s.user_id);
      if (action === "reset") {
        let n = 0;
        for (const part of chunks(ids, 100)) n += (await resetStudentPasswords(schoolId, part, password)).updated;
        await onChanged(
          tx(
            "Đã cấp lại mật khẩu cho {n} học sinh lớp {cls}. Mật khẩu mới: {password} – các em phải đổi ở lần đăng nhập tới (bấm “In phiếu” nếu cần phát lại).",
            { n, cls: group.className, password },
          ),
        );
      } else {
        let n = 0;
        for (const part of chunks(ids, 200)) n += (await archiveStudents(schoolId, part)).archived;
        await onChanged(tx("Đã khoá {n} tài khoản lớp {cls}.", { n, cls: group.className }));
      }
      setSelected(new Set());
      setAction(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : tx("Chưa thực hiện được."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-white">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-14 w-full flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-left"
      >
        {open ? <ChevronDown className="size-5" aria-hidden /> : <ChevronRight className="size-5" aria-hidden />}
        <span className="text-lg font-bold">{tx("Lớp {cls}", { cls: group.className || tx("(chưa ghi)") })}</span>
        <Badge tone={current ? "safe" : "warn"}>{group.schoolYear || "?"}</Badge>
        <span className="text-sm text-muted">{tx("{n} tài khoản · {m} đã đăng nhập", { n: group.students.length, m: activated })}</span>
      </button>
      {open && (
        <div className="grid gap-3 border-t border-line p-4">
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" disabled={!chosen.length} onClick={() => startAction("reset")}>
              <KeyRound className="size-4" aria-hidden /> {tx("Cấp lại mật khẩu ({n})", { n: chosen.length })}
            </Button>
            <Button variant="secondary" disabled={!chosen.length} onClick={() => startAction("archive")}>
              <Lock className="size-4" aria-hidden /> {tx("Khoá ({n})", { n: chosen.length })}
            </Button>
            <Button variant="ghost" onClick={() => startAction("print")}>
              <Printer className="size-4" aria-hidden /> {tx("In phiếu")}
            </Button>
            <Button variant="ghost" onClick={() => startAction("names")}>
              <ClipboardPaste className="size-4" aria-hidden /> {tx("Dán họ tên")}
            </Button>
            <Button
              variant="ghost"
              onClick={() =>
                downloadXlsx(
                  `lop-${group.className}_${group.schoolYear}_${today()}.xlsx`,
                  tx("Lớp {cls}", { cls: group.className }),
                  [tx("Mã học sinh"), tx("Biệt danh"), tx("Lớp"), tx("Năm học"), tx("Trạng thái"), tx("Đăng nhập gần nhất"), tx("Họ tên")],
                  group.students.map((s) => [
                    s.login_code,
                    s.display_name,
                    s.class_name,
                    s.school_year,
                    s.activated ? tx("Đã đăng nhập") : tx("Chưa đăng nhập"),
                    s.last_sign_in_at ? formatDateTime(s.last_sign_in_at) : "",
                    names[s.user_id] ?? "",
                  ]),
                  [18, 18, 8, 12, 16, 18, 30],
                )
              }
            >
              <Download className="size-4" aria-hidden /> {tx("Tải Excel")}
            </Button>
          </div>

          {action && (
            <div className="grid gap-3 rounded-2xl bg-cream p-4">
              {action === "names" ? (
                <>
                  <p className="font-bold">{tx("Dán danh sách họ tên của lớp (mỗi dòng: số thứ tự hoặc mã học sinh, rồi họ tên)")}</p>
                  <p className="text-sm text-muted">
                    <Rich
                      text={tx(
                        "Ví dụ: <c>01 Nguyễn Văn An</c> hoặc <c>{code} Nguyễn Văn An</c> – chép thẳng 2 cột từ Excel được. Họ tên chỉ thầy cô của trường và quản trị thấy (phòng chờ thi đấu, danh sách lớp); không hiện cho học sinh khác, không lên màn hình chung.",
                        { code: group.students[0]?.login_code ?? "CT-LM-12A1-01" },
                      )}
                      tags={{ c: (c) => <code>{c}</code> }}
                    />
                  </p>
                  <textarea
                    className="min-h-40 w-full rounded-2xl border-2 border-line bg-white p-3 font-mono text-sm"
                    value={pasted}
                    onChange={(e) => setPasted(e.target.value)}
                    aria-label={tx("Danh sách họ tên")}
                  />
                  {error && <p className="font-bold text-danger-ink">{tx(error)}</p>}
                  <div className="flex flex-wrap gap-2">
                    <Button loading={busy} disabled={!pasted.trim()} onClick={() => void saveNames()}>
                      {tx("Lưu họ tên")}
                    </Button>
                    <Button variant="ghost" onClick={() => setAction(null)}>
                      {tx("Huỷ")}
                    </Button>
                  </div>
                </>
              ) : action === "print" ? (
                <>
                  <p className="font-bold">
                    {chosen.length
                      ? tx("In phiếu cho {n} học sinh đã chọn", { n: chosen.length })
                      : tx("In phiếu cho {n} học sinh của lớp", { n: group.students.length })}
                  </p>
                  <label>
                    <span className="mb-1 block text-sm font-bold">{tx("Mật khẩu ghi trên phiếu (để trống nếu muốn tự viết tay)")}</span>
                    <input className={input} value={password} onChange={(e) => setPassword(e.target.value)} maxLength={72} spellCheck={false} />
                  </label>
                  <p className="text-sm text-muted">{tx("Máy chủ không lưu mật khẩu ban đầu. Em nào đã đổi mật khẩu thì phiếu chỉ còn tác dụng ghi mã.")}</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      onClick={() => {
                        const list = chosen.length ? chosen : group.students;
                        printStudentSlips({
                          schoolLabel,
                          schoolYear: group.schoolYear,
                          slips: list.map((s) => ({ code: s.login_code, className: s.class_name })),
                          password: password.trim() || undefined,
                        });
                        setAction(null);
                      }}
                    >
                      <Printer className="size-4" aria-hidden /> {tx("Mở trang in")}
                    </Button>
                    <Button variant="ghost" onClick={() => setAction(null)}>
                      {tx("Huỷ")}
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <p className="font-bold">
                    {action === "reset"
                      ? tx("Cấp lại mật khẩu cho {n} học sinh:", { n: chosen.length })
                      : tx("Khoá tài khoản cho {n} học sinh:", { n: chosen.length })}{" "}
                    <span className="font-mono font-normal">{chosen.map((s) => s.login_code.slice(-2)).join(", ")}</span>
                  </p>
                  {action === "reset" && (
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        className={`${input} font-mono tracking-wider`}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        maxLength={72}
                        spellCheck={false}
                        aria-label={tx("Mật khẩu mới")}
                      />
                      <Button type="button" variant="secondary" className="shrink-0" onClick={() => setPassword(randomInitialPassword())}>
                        <RefreshCw className="size-4" aria-hidden /> {tx("Tạo khác")}
                      </Button>
                    </div>
                  )}
                  <label className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      className="mt-1 size-5 shrink-0 accent-[#1f2a44]"
                      checked={confirmed}
                      onChange={(e) => setConfirmed(e.target.checked)}
                    />
                    <span>
                      {action === "reset"
                        ? tx("Tôi xác nhận đặt mật khẩu mới cho các em đã chọn. Các em phải đổi mật khẩu ở lần đăng nhập tới.")
                        : tx("Tôi xác nhận khoá các tài khoản đã chọn (chuyển trường, nghỉ học…). Các em không đăng nhập bằng mã này được nữa.")}
                    </span>
                  </label>
                  {error && <p className="font-bold text-danger-ink">{tx(error)}</p>}
                  <div className="flex flex-wrap gap-2">
                    <Button loading={busy} disabled={!confirmed} onClick={() => void run()}>
                      {action === "reset" ? tx("Cấp lại mật khẩu") : tx("Khoá tài khoản")}
                    </Button>
                    <Button variant="ghost" onClick={() => setAction(null)}>
                      {tx("Huỷ")}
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
                      aria-label={tx("Chọn cả lớp")}
                      onChange={(e) => setSelected(e.target.checked ? new Set(group.students.map((s) => s.user_id)) : new Set())}
                    />
                  </th>
                  <th className="py-2 pr-3">{tx("Mã học sinh")}</th>
                  <th className="py-2 pr-3">{tx("Họ tên")}</th>
                  <th className="py-2 pr-3">{tx("Biệt danh")}</th>
                  <th className="py-2 pr-3">{tx("Trạng thái")}</th>
                  <th className="py-2">{tx("Đăng nhập gần nhất")}</th>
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
                        aria-label={tx("Chọn {code}", { code: s.login_code })}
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
                      <NameCell
                        schoolId={schoolId}
                        userId={s.user_id}
                        value={names[s.user_id] ?? ""}
                        onSaved={(v) => setNames((x) => ({ ...x, [s.user_id]: v }))}
                      />
                    </td>
                    <td className="py-2 pr-3">{s.activated ? s.display_name : <span className="text-muted">—</span>}</td>
                    <td className="py-2 pr-3">
                      {s.activated ? <Badge tone="safe">{tx("Đã đăng nhập")}</Badge> : <Badge tone="warn">{tx("Chưa đăng nhập")}</Badge>}
                    </td>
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
  const tx = useTx("giaoVien");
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
        placeholder={tx("Họ tên")}
        aria-label={tx("Họ tên học sinh")}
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
