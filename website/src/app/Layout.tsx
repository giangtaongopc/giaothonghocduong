import { Suspense, useEffect } from "react";
import { Link, Navigate, NavLink, Outlet, ScrollRestoration, useLocation, useMatch } from "react-router";
import { BookOpen, EyeOff, Gamepad2, House, Swords, Trophy, UserRound, LogIn } from "lucide-react";
import { SITE } from "@/lib/site";
import { isDemoMode } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { isStaffRole } from "@/lib/api";
import { Container, HazardBar, Spinner } from "@/components/ui";

const NAV = [
  { to: "/", label: "Trang chủ", icon: House, end: true },
  { to: "/kien-thuc", label: "Kiến thức", icon: BookOpen },
  { to: "/chuyen-de/diem-mu", label: "Điểm mù", icon: EyeOff },
  { to: "/choi", label: "Chơi", icon: Gamepad2 },
  { to: "/xep-hang", label: "Thành tích", icon: Trophy },
];

/** Menu: thêm "Thi đấu" – giáo viên / quản trị tới danh sách phòng thi, học sinh tới trang vào phòng. */
function useNav() {
  const { profile } = useAuth();
  return [...NAV, { to: isStaffRole(profile?.role) ? "/giao-vien/phong" : "/thi", label: "Thi đấu", icon: Swords, end: false }];
}

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 rounded-lg font-extrabold" aria-label={`${SITE.name} – Trang chủ`}>
      <svg viewBox="0 0 64 64" className="size-9" aria-hidden>
        <path d="M32 5 60 55H4Z" fill="#fff" stroke="#1F2A44" strokeWidth="5" strokeLinejoin="round" />
        <circle cx="32" cy="38" r="9" fill="#FFC20E" stroke="#1F2A44" strokeWidth="4" />
        <circle cx="32" cy="38" r="3.5" fill="#1F2A44" />
      </svg>
      <span className="text-lg leading-none">{SITE.name}</span>
    </Link>
  );
}

function AccountButton() {
  const { user, profile, loading } = useAuth();
  if (isDemoMode)
    return (
      <span className="rounded-full bg-white/70 px-3 py-1.5 text-sm font-bold" title="Chưa kết nối máy chủ: chơi được nhưng không lưu điểm">
        Chế độ demo
      </span>
    );
  if (loading) return <span className="h-10 w-24" aria-hidden />;
  if (!user)
    return (
      <Link to="/dang-nhap" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 font-bold text-white hover:bg-[#121a2e]">
        <LogIn className="size-5" aria-hidden /> Đăng nhập
      </Link>
    );
  return (
    <Link to="/ho-so" className="inline-flex min-h-11 max-w-44 items-center gap-2 rounded-full bg-white px-3 font-bold hover:bg-cream">
      <UserRound className="size-5 shrink-0" aria-hidden />
      <span className="truncate">{profile?.display_name ?? "Hồ sơ"}</span>
    </Link>
  );
}

export function Layout() {
  // Màn chơi toàn màn hình: /choi/<màn> và các vai của chế độ lái (/choi/lai-xe/xe-may…);
  // trang chọn vai /choi/lai-xe và trang demo /choi/lai-xe/demo vẫn có thanh menu
  const level = useMatch("/choi/:levelId");
  const drive = useMatch("/choi/lai-xe/:role");
  const inGame = (level !== null && level.params.levelId !== "lai-xe") || (drive !== null && drive.params.role !== "demo");
  const { pathname } = useLocation();

  const { profile } = useAuth();
  const nav = useNav();

  useEffect(() => {
    document.body.style.overflow = inGame ? "hidden" : "";
  }, [inGame]);

  // Học sinh mới được cấp tài khoản: phải đổi mật khẩu + đặt biệt danh trước khi dùng web
  if (profile?.must_change_password && pathname !== "/doi-mat-khau" && pathname !== "/quyen-rieng-tu") {
    return <Navigate to="/doi-mat-khau" replace />;
  }

  if (inGame) {
    return (
      <>
        <ScrollRestoration />
        <Suspense fallback={<Spinner label="Đang tải màn chơi…" />}>
          <Outlet />
        </Suspense>
      </>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <ScrollRestoration />
      <a href="#main" className="sr-only z-50 rounded-lg bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Bỏ qua đến nội dung chính
      </a>
      <header className="no-print sticky top-0 z-40 bg-primary shadow-[0_2px_0_rgb(31_42_68/0.12)]">
        <Container className="flex h-16 items-center justify-between gap-4">
          <Logo />
          <nav aria-label="Điều hướng chính" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {nav.map((n) => (
                <li key={n.to}>
                  <NavLink
                    to={n.to}
                    end={n.end}
                    className={({ isActive }) =>
                      `inline-flex min-h-11 items-center rounded-full px-4 font-bold ${isActive ? "bg-white text-ink" : "hover:bg-white/50"}`
                    }
                  >
                    {n.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <AccountButton />
        </Container>
      </header>

      <main id="main" className="flex-1 pb-24 md:pb-0">
        <Suspense key={pathname} fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>

      <Footer />

      {/* Thanh tab dưới cùng cho điện thoại */}
      <nav aria-label="Điều hướng nhanh" className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="grid grid-cols-6">
          {nav.map((n) => (
            <li key={n.to}>
              <NavLink
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-bold ${isActive ? "text-ink" : "text-muted"}`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`flex h-8 w-12 items-center justify-center rounded-full ${isActive ? "bg-primary" : ""}`}>
                      <n.icon className="size-5" aria-hidden />
                    </span>
                    {n.label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

function Footer() {
  return (
    <footer className="no-print mt-16 bg-ink text-white">
      <HazardBar />
      <Container className="grid gap-8 py-10 md:grid-cols-3">
        <div>
          <p className="text-lg font-extrabold">{SITE.name}</p>
          <p className="mt-2 text-white/80">{SITE.tagline}</p>
          <p className="mt-4 text-sm text-white/70">
            {SITE.owner}. Không phải trang thông tin của cơ quan nhà nước.
          </p>
        </div>
        <nav aria-label="Liên kết cuối trang">
          <ul className="grid gap-2">
            <li><Link className="underline-offset-4 hover:underline" to="/kien-thuc">Khám phá kiến thức</Link></li>
            <li><Link className="underline-offset-4 hover:underline" to="/chung-nhan">Chứng nhận của tôi</Link></li>
            <li><Link className="underline-offset-4 hover:underline" to="/tra-cuu">Tra cứu chứng nhận</Link></li>
            <li><Link className="underline-offset-4 hover:underline" to="/giao-vien">Góc thầy cô & phụ huynh</Link></li>
          </ul>
        </nav>
        <nav aria-label="Thông tin">
          <ul className="grid gap-2">
            <li><Link className="underline-offset-4 hover:underline" to="/quyen-rieng-tu">Quyền riêng tư</Link></li>
            <li><Link className="underline-offset-4 hover:underline" to="/nguon">Nguồn tài liệu & tài nguyên</Link></li>
          </ul>
        </nav>
      </Container>
    </footer>
  );
}
