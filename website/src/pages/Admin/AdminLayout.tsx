// Khung trang quản trị riêng (không dùng thanh menu của học sinh): menu trái trên máy tính, thanh trên trên điện thoại.
// SECURITY: giao diện chỉ ẩn/hiện theo quyền (get_my_permissions); quyền thật kiểm tra trong từng hàm SQL.

import { Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, Navigate, NavLink, Outlet, ScrollRestoration, useLocation } from "react-router";
import { ArrowLeft, LogOut } from "lucide-react";
import { LinkButton, Notice, Spinner } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { isDemoMode } from "@/lib/supabase";
import { SITE } from "@/lib/site";
import { ADMIN_PERMS, ApiError, getMyPermissions, isAdminRole, type AdminPerm } from "@/lib/api";
import { ADMIN_NAV, AdminAccessContext, canOpen, type AdminAccess } from "./adminAccess";

export default function AdminLayout() {
  const { user, profile, loading, signOut } = useAuth();
  const { pathname } = useLocation();
  const [perms, setPerms] = useState<{ role: string; list: AdminPerm[] } | null>(null);
  const [permError, setPermError] = useState<string | null>(null);
  const isAdmin = isAdminRole(profile?.role);

  useEffect(() => {
    if (!isAdmin) return;
    let alive = true;
    getMyPermissions()
      .then((r) => alive && setPerms({ role: r?.role ?? "student", list: r?.perms ?? [] }))
      .catch((e) => {
        if (!alive) return;
        // Máy chủ chưa chạy migration 008 → admin cũ vẫn dùng như trước (server tự kiểm tra quyền)
        if (e instanceof ApiError && e.code === "needs_migration") setPerms({ role: "super_admin", list: [...ADMIN_PERMS] });
        else setPermError(e instanceof ApiError ? e.message : "Không tải được quyền.");
      });
    return () => {
      alive = false;
    };
  }, [isAdmin, profile?.id]);

  const access = useMemo<AdminAccess | null>(() => {
    if (!perms || !profile) return null;
    const set = new Set(perms.list);
    return { role: profile.role, isSuper: perms.role === "super_admin", has: (p) => set.has(p) };
  }, [perms, profile]);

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
  else if (!isAdmin)
    gate = (
      <Notice tone="warn" title="Không có quyền quản trị">
        Tài khoản này chưa được cấp quyền quản trị. Nhờ quản trị cao nhất cấp quyền ở mục “Quản trị viên”.
      </Notice>
    );
  else if (permError) gate = <Notice tone="warn">{permError}</Notice>;
  else if (!access) gate = <Spinner />;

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

  if (!access) return null; // không xảy ra (đã chặn ở trên) – giúp TypeScript hiểu access có giá trị
  const nav = ADMIN_NAV.filter((n) => canOpen(n, access));
  const current = ADMIN_NAV.find((n) => pathname === n.to || pathname.startsWith(`${n.to}/`));
  let content: ReactNode = <Outlet />;
  if (pathname === "/admin" || pathname === "/admin/") content = nav[0] ? <Navigate to={nav[0].to} replace /> : <NoAccess />;
  else if (current && !canOpen(current, access)) content = <NoAccess />;

  return (
    <AdminAccessContext.Provider value={access}>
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
            {nav.map((n) => (
              <li key={n.to} className="shrink-0">
                <NavLink
                  to={n.to}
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
          {content}
        </Suspense>
      </main>
    </div>
    </AdminAccessContext.Provider>
  );
}

function NoAccess() {
  return (
    <Notice tone="warn" title="Chưa được cấp quyền">
      Tài khoản của bạn chưa được bật mục này. Nhờ quản trị cao nhất (super admin) bật quyền ở mục “Quản trị viên”.
    </Notice>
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
