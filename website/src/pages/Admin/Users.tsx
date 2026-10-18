// Quản trị người dùng (GĐ-E, đặc tả mục 10): tìm theo biệt danh / email, xem trạng thái, khoá / mở, đổi biệt danh vi phạm,
// gỡ khỏi bảng xếp hạng, điểm bất thường, báo cáo, sửa năm sinh, ngưỡng cấu hình, nhật ký mọi thao tác quản trị.
// SECURITY: mọi thao tác đổi dữ liệu đều bắt buộc ghi lý do; máy chủ kiểm tra quyền "users" + 2 lớp và ghi nhật ký chỉ-thêm.
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Search } from "lucide-react";
import { Badge, Button, Notice, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api";
import {
  adminActions,
  birthYearRequests,
  decideBirthYear,
  decideReport,
  hideFromRank,
  listAnomalies,
  listReports,
  listSettings,
  lockUser,
  renameUser,
  searchUsers,
  setSetting,
  userDetail,
  type AdminAction,
  type AdminReport,
  type AdminSetting,
  type AdminUserDetail,
  type AdminUserRow,
} from "@/lib/adminUsersApi";
import { formatDateTime, formatNumber } from "@/lib/chart";
import { AdminHeader } from "./AdminLayout";
import { QuickAdminGate } from "./QuickAdminGate";

const TABS = [
  { id: "find", label: "Tìm người dùng" },
  { id: "reports", label: "Báo cáo" },
  { id: "anomalies", label: "Điểm bất thường" },
  { id: "birth", label: "Sửa năm sinh" },
  { id: "settings", label: "Ngưỡng" },
  { id: "log", label: "Nhật ký quản trị" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const REPORT_REASON: Record<string, string> = { name: "Biệt danh không phù hợp", cheat: "Nghi gian lận điểm", other: "Lý do khác" };
const ANOMALY: Record<string, string> = { cap_reached: "Chạm trần điểm ngày", burst: "Trả lời rất nhiều câu trong ngày" };
const ACTION: Record<string, string> = {
  "user.lock": "Khoá tài khoản",
  "user.unlock": "Mở khoá",
  "user.rename": "Đổi biệt danh",
  "rank.hide": "Gỡ khỏi bảng xếp hạng",
  "rank.show": "Đưa lại bảng xếp hạng",
  "report.dismissed": "Bỏ qua báo cáo",
  "report.actioned": "Đã xử lý báo cáo",
  "birth_year.approve": "Duyệt sửa năm sinh",
  "birth_year.reject": "Từ chối sửa năm sinh",
  "setting.set": "Sửa ngưỡng",
};
const ROLE: Record<string, string> = { teacher: "Giáo viên", admin: "Quản trị", super_admin: "Quản trị cao nhất" };
const MISSING: Record<string, string> = { display_name: "biệt danh", birth_year: "năm sinh", province: "khu vực", avatar: "ảnh đại diện" };

const errText = (e: unknown, fallback = "Chưa thực hiện được.") => (e instanceof ApiError ? e.message : fallback);
const inputClass = "min-h-12 w-full rounded-2xl border-2 border-line bg-white px-3";

export default function Users() {
  const [tab, setTab] = useState<Tab>("find");
  return (
    <>
      <AdminHeader
        title="Người dùng"
        intro="Tài khoản Chơi nhanh / xếp hạng. Mọi thao tác thay đổi đều phải ghi lý do và được lưu vào nhật ký quản trị (không xoá được)."
      />
      <QuickAdminGate need="users">
        <div role="tablist" aria-label="Mục quản trị người dùng" className="mb-6 flex flex-wrap gap-1 rounded-2xl bg-cream p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`min-h-10 rounded-xl px-3 text-sm font-bold ${tab === t.id ? "bg-white shadow-[var(--shadow-card)]" : "text-muted hover:text-ink"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {tab === "find" && <FindUsers />}
        {tab === "reports" && <Reports />}
        {tab === "anomalies" && <Anomalies />}
        {tab === "birth" && <BirthYears />}
        {tab === "settings" && <Settings />}
        {tab === "log" && <ActionLog />}
      </QuickAdminGate>
    </>
  );
}

// ---------------------------------------------------------------------------
// Tìm + chi tiết
// ---------------------------------------------------------------------------

function StatusBadges({ u }: { u: AdminUserRow }) {
  return (
    <span className="flex flex-wrap gap-1">
      {u.locked && <Badge tone="danger">Đã khoá</Badge>}
      {u.rank_hidden && <Badge tone="warn">Gỡ khỏi xếp hạng</Badge>}
      {u.archived && <Badge tone="info">Đã lưu trữ</Badge>}
      {u.can_save ? <Badge tone="safe">Lưu điểm được</Badge> : <Badge tone="warn">Chưa lưu điểm</Badge>}
      {u.role !== "student" && <Badge tone="info">{ROLE[u.role] ?? u.role}</Badge>}
    </span>
  );
}

function FindUsers() {
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<AdminUserRow[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  async function run(e?: FormEvent) {
    e?.preventDefault();
    setBusy(true);
    try {
      setRows((await searchUsers(q)) ?? []);
      setError(null);
    } catch (err) {
      setError(errText(err, "Không tìm được."));
    } finally {
      setBusy(false);
    }
  }

  if (openId) return <UserPanel id={openId} onBack={() => setOpenId(null)} onChanged={() => void run()} />;

  return (
    <section className="card p-4 md:p-5" aria-labelledby="find-h">
      <h2 id="find-h" className="mb-3 text-lg">
        Tìm theo biệt danh, email hoặc mã học sinh
      </h2>
      <form onSubmit={(e) => void run(e)} className="flex flex-wrap gap-2">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Từ khoá</span>
          <input className={inputClass} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ví dụ: Minh, ten@gmail.com" maxLength={80} />
        </label>
        <Button type="submit" loading={busy}>
          <Search className="size-5" aria-hidden /> Tìm
        </Button>
      </form>
      <p className="mt-2 text-sm text-muted">Để trống rồi bấm Tìm để xem 50 tài khoản mới nhất.</p>
      {error && (
        <Notice tone="warn" className="mt-4">
          {error}
        </Notice>
      )}
      {rows && (
        <div className="mt-4 overflow-auto">
          {rows.length === 0 ? (
            <p className="py-4 text-muted">Không có ai khớp.</p>
          ) : (
            <table className="w-full min-w-[640px] text-left">
              <thead className="text-sm text-muted">
                <tr>
                  <th className="py-2 pr-3">Biệt danh</th>
                  <th className="py-2 pr-3">Email / mã HS</th>
                  <th className="py-2 pr-3">Khu vực</th>
                  <th className="py-2 pr-3">Trạng thái</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {rows.map((u) => (
                  <tr key={u.id} className="border-t border-line align-top">
                    <td className="py-2 pr-3 font-bold">{u.display_name}</td>
                    <td className="py-2 pr-3 text-sm">{u.email ?? u.login_code ?? "—"}</td>
                    <td className="py-2 pr-3 text-sm">{u.province ?? "—"}</td>
                    <td className="py-2 pr-3">
                      <StatusBadges u={u} />
                    </td>
                    <td className="py-2 text-right">
                      <Button variant="secondary" onClick={() => setOpenId(u.id)}>
                        Xem
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </section>
  );
}

function UserPanel({ id, onBack, onChanged }: { id: string; onBack: () => void; onChanged: () => void }) {
  const [d, setD] = useState<AdminUserDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setD(await userDetail(id));
      setError(null);
    } catch (e) {
      setError(errText(e, "Không tải được."));
    }
  }, [id]);
  useEffect(() => {
    void load();
  }, [load]);

  const done = async () => {
    await load();
    onChanged();
  };

  if (error) return <Notice tone="warn">{error}</Notice>;
  if (!d) return <Spinner />;
  const u = d.user;
  const totalPoints = d.days.reduce((s, x) => s + Number(x.points), 0);
  return (
    <div className="grid gap-6">
      <div>
        <Button variant="ghost" onClick={onBack}>
          ← Quay lại danh sách
        </Button>
      </div>
      <section className="card p-4 md:p-5" aria-labelledby="u-h">
        <h2 id="u-h" className="text-xl">
          {u.display_name}
        </h2>
        <div className="mt-2">
          <StatusBadges u={u} />
        </div>
        <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
          <Row k="Email / mã HS">{u.email ?? u.login_code ?? "—"}</Row>
          <Row k="Tạo lúc">{formatDateTime(u.created_at)}</Row>
          <Row k="Khu vực">{u.province ?? "—"}</Row>
          <Row k="Trường">{u.school ?? "—"}</Row>
          <Row k="Email đã xác minh">{u.email_verified === "true" ? "Có" : "Chưa"}</Row>
          <Row k="Phụ huynh">{u.needs_parent ? (u.parent_status ?? "chưa gửi") : "Không cần"}</Row>
          <Row k="Còn thiếu">{u.missing?.length ? u.missing.map((m) => MISSING[m] ?? m).join(", ") : "—"}</Row>
          <Row k="Trả lời gần nhất">{u.last_answer_at ? formatDateTime(u.last_answer_at) : "—"}</Row>
          {u.locked && <Row k="Lý do khoá">{u.locked_reason ?? "—"}</Row>}
          <Row k="Điểm xếp hạng 60 ngày">{formatNumber(totalPoints)}</Row>
        </dl>
      </section>

      <section className="card grid gap-4 p-4 md:p-5" aria-labelledby="act-h">
        <h2 id="act-h" className="text-lg">
          Thao tác (bắt buộc ghi lý do)
        </h2>
        <ReasonAction
          label={u.locked ? "Mở khoá tài khoản" : "Khoá tài khoản"}
          hint={u.locked ? undefined : "Người này bị đăng xuất, không lưu điểm và không hiện trên bảng xếp hạng."}
          danger={!u.locked}
          run={(reason) => lockUser(u.id, !u.locked, reason)}
          onDone={done}
        />
        <ReasonAction label="Đổi biệt danh vi phạm" withName={u.display_name} run={(reason, name) => renameUser(u.id, name ?? "", reason)} onDone={done} />
        <ReasonAction
          label={u.rank_hidden ? "Đưa lại lên bảng xếp hạng" : "Gỡ khỏi bảng xếp hạng"}
          hint={u.rank_hidden ? undefined : "Vẫn chơi và lưu điểm được, chỉ không hiện trên bảng."}
          run={(reason) => hideFromRank(u.id, !u.rank_hidden, reason)}
          onDone={done}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <SmallTable
          title="Điểm xếp hạng theo ngày"
          head={["Ngày", "Được tính", "Trước trần"]}
          rows={d.days.map((x) => [x.day, formatNumber(x.points), formatNumber(x.raw_points)])}
        />
        <SmallTable
          title="Câu trả lời theo ngày"
          head={["Ngày", "Câu", "Đúng"]}
          rows={d.answers_by_day.map((x) => [x.day, formatNumber(x.answers), formatNumber(x.correct)])}
        />
        <SmallTable
          title="Điểm bất thường"
          head={["Ngày", "Loại"]}
          rows={d.anomalies.map((x) => [x.day, ANOMALY[x.kind] ?? x.kind])}
        />
        <SmallTable
          title="Bị báo cáo"
          head={["Lúc", "Lý do", "Trạng thái"]}
          rows={d.reports.map((x) => [formatDateTime(x.created_at), REPORT_REASON[x.reason] ?? x.reason, x.status])}
        />
      </div>
      <SmallTable
        title="Nhật ký quản trị với tài khoản này"
        head={["Lúc", "Người làm", "Thao tác", "Lý do"]}
        rows={d.actions.map((x) => [formatDateTime(x.created_at), x.actor ?? "—", ACTION[x.action] ?? x.action, x.reason ?? ""])}
      />
    </div>
  );
}

function Row({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-3 border-b border-line py-1">
      <dt className="text-muted">{k}</dt>
      <dd className="text-right font-bold">{children}</dd>
    </div>
  );
}

function SmallTable({ title, head, rows }: { title: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <section className="card p-4 md:p-5">
      <h2 className="mb-3 text-lg">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-muted">Chưa có.</p>
      ) : (
        <div className="max-h-80 overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-white text-muted">
              <tr>
                {head.map((h) => (
                  <th key={h} className="py-1 pr-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {rows.map((r, i) => (
                <tr key={i} className="border-t border-line">
                  {r.map((c, j) => (
                    <td key={j} className="py-1 pr-3">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/** Nút thao tác mở ra ô ghi lý do (và biệt danh mới nếu cần) trước khi gửi. */
function ReasonAction({
  label,
  hint,
  danger,
  withName,
  run,
  onDone,
}: {
  label: string;
  hint?: string;
  danger?: boolean;
  withName?: string;
  run: (reason: string, name?: string) => Promise<unknown>;
  onDone: () => Promise<void> | void;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [name, setName] = useState(withName ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await run(reason.trim(), withName !== undefined ? name.trim() : undefined);
      setOpen(false);
      setReason("");
      setError(null);
      await onDone();
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  }

  if (!open)
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Button variant={danger ? "primary" : "secondary"} onClick={() => setOpen(true)}>
          {label}
        </Button>
        {hint && <span className="text-sm text-muted">{hint}</span>}
      </div>
    );
  return (
    <form onSubmit={(e) => void submit(e)} className="grid gap-3 rounded-2xl border-2 border-line p-4">
      <strong>{label}</strong>
      {withName !== undefined && (
        <label>
          <span className="mb-1 block font-bold">Biệt danh mới</span>
          <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} maxLength={24} required />
        </label>
      )}
      <label>
        <span className="mb-1 block font-bold">Lý do (lưu vào nhật ký)</span>
        <textarea className={`${inputClass} py-2`} rows={2} value={reason} onChange={(e) => setReason(e.target.value)} minLength={3} maxLength={300} required />
      </label>
      {error && <Notice tone="warn">{error}</Notice>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={busy}>
          Xác nhận
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          Huỷ
        </Button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Báo cáo / bất thường / năm sinh / ngưỡng / nhật ký
// ---------------------------------------------------------------------------

function useList<T>(fetcher: () => Promise<T[] | null>) {
  const [rows, setRows] = useState<T[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(async () => {
    try {
      setRows((await fetcher()) ?? []);
      setError(null);
    } catch (e) {
      setError(errText(e, "Không tải được."));
    }
  }, [fetcher]);
  useEffect(() => {
    void reload();
  }, [reload]);
  return { rows, error, reload };
}

function Reports() {
  const [status, setStatus] = useState<"open" | "dismissed" | "actioned">("open");
  const fetcher = useCallback(() => listReports(status), [status]);
  const { rows, error, reload } = useList<AdminReport>(fetcher);
  const [msg, setMsg] = useState<string | null>(null);

  async function decide(r: AdminReport, s: "dismissed" | "actioned") {
    const note = window.prompt(s === "actioned" ? "Ghi chú đã xử lý gì (tuỳ chọn):" : "Lý do bỏ qua (tuỳ chọn):") ?? null;
    try {
      await decideReport(r.id, s, note?.trim() || null);
      setMsg(null);
      await reload();
    } catch (e) {
      setMsg(errText(e));
    }
  }

  return (
    <section className="card p-4 md:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg">Báo cáo từ bảng xếp hạng</h2>
        <select className="min-h-10 rounded-xl border-2 border-line bg-white px-3" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
          <option value="open">Đang chờ</option>
          <option value="actioned">Đã xử lý</option>
          <option value="dismissed">Đã bỏ qua</option>
        </select>
      </div>
      <p className="mb-3 text-sm text-muted">Muốn đổi biệt danh / khoá / gỡ bảng: vào “Tìm người dùng”, tìm biệt danh rồi bấm “Đã xử lý” ở đây.</p>
      {(error || msg) && (
        <Notice tone="warn" className="mb-3">
          {error ?? msg}
        </Notice>
      )}
      {!rows ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <p className="text-muted">Không có báo cáo.</p>
      ) : (
        <ul className="grid gap-3">
          {rows.map((r) => (
            <li key={r.id} className="rounded-2xl border border-line p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>{r.reported}</strong> · {REPORT_REASON[r.reason] ?? r.reason}
                  {r.open_reports > 1 && <span className="ml-2 text-sm text-danger-ink">({r.open_reports} báo cáo đang chờ)</span>}
                </span>
                <span className="text-sm text-muted">
                  {formatDateTime(r.created_at)} · người báo: {r.reporter}
                </span>
              </div>
              {r.note && <p className="mt-1 text-sm">“{r.note}”</p>}
              {status === "open" && (
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => void decide(r, "actioned")}>
                    Đã xử lý
                  </Button>
                  <Button variant="ghost" onClick={() => void decide(r, "dismissed")}>
                    Bỏ qua
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Anomalies() {
  const fetcher = useCallback(() => listAnomalies(30), []);
  const { rows, error } = useList(fetcher);
  return (
    <>
      {error && <Notice tone="warn">{error}</Notice>}
      {!rows ? (
        !error && <Spinner />
      ) : (
        <SmallTable
          title="Điểm bất thường 30 ngày qua"
          head={["Ngày", "Biệt danh", "Loại", "Chi tiết"]}
          rows={rows.map((a) => [
            a.day,
            a.display_name,
            ANOMALY[a.kind] ?? a.kind,
            Object.entries(a.detail ?? {})
              .map(([k, v]) => `${k}: ${v}`)
              .join(", "),
          ])}
        />
      )}
      <p className="mt-3 text-sm text-muted">Bất thường chỉ là gợi ý để xem lại – không tự khoá ai. Ngưỡng “trả lời rất nhiều câu” sửa ở mục Ngưỡng.</p>
    </>
  );
}

function BirthYears() {
  const fetcher = useCallback(() => birthYearRequests(), []);
  const { rows, error, reload } = useList(fetcher);
  const [msg, setMsg] = useState<string | null>(null);

  async function decide(id: string, approve: boolean) {
    const note = window.prompt(approve ? "Ghi chú (tuỳ chọn):" : "Lý do từ chối (tuỳ chọn):") ?? null;
    try {
      await decideBirthYear(id, approve, note?.trim() || null);
      setMsg(null);
      await reload();
    } catch (e) {
      setMsg(errText(e));
    }
  }

  return (
    <section className="card p-4 md:p-5">
      <h2 className="mb-3 text-lg">Yêu cầu sửa năm sinh đang chờ</h2>
      {(error || msg) && (
        <Notice tone="warn" className="mb-3">
          {error ?? msg}
        </Notice>
      )}
      {!rows ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <p className="text-muted">Không có yêu cầu.</p>
      ) : (
        <ul className="grid gap-3">
          {rows.map((r) => (
            <li key={r.id} className="rounded-2xl border border-line p-3">
              <strong>{r.display_name}</strong>: {r.current_year} → {r.requested_year}
              <span className="ml-2 text-sm text-muted">{formatDateTime(r.created_at)}</span>
              <p className="mt-1 text-sm">“{r.reason}”</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => void decide(r.id, true)}>
                  Duyệt
                </Button>
                <Button variant="ghost" onClick={() => void decide(r.id, false)}>
                  Từ chối
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Settings() {
  const fetcher = useCallback(() => listSettings(), []);
  const { rows, error, reload } = useList<AdminSetting>(fetcher);
  return (
    <section className="card p-4 md:p-5">
      <h2 className="mb-1 text-lg">Ngưỡng cấu hình</h2>
      <p className="mb-4 text-sm text-muted">Chỉ sửa được trong khoảng an toàn. Tuổi cần phụ huynh đồng ý và phiên bản chính sách không sửa ở đây.</p>
      {error && <Notice tone="warn">{error}</Notice>}
      {!rows ? (
        !error && <Spinner />
      ) : (
        <ul className="grid gap-3">
          {rows.map((s) => (
            <SettingRow key={s.key} s={s} onDone={reload} />
          ))}
        </ul>
      )}
    </section>
  );
}

function SettingRow({ s, onDone }: { s: AdminSetting; onDone: () => Promise<void> }) {
  const [value, setValue] = useState(String(s.value ?? ""));
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirty = value !== String(s.value ?? "");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await setSetting(s.key, Number(value), reason.trim());
      setReason("");
      setError(null);
      await onDone();
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="rounded-2xl border border-line p-3">
      <form onSubmit={(e) => void submit(e)} className="grid gap-2 md:grid-cols-[1fr_140px_1fr_auto] md:items-end">
        <div>
          <strong className="block">{s.label}</strong>
          <span className="text-sm text-muted">
            {formatNumber(s.min)}–{formatNumber(s.max)} {s.unit}
            {s.updated_at && ` · sửa lần cuối ${formatDateTime(s.updated_at)}`}
          </span>
        </div>
        <label>
          <span className="sr-only">Giá trị</span>
          <input className={inputClass} type="number" min={s.min} max={s.max} step={1} value={value} onChange={(e) => setValue(e.target.value)} required />
        </label>
        <label>
          <span className="sr-only">Lý do</span>
          <input className={inputClass} placeholder="Lý do đổi" value={reason} onChange={(e) => setReason(e.target.value)} disabled={!dirty} minLength={3} maxLength={300} required />
        </label>
        <Button type="submit" loading={busy} disabled={!dirty}>
          Lưu
        </Button>
      </form>
      {error && (
        <Notice tone="warn" className="mt-2">
          {error}
        </Notice>
      )}
    </li>
  );
}

function ActionLog() {
  const [rows, setRows] = useState<AdminAction[] | null>(null);
  const [more, setMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (before?: number) => {
    try {
      const page = (await adminActions(before)) ?? [];
      setRows((r) => (before ? [...(r ?? []), ...page] : page));
      setMore(page.length >= 100);
      setError(null);
    } catch (e) {
      setError(errText(e, "Không tải được."));
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const detail = (a: AdminAction) => {
    const d = a.detail ?? {};
    if (a.action === "user.rename") return `${String(d.from)} → ${String(d.to)}`;
    if (a.action === "setting.set") return `${String(d.key)}: ${String(d.from ?? "mặc định")} → ${String(d.to)}`;
    if (a.action.startsWith("birth_year.")) return `${String(d.from)} → ${String(d.to)}`;
    return "";
  };

  return (
    <>
      {error && <Notice tone="warn">{error}</Notice>}
      {!rows ? (
        !error && <Spinner />
      ) : (
        <SmallTable
          title="Nhật ký quản trị (chỉ thêm, không sửa / xoá được)"
          head={["Lúc", "Người làm", "Thao tác", "Đối tượng", "Chi tiết", "Lý do"]}
          rows={rows.map((a) => [formatDateTime(a.created_at), a.actor ?? "—", ACTION[a.action] ?? a.action, a.target ?? "—", detail(a), a.reason ?? ""])}
        />
      )}
      {more && rows && (
        <div className="mt-3">
          <Button variant="secondary" onClick={() => void load(rows[rows.length - 1].id)}>
            Xem thêm
          </Button>
        </div>
      )}
    </>
  );
}
