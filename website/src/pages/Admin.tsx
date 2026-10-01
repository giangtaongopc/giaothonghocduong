// Trang quản trị: tạo trường + mã tham gia, cấp/thu quyền giáo viên.
// SECURITY: giao diện chỉ hiển thị; quyền thật được kiểm tra trong từng hàm SQL (role = 'admin').

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { Copy, KeyRound, RefreshCw, School, ShieldCheck, UserMinus, UserPlus } from "lucide-react";
import { Button, Container, LinkButton, Notice, PageHeader, Spinner } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { isDemoMode } from "@/lib/supabase";
import {
  ApiError,
  adminCreateSchool,
  adminListSchools,
  adminListStaff,
  adminRevokeTeacher,
  adminRotateJoinCode,
  adminSetTeacher,
  type AdminSchool,
  type StaffRow,
} from "@/lib/api";
import { emailSchema, firstError } from "@/lib/schemas";

const input = "min-h-12 w-full rounded-2xl border-2 border-line bg-white px-4";
type Msg = { tone: "safe" | "warn"; text: string } | null;

export default function Admin() {
  const { user, profile, loading } = useAuth();

  let body;
  if (isDemoMode) body = <Notice tone="info">Chế độ demo: chưa kết nối máy chủ.</Notice>;
  else if (loading) body = <Spinner />;
  else if (!user)
    body = (
      <div className="card flex flex-col items-start gap-3 p-6">
        <p>Quản trị viên đăng nhập bằng email ở tab “Thầy cô”.</p>
        <LinkButton to="/dang-nhap?tab=teacher&from=/admin">Đăng nhập</LinkButton>
      </div>
    );
  else if (!profile)
    body = (
      <Notice tone="warn">
        Vui lòng <Link to="/ho-so" className="font-bold underline underline-offset-4">hoàn tất hồ sơ</Link> trước.
      </Notice>
    );
  else if (profile.role !== "admin")
    body = (
      <Notice tone="warn" title="Không có quyền quản trị">
        Tài khoản này chưa được cấp quyền admin. Quyền admin đầu tiên được cấp trong Supabase SQL Editor (xem README).
      </Notice>
    );
  else body = <AdminPanel />;

  return (
    <>
      <PageHeader eyebrow="Quản trị" title="Trang quản trị" intro="Tạo trường và mã tham gia cho học sinh, cấp quyền giáo viên." />
      <Container className="grid gap-8 py-10">{body}</Container>
    </>
  );
}

function AdminPanel() {
  const [schools, setSchools] = useState<AdminSchool[] | null>(null);
  const [staff, setStaff] = useState<StaffRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  if (error) return <Notice tone="warn">{error}</Notice>;
  if (!schools || !staff) return <Spinner />;

  return (
    <>
      <SchoolsSection schools={schools} onChange={reload} />
      <StaffSection schools={schools} staff={staff} onChange={reload} />
    </>
  );
}

function SchoolsSection({ schools, onChange }: { schools: AdminSchool[]; onChange: () => Promise<void> }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  async function create(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setMsg({ tone: "warn", text: "Nhập tên trường (ít nhất 2 ký tự)." });
    setBusy(true);
    try {
      const code = await adminCreateSchool(name);
      setMsg({ tone: "safe", text: `Đã tạo “${name.trim()}” – mã tham gia: ${code}` });
      setName("");
      await onChange();
    } catch (err) {
      setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : "Chưa tạo được." });
    } finally {
      setBusy(false);
    }
  }

  async function rotate(s: AdminSchool) {
    if (!window.confirm(`Đổi mã tham gia của “${s.name}”? Mã cũ sẽ không dùng được nữa (học sinh đã tham gia không bị ảnh hưởng).`)) return;
    try {
      const code = await adminRotateJoinCode(s.id);
      setMsg({ tone: "safe", text: `Mã mới của “${s.name}”: ${code}` });
      await onChange();
    } catch (err) {
      setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : "Chưa đổi được mã." });
    }
  }

  return (
    <section className="card grid gap-5 p-6" aria-labelledby="schools">
      <h2 id="schools" className="flex items-center gap-2 text-2xl">
        <School className="size-7" aria-hidden /> Trường học
      </h2>
      <form onSubmit={create} className="flex flex-col gap-3 sm:flex-row">
        <input className={input} value={name} onChange={(e) => setName(e.target.value)} maxLength={120} placeholder="Tên trường, VD: THCS Nguyễn Du" aria-label="Tên trường" />
        <Button type="submit" loading={busy} className="shrink-0">
          Tạo trường
        </Button>
      </form>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      {schools.length === 0 ? (
        <p className="text-muted">Chưa có trường nào.</p>
      ) : (
        <ul className="grid gap-3">
          {schools.map((s) => (
            <li key={s.id} className="flex flex-col gap-3 rounded-2xl border border-line p-4 md:flex-row md:items-center">
              <div className="min-w-0 flex-1">
                <p className="font-bold">{s.name}</p>
                <p className="text-sm text-muted">
                  {s.students} học sinh · {s.teachers} giáo viên
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-2 font-mono text-lg font-bold">
                  <KeyRound className="size-4" aria-hidden /> {s.join_code}
                </span>
                <Button variant="ghost" onClick={() => void navigator.clipboard?.writeText(s.join_code)} aria-label={`Sao chép mã ${s.join_code}`}>
                  <Copy className="size-5" aria-hidden />
                </Button>
                <Button variant="secondary" onClick={() => void rotate(s)}>
                  <RefreshCw className="size-4" aria-hidden /> Đổi mã
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="text-sm text-muted">Mã chỉ phát trong lớp, không đăng công khai. Nếu mã bị lộ, bấm “Đổi mã”.</p>
    </section>
  );
}

function StaffSection({ schools, staff, onChange }: { schools: AdminSchool[]; staff: StaffRow[]; onChange: () => Promise<void> }) {
  const [email, setEmail] = useState("");
  const [schoolId, setSchoolId] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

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
      await onChange();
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
      await onChange();
    } catch (err) {
      setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : "Chưa thu hồi được." });
    }
  }

  return (
    <section className="card grid gap-5 p-6" aria-labelledby="staff">
      <h2 id="staff" className="flex items-center gap-2 text-2xl">
        <ShieldCheck className="size-7" aria-hidden /> Giáo viên
      </h2>
      <Notice tone="info">
        Thầy cô cần <strong>đăng nhập website một lần</strong> (tab “Thầy cô”, nhận email đăng nhập) trước, sau đó mới cấp quyền được.
      </Notice>
      <form onSubmit={grant} className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
        <input type="email" className={input} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@truong.edu.vn" aria-label="Email giáo viên" />
        <select className={input} value={schoolId} onChange={(e) => setSchoolId(e.target.value)} aria-label="Trường">
          <option value="">Chọn trường…</option>
          {schools.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <Button type="submit" loading={busy}>
          <UserPlus className="size-5" aria-hidden /> Cấp quyền
        </Button>
      </form>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <ul className="grid gap-2">
        {staff.map((s) => (
          <li key={s.user_id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line p-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{s.email}</p>
              <p className="text-sm text-muted">
                {s.role === "admin" ? "Quản trị viên" : "Giáo viên"} · {s.school_name ?? "chưa gán trường"}
              </p>
            </div>
            {s.role === "teacher" && (
              <Button variant="secondary" onClick={() => void revoke(s)}>
                <UserMinus className="size-4" aria-hidden /> Thu hồi
              </Button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
