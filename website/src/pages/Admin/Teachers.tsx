// Cấp / thu quyền giáo viên theo email, gán trường (ô chọn trường có tìm kiếm, chia theo tỉnh).
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { UserMinus, UserPlus } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { Combobox } from "@/components/Combobox";
import { ApiError, adminListSchools, adminListStaff, adminRevokeTeacher, adminSetTeacher, type AdminSchool, type StaffRow } from "@/lib/api";
import { groupSchoolsByProvince } from "@/lib/adminUnits";
import { emailSchema, firstError } from "@/lib/schemas";
import { matchesQuery } from "@/lib/text";
import { AdminHeader } from "./AdminLayout";

type Msg = { tone: "safe" | "warn"; text: string } | null;
const input = "min-h-12 w-full rounded-2xl border-2 border-line bg-white px-4";

export default function Teachers() {
  const [schools, setSchools] = useState<AdminSchool[] | null>(null);
  const [staff, setStaff] = useState<StaffRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  const reload = useCallback(async () => {
    try {
      const [s, t] = await Promise.all([adminListSchools(), adminListStaff()]);
      setSchools(s);
      setStaff(t);
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Không tải được dữ liệu.");
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const schoolGroups = useMemo(() => groupSchoolsByProvince(schools ?? []), [schools]);
  const shownStaff = useMemo(
    () => (staff ?? []).filter((s) => matchesQuery(`${s.email} ${s.display_name} ${s.school_name ?? ""}`, query)),
    [staff, query],
  );

  async function grant(e: FormEvent) {
    e.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) return setMsg({ tone: "warn", text: firstError(parsed.error) });
    if (!schoolId) return setMsg({ tone: "warn", text: "Chọn trường cho giáo viên." });
    setBusy(true);
    try {
      await adminSetTeacher(parsed.data, schoolId);
      setMsg({ tone: "safe", text: `Đã cấp quyền giáo viên cho ${parsed.data}.` });
      setEmail("");
      await reload();
    } catch (err) {
      setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : "Chưa cấp được quyền." });
    } finally {
      setBusy(false);
    }
  }

  async function revoke(s: StaffRow) {
    if (!window.confirm(`Thu hồi quyền giáo viên của ${s.email}?`)) return;
    try {
      await adminRevokeTeacher(s.user_id);
      setMsg({ tone: "safe", text: `Đã thu hồi quyền của ${s.email}.` });
      await reload();
    } catch (err) {
      setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : "Chưa thu hồi được." });
    }
  }

  if (error) return <Notice tone="warn">{error}</Notice>;
  if (!schools || !staff) return <Spinner />;

  return (
    <>
      <AdminHeader title="Giáo viên" intro="Giáo viên được xem thống kê và sửa logo, địa chỉ, số điện thoại của trường mình." />

      <section className="card mb-6 grid gap-4 p-4 md:p-5" aria-labelledby="grant-title">
        <h2 id="grant-title" className="text-xl">
          Cấp quyền giáo viên
        </h2>
        <Notice tone="info">
          Thầy cô cần <strong>đăng nhập website một lần</strong> (tab “Thầy cô”, nhận email đăng nhập) trước, sau đó mới cấp quyền được.
        </Notice>
        <form onSubmit={grant} className="grid items-end gap-3 lg:grid-cols-[1fr_1fr_auto]">
          <label>
            <span className="mb-1 block font-bold">Email giáo viên</span>
            <input type="email" className={input} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@truong.edu.vn" />
          </label>
          <Combobox
            label="Trường"
            groups={schoolGroups}
            value={schoolId}
            onChange={setSchoolId}
            placeholder={schools.length ? "Gõ tên trường…" : "Chưa có trường – tạo ở mục Trường học"}
            emptyText="Không có trường nào khớp."
            matchGroupTitle
          />
          <Button type="submit" loading={busy}>
            <UserPlus className="size-5" aria-hidden /> Cấp quyền
          </Button>
        </form>
        {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      </section>

      <section className="card grid gap-4 p-4 md:p-5" aria-labelledby="staff-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="staff-title" className="text-xl">
            Danh sách ({staff.length})
          </h2>
          <input
            type="search"
            aria-label="Tìm giáo viên"
            className="min-h-11 w-full rounded-2xl border-2 border-line bg-white px-4 sm:w-72"
            placeholder="Tìm theo email, tên, trường…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <ul className="grid gap-2">
          {shownStaff.map((s) => (
            <li key={s.user_id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{s.email}</p>
                <p className="text-sm text-muted">
                  {s.role === "super_admin" ? "Quản trị cao nhất" : s.role === "admin" ? "Quản trị viên" : "Giáo viên"} · {s.school_name ?? "chưa gán trường"}
                </p>
              </div>
              {s.role === "teacher" && (
                <Button variant="secondary" onClick={() => void revoke(s)}>
                  <UserMinus className="size-4" aria-hidden /> Thu hồi
                </Button>
              )}
            </li>
          ))}
          {shownStaff.length === 0 && <li className="py-4 text-center text-muted">Không có ai khớp.</li>}
        </ul>
      </section>
    </>
  );
}
