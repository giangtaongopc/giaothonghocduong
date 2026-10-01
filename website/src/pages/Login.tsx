import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { GraduationCap, Mail, UserRound } from "lucide-react";
import { Button, Container, Notice, PageHeader } from "@/components/ui";
import { Mascot } from "@/components/Mascot";
import { Turnstile, captchaEnabled } from "@/components/Turnstile";
import { supabase, isDemoMode } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { createProfile, joinSchool, ApiError } from "@/lib/api";
import { emailSchema, firstError, studentSignupSchema } from "@/lib/schemas";

/** Chỉ cho phép quay lại đường dẫn nội bộ (chống open redirect). */
function safeFrom(v: string | null): string {
  return v && v.startsWith("/") && !v.startsWith("//") ? v : "/choi";
}

export default function Login() {
  const [params] = useSearchParams();
  const from = safeFrom(params.get("from"));
  const [tab, setTab] = useState<"student" | "teacher">(params.get("tab") === "teacher" ? "teacher" : "student");
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user && profile) navigate(from, { replace: true });
  }, [loading, user, profile, from, navigate]);

  return (
    <>
      <PageHeader title="Đăng nhập" intro="Đăng nhập để lưu điểm, lên bảng xếp hạng và nhận chứng nhận hàng tuần." />
      <Container className="max-w-xl py-10">
        {isDemoMode ? (
          <Notice tone="info" title="Chế độ demo">
            Website chưa kết nối máy chủ nên chưa đăng nhập được. Bạn vẫn có thể học và chơi đầy đủ.
          </Notice>
        ) : (
          <>
            <div role="tablist" aria-label="Loại tài khoản" className="mb-6 grid grid-cols-2 gap-2 rounded-full bg-cream p-1.5">
              {(
                [
                  ["student", "Học sinh", UserRound],
                  ["teacher", "Thầy cô", GraduationCap],
                ] as const
              ).map(([key, label, Icon]) => (
                <button
                  key={key}
                  role="tab"
                  type="button"
                  aria-selected={tab === key}
                  onClick={() => setTab(key)}
                  className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full font-bold ${tab === key ? "bg-white shadow" : "text-muted"}`}
                >
                  <Icon className="size-5" aria-hidden /> {label}
                </button>
              ))}
            </div>
            {tab === "student" ? <StudentForm onDone={() => navigate(from, { replace: true })} /> : <TeacherForm from={params.get("from")} />}
          </>
        )}
      </Container>
    </>
  );
}

function StudentForm({ onDone }: { onDone: () => void }) {
  const { user, refreshProfile } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [className, setClassName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [consent, setConsent] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const onToken = useCallback((t: string | null) => setToken(t), []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = studentSignupSchema.safeParse({ displayName, className, joinCode, consent });
    if (!parsed.success) return setError(firstError(parsed.error));
    if (captchaEnabled && !token && !user) return setError("Bạn đợi ô xác minh “không phải người máy” hiện dấu tích nhé.");
    if (!supabase) return;
    setBusy(true);
    try {
      let uid = user?.id;
      if (!uid) {
        // SECURITY: đăng nhập ẩn danh có CAPTCHA (bật trong Supabase Auth settings)
        const { data, error: authErr } = await supabase.auth.signInAnonymously({
          options: { captchaToken: token ?? undefined },
        });
        if (authErr || !data.user) throw new ApiError("Không tạo được tài khoản, bạn thử lại sau nhé.", "signup_failed");
        uid = data.user.id;
      }
      await createProfile({ id: uid, display_name: parsed.data.displayName, class_name: parsed.data.className });
      if (parsed.data.joinCode) {
        try {
          await joinSchool(parsed.data.joinCode);
        } catch (err) {
          setError(err instanceof ApiError ? `${err.message} Bạn có thể nhập lại mã trong trang Hồ sơ.` : "Mã trường chưa đúng.");
        }
      }
      await refreshProfile();
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Có lỗi xảy ra, bạn thử lại sau nhé.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card grid gap-4 p-6" noValidate>
      <div className="flex items-center gap-3">
        <Mascot mood="smile" className="h-20 w-auto" />
        <p className="text-muted">Không cần email hay số điện thoại. Chỉ cần một biệt danh vui vẻ!</p>
      </div>
      <label>
        <span className="mb-1 block font-bold">Biệt danh</span>
        <input
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          maxLength={24}
          required
          autoComplete="nickname"
          className="min-h-12 w-full rounded-2xl border-2 border-line px-4"
          placeholder="VD: Mèo Vàng"
        />
        <span className="mt-1 block text-sm text-muted">Hiện trên bảng xếp hạng. Đừng dùng họ tên thật.</span>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="mb-1 block font-bold">Lớp</span>
          <input value={className} onChange={(e) => setClassName(e.target.value)} maxLength={10} className="min-h-12 w-full rounded-2xl border-2 border-line px-4" placeholder="VD: 7A2" />
        </label>
        <label>
          <span className="mb-1 block font-bold">Mã trường (nếu có)</span>
          <input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            maxLength={16}
            autoComplete="off"
            className="min-h-12 w-full rounded-2xl border-2 border-line px-4 uppercase"
            placeholder="Thầy cô phát"
          />
        </label>
      </div>
      <label className="flex items-start gap-3 rounded-2xl bg-cream p-4">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 size-5 shrink-0 accent-[#1F2A44]" />
        <span>
          Bố/mẹ hoặc thầy cô đã đồng ý cho em tham gia. Em đã đọc{" "}
          <Link to="/quyen-rieng-tu" className="font-bold underline underline-offset-4">
            cách website giữ thông tin của em
          </Link>
          .
        </span>
      </label>
      {!user && <Turnstile onToken={onToken} />}
      {error && <Notice tone="warn">{error}</Notice>}
      <Button type="submit" size="lg" loading={busy}>
        Bắt đầu
      </Button>
      <p className="text-sm text-muted">
        Lưu ý: tài khoản gắn với trình duyệt này. Nếu xoá dữ liệu trình duyệt bạn sẽ mất tài khoản – hãy gắn email trong trang Hồ sơ nếu muốn giữ lâu dài.
      </p>
    </form>
  );
}

function TeacherForm({ from }: { from: string | null }) {
  // Sau khi bấm link trong email: về trang được yêu cầu (VD /admin), mặc định Góc thầy cô
  const redirectPath = from && from.startsWith("/") && !from.startsWith("//") ? from : "/giao-vien";
  const [email, setEmail] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const onToken = useCallback((t: string | null) => setToken(t), []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) return setError(firstError(parsed.error));
    if (captchaEnabled && !token) return setError("Thầy cô đợi ô xác minh hiện dấu tích giúp em nhé.");
    if (!supabase) return;
    setBusy(true);
    const { error: err } = await supabase.auth.signInWithOtp({
      email: parsed.data,
      options: { emailRedirectTo: `${window.location.origin}${redirectPath}`, captchaToken: token ?? undefined },
    });
    setBusy(false);
    if (err) return setError("Chưa gửi được email đăng nhập. Thầy cô thử lại sau ít phút.");
    setSent(true);
  }

  if (sent) {
    return (
      <div className="card flex flex-col items-center gap-3 p-8 text-center">
        <Mail className="size-12" aria-hidden />
        <p className="text-lg font-bold">Đã gửi đường dẫn đăng nhập</p>
        <p className="text-muted">Thầy cô mở email {email} và bấm vào đường dẫn để đăng nhập.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card grid gap-4 p-6" noValidate>
      <p className="text-muted">
        Thầy cô đăng nhập bằng email (không cần mật khẩu). Quyền giáo viên do quản trị viên của trường cấp sau khi xác minh.
      </p>
      <label>
        <span className="mb-1 block font-bold">Email</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className="min-h-12 w-full rounded-2xl border-2 border-line px-4" />
      </label>
      <Turnstile onToken={onToken} />
      {error && <Notice tone="warn">{error}</Notice>}
      <Button type="submit" size="lg" loading={busy}>
        <Mail className="size-5" aria-hidden /> Gửi đường dẫn đăng nhập
      </Button>
    </form>
  );
}
