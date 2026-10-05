// Khung trang quản trị riêng (không dùng thanh menu của học sinh): menu trái trên máy tính, thanh trên trên điện thoại.
// SECURITY: giao diện chỉ ẩn/hiện; quyền thật kiểm tra trong từng hàm SQL (role = 'admin').

import { Suspense, type ReactNode } from "react";
import { Link, NavLink, Outlet, ScrollRestoration } from "react-router";
import { ArrowLeft, ChartColumn, LayoutDashboard, LogOut, School, ShieldCheck } from "lucide-react";
import { LinkButton, Notice, Spinner } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { isDemoMode } from "@/lib/supabase";
import { SITE } from "@/lib/site";

const NAV = [
  { to: "/admin", label: "Tổng quan", icon: LayoutDashboard, end: true },
  { to: "/admin/truong", label: "Trường học", icon: School, end: false },
  { to: "/admin/giao-vien", label: "Giáo viên", icon: ShieldCheck, end: false },
  { to: "/admin/diem-so", label: "Điểm số", icon: ChartColumn, end: false },
];

export default function AdminLayout() {
  const { user, profile, loading, signOut } = useAuth();

  let gate: ReactNode = null;
  if (isDemoMode) gate = <Notice tone="info">Chế độ demo: chưa kết nối máy chủ.</Notice>;
  else if (loading) gate = <Spinner />;
  else if (!user)
    gate = (
      <div className="card grid justify-items-start gap-3 p-6">
        <p>Quản trị viên đăng nhập bằng email ở tab “Thầy cô”.</p>
        <LinkButton to="/dang-nhap?tab=teacher&from=/admin">Đăng nhập</LinkButton>
      </div>
    );
  else if (!profile)
    gate = (
      <Notice tone="warn">
        Vui lòng <Link to="/ho-so" className="font-bold underline underline-offset-4">hoàn tất hồ sơ</Link> trước.
      </Notice>
    );
  else if (profile.role !== "admin")
    gate = (
      <Notice tone="warn" title="Không có quyền quản trị">
        Tài khoản này chưa được cấp quyền admin. Quyền admin đầu tiên được cấp trong Supabase SQL Editor (xem README).
      </Notice>
    );

  if (gate)
    return (
      <div className="min-h-dvh bg-cream">
        <ScrollRestoration />
        <div className="mx-auto grid max-w-xl gap-6 px-4 py-12">
          <Link to="/" className="inline-flex items-center gap-2 font-bold text-muted hover:text-ink">
            <ArrowLeft className="size-5" aria-hidden /> Về {SITE.name}
          </Link>
          <h1 className="text-3xl">Trang quản trị</h1>
          {gate}
        </div>
      </div>
    );

  return (
    <div className="min-h-dvh bg-[#f6f4ee] md:grid md:grid-cols-[248px_minmax(0,1fr)]">
      <ScrollRestoration />
      <a href="#admin-main" className="sr-only z-50 rounded-lg bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4">
        Bỏ qua đến nội dung chính
      </a>
      <aside className="sticky top-0 z-40 bg-ink text-white md:h-dvh md:overflow-y-auto">
        <div className="flex items-center justify-between gap-3 px-4 py-3 md:block md:px-5 md:py-6">
          <Link to="/admin" className="block rounded-lg">
            <span className="block text-xs font-bold tracking-widest text-primary uppercase">Quản trị</span>
            <span className="block text-lg leading-tight font-extrabold">{SITE.name}</span>
          </Link>
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-bold text-white/80 hover:bg-white/10 hover:text-white md:hidden"
          >
            <LogOut className="size-4" aria-hidden /> Đăng xuất
          </button>
        </div>
        <nav aria-label="Điều hướng quản trị" className="overflow-x-auto px-2 pb-2 md:px-3 md:pb-0">
          <ul className="flex gap-1 md:grid">
            {NAV.map((n) => (
              <li key={n.to} className="shrink-0">
                <NavLink
                  to={n.to}
                  end={n.end}
                  className={({ isActive }) =>
                    `flex min-h-11 items-center gap-3 rounded-full px-4 font-bold whitespace-nowrap transition-colors md:rounded-2xl ${
                      isActive ? "bg-primary text-ink" : "text-white/85 hover:bg-white/10 hover:text-white"
                    }`
                  }
                >
                  <n.icon className="size-5" aria-hidden /> {n.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-8 hidden gap-1 border-t border-white/15 px-3 pt-4 md:grid">
          <p className="truncate px-4 text-sm text-white/70" title={user?.email ?? ""}>
            {profile?.display_name} · {user?.email}
          </p>
          <Link to="/" className="flex min-h-11 items-center gap-3 rounded-2xl px-4 font-bold text-white/85 hover:bg-white/10 hover:text-white">
            <ArrowLeft className="size-5" aria-hidden /> Về trang chính
          </Link>
          <button
            type="button"
            onClick={() => void signOut()}
            className="flex min-h-11 items-center gap-3 rounded-2xl px-4 text-left font-bold text-white/85 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="size-5" aria-hidden /> Đăng xuất
          </button>
        </div>
      </aside>
      <main id="admin-main" className="min-w-0 px-4 py-6 md:px-8 md:py-8">
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}

/** Tiêu đề mỗi trang quản trị. */
export function AdminHeader({ title, intro, actions }: { title: string; intro?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl md:text-3xl">{title}</h1>
        {intro && <p className="mt-1 max-w-2xl text-muted">{intro}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
