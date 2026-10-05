import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { LogOut, Mail, School, Trash2 } from "lucide-react";
import { Button, Container, Notice, PageHeader, Spinner } from "@/components/ui";
import { SchoolLogo } from "@/components/SchoolLogo";
import { useAuth } from "@/lib/auth";
import { supabase, isDemoMode } from "@/lib/supabase";
import { ApiError, createProfile, deleteMyAccount, joinSchool, updateProfile } from "@/lib/api";
import { certificateNameSchema, classNameSchema, displayNameSchema, emailSchema, firstError, joinCodeSchema } from "@/lib/schemas";

const input = "min-h-12 w-full rounded-2xl border-2 border-line px-4";

export default function Profile() {
  const { user, profile, schoolName, loading, refreshProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [justCreated, setJustCreated] = useState(false);

  if (isDemoMode) return <Navigate to="/dang-nhap" replace />;
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/dang-nhap?from=/ho-so" replace />;

  return (
    <>
      <PageHeader title="Hồ sơ của tôi" intro="Bạn có thể đổi biệt danh, thêm họ tên in trên chứng nhận, tham gia trường hoặc xoá tài khoản bất cứ lúc nào." />
      <Container className="grid max-w-2xl gap-6 py-10">
        {profile ? (
          <ProfileForm key={profile.id} justCreated={justCreated} />
        ) : (
          <CompleteProfile
            onDone={async () => {
              setJustCreated(true);
              await refreshProfile();
            }}
          />
        )}
        {profile?.role === "admin" && (
          <Notice tone="info" title="Bạn là quản trị viên">
            <Link to="/admin" className="font-bold underline underline-offset-4">Mở trang quản trị</Link> để tạo trường, mã tham gia và cấp quyền giáo viên.
          </Notice>
        )}
        {profile && <SchoolCard schoolName={schoolName} onJoined={refreshProfile} />}
        {user.is_anonymous && <LinkEmailCard />}
        <section className="card flex flex-wrap items-center justify-between gap-3 p-6">
          <p className="text-muted">{user.is_anonymous ? "Tài khoản ẩn danh trên trình duyệt này." : `Đăng nhập bằng ${user.email}`}</p>
          <Button
            variant="secondary"
            onClick={async () => {
              await signOut();
              navigate("/");
            }}
          >
            <LogOut className="size-5" aria-hidden /> Đăng xuất
          </Button>
        </section>
        <DeleteCard onDeleted={() => navigate("/")} />
      </Container>
    </>
  );
}

function CompleteProfile({ onDone }: { onDone: () => Promise<void> }) {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [cls, setCls] = useState("");
  const [cert, setCert] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const n = displayNameSchema.safeParse(name);
    if (!n.success) return setError(firstError(n.error));
    const c = classNameSchema.safeParse(cls);
    if (!c.success) return setError(firstError(c.error));
    const ce = certificateNameSchema.safeParse(cert);
    if (!ce.success) return setError(firstError(ce.error));
    if (!user) return;
    setBusy(true);
    try {
      await createProfile({ id: user.id, display_name: n.data, class_name: c.data, certificate_name: ce.data });
      await onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Không tạo được hồ sơ.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card grid gap-4 p-6">
      <h2 className="text-xl">Hoàn tất hồ sơ</h2>
      <label>
        <span className="mb-1 block font-bold">Tên hiển thị</span>
        <input className={input} value={name} onChange={(e) => setName(e.target.value)} maxLength={24} />
      </label>
      <label>
        <span className="mb-1 block font-bold">Lớp (không bắt buộc)</span>
        <input className={input} value={cls} onChange={(e) => setCls(e.target.value)} maxLength={10} />
      </label>
      <label>
        <span className="mb-1 block font-bold">Họ tên in trên chứng nhận (không bắt buộc)</span>
        <input className={input} value={cert} onChange={(e) => setCert(e.target.value)} maxLength={60} autoComplete="name" />
        <span className="mt-1 block text-sm text-muted">Chỉ bạn thấy họ tên này. Trang tra cứu công khai sẽ che bớt (VD: N. V. An).</span>
      </label>
      {error && <Notice tone="warn">{error}</Notice>}
      <Button type="submit" loading={busy}>
        Lưu
      </Button>
    </form>
  );
}

function ProfileForm({ justCreated }: { justCreated: boolean }) {
  const { profile, refreshProfile } = useAuth();
  const [name, setName] = useState(profile?.display_name ?? "");
  const [cls, setCls] = useState(profile?.class_name ?? "");
  const [cert, setCert] = useState(profile?.certificate_name ?? "");
  const [msg, setMsg] = useState<{ tone: "safe" | "warn"; text: string } | null>(
    justCreated ? { tone: "safe", text: "Đã tạo hồ sơ! Không cần lưu thêm – chỉ bấm “Lưu thay đổi” khi muốn sửa." } : null,
  );
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    const n = displayNameSchema.safeParse(name);
    if (!n.success) return setMsg({ tone: "warn", text: firstError(n.error) });
    const c = classNameSchema.safeParse(cls);
    if (!c.success) return setMsg({ tone: "warn", text: firstError(c.error) });
    const ce = certificateNameSchema.safeParse(cert);
    if (!ce.success) return setMsg({ tone: "warn", text: firstError(ce.error) });
    if (!profile) return;
    setBusy(true);
    try {
      await updateProfile(profile.id, { display_name: n.data, class_name: c.data, certificate_name: ce.data });
      await refreshProfile();
      setMsg({ tone: "safe", text: "Đã lưu!" });
    } catch (err) {
      setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : "Không lưu được." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card grid gap-4 p-6">
      <h2 className="text-xl">Thông tin của bạn</h2>
      <label>
        <span className="mb-1 block font-bold">Biệt danh (hiện trên bảng xếp hạng)</span>
        <input className={input} value={name} onChange={(e) => setName(e.target.value)} maxLength={24} />
      </label>
      <label>
        <span className="mb-1 block font-bold">Lớp</span>
        <input className={input} value={cls} onChange={(e) => setCls(e.target.value)} maxLength={10} />
      </label>
      <label>
        <span className="mb-1 block font-bold">Họ tên in trên chứng nhận (không bắt buộc)</span>
        <input className={input} value={cert} onChange={(e) => setCert(e.target.value)} maxLength={60} autoComplete="name" />
        <span className="mt-1 block text-sm text-muted">Chỉ bạn thấy họ tên này. Trang tra cứu công khai sẽ che bớt (VD: N. V. An).</span>
      </label>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <Button type="submit" loading={busy}>
        Lưu thay đổi
      </Button>
    </form>
  );
}

function SchoolCard({ schoolName, onJoined }: { schoolName: string | null; onJoined: () => Promise<void> }) {
  const { school } = useAuth();
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<{ tone: "safe" | "warn"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = joinCodeSchema.safeParse(code);
    if (!parsed.success) return setMsg({ tone: "warn", text: firstError(parsed.error) });
    setBusy(true);
    try {
      const name = await joinSchool(parsed.data);
      await onJoined();
      setMsg({ tone: "safe", text: `Đã tham gia ${name}!` });
      setCode("");
    } catch (err) {
      setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : "Mã chưa đúng." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card grid gap-4 p-6">
      <h2 className="flex items-center gap-2 text-xl">
        <School className="size-6" aria-hidden /> Trường của bạn
      </h2>
      {school ? (
        <div className="flex items-center gap-3">
          <SchoolLogo path={school.logo_path} name={school.name} size={56} />
          <div className="min-w-0">
            <p className="font-bold">{school.label}</p>
            {(school.address || school.ward) && (
              <p className="text-sm text-muted">{[school.address, school.ward, school.province].filter(Boolean).join(", ")}</p>
            )}
            {school.phone && (
              <p className="text-sm">
                Liên hệ trường:{" "}
                <a href={`tel:${school.phone.replace(/[^0-9+]/g, "")}`} className="font-bold underline underline-offset-4">
                  {school.phone}
                </a>
              </p>
            )}
          </div>
        </div>
      ) : (
        <p className="text-muted">Bạn chưa tham gia trường nào.</p>
      )}
      <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
        <input
          className={`${input} uppercase`}
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Nhập mã trường thầy cô phát"
          maxLength={16}
          aria-label="Mã trường"
        />
        <Button type="submit" variant="secondary" loading={busy}>
          {schoolName ? "Đổi trường" : "Tham gia"}
        </Button>
      </form>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
    </section>
  );
}

function LinkEmailCard() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<{ tone: "safe" | "warn"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) return setMsg({ tone: "warn", text: firstError(parsed.error) });
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ email: parsed.data });
    setBusy(false);
    setMsg(error ? { tone: "warn", text: "Chưa gắn được email (có thể email đã được dùng)." } : { tone: "safe", text: "Đã gửi email xác nhận. Hãy mở email và bấm vào đường dẫn." });
  }

  return (
    <section className="card grid gap-3 p-6">
      <h2 className="flex items-center gap-2 text-xl">
        <Mail className="size-6" aria-hidden /> Giữ tài khoản khi đổi máy
      </h2>
      <p className="text-muted">
        Tài khoản của bạn đang gắn với trình duyệt này. Nếu muốn dùng trên máy khác, hãy nhờ bố mẹ gắn một email (không bắt buộc).
      </p>
      <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
        <input type="email" className={input} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@vidu.com" aria-label="Email" autoComplete="email" />
        <Button type="submit" variant="secondary" loading={busy}>
          Gắn email
        </Button>
      </form>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
    </section>
  );
}

function DeleteCard({ onDeleted }: { onDeleted: () => void }) {
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ok = confirm.trim().toUpperCase() === "XOA";

  useEffect(() => setError(null), [confirm]);

  async function del() {
    setBusy(true);
    try {
      await deleteMyAccount();
      onDeleted();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Chưa xoá được.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="grid gap-3 rounded-[var(--radius-card)] border-2 border-danger/30 bg-danger-soft p-6">
      <h2 className="flex items-center gap-2 text-xl text-danger-ink">
        <Trash2 className="size-6" aria-hidden /> Xoá tài khoản
      </h2>
      <p>Toàn bộ điểm, chứng nhận và hồ sơ của bạn sẽ bị xoá vĩnh viễn, không khôi phục được.</p>
      <label>
        <span className="mb-1 block text-sm font-bold">Gõ XOA để xác nhận</span>
        <input className={`${input} bg-white`} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" />
      </label>
      {error && <Notice tone="warn">{error}</Notice>}
      <Button variant="dark" disabled={!ok} loading={busy} onClick={del}>
        Xoá vĩnh viễn tài khoản của tôi
      </Button>
    </section>
  );
}
