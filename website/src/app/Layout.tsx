import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, Navigate, NavLink, Outlet, ScrollRestoration, useLocation, useMatch } from "react-router";
import {
  Award,
  Bike,
  Wrench,
  BatteryCharging,
  CarFront,
  BookOpen,
  ChevronDown,
  EyeOff,
  Gamepad2,
  House,
  LogIn,
  Grid2x2,
  HardHat,
  Layers,
  Merge,
  Newspaper,
  Puzzle,
  Menu,
  ScanEye,
  School,
  Scale,
  ShieldCheck,
  LockKeyhole,
  FileText,
  Trash2,
  Signpost,
  Swords,
  TrafficCone,
  Trophy,
  Truck,
  UserRound,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { SITE } from "@/lib/site";
import { canonicalUrl, DEFAULT_META, normPath, setDocumentMeta, STATIC_META, trMeta } from "@/seo/meta";
import { needsNoIndex } from "@/seo/indexing";
import { useNoIndex } from "@/seo/useNoIndex";
import { isDemoMode } from "@/lib/supabaseConfig";
import { useAuth } from "@/lib/auth";
import { isStaffRole } from "@/lib/roles";
import { Container, HazardBar, Spinner } from "@/components/ui";
import { SoundToggle } from "@/components/fx/SoundToggle";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLang, useT } from "@/i18n";
import { useTx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";
import { isQuay, isQuayInner, QuayHost, QuayInner } from "@/lib/quay";
// khung "mở khoá huy hiệu" sau khi chơi – tải riêng, chỉ khi đã đăng nhập
const BadgeUnlockWatcher = lazy(() => import("@/badges/BadgeUnlock").then((m) => ({ default: m.BadgeUnlockWatcher })));

type NavItem = { to: string; label: string; icon: LucideIcon; end?: boolean };
/** Mục menu: một link, hoặc một nhóm – di chuột / tab vào thì xổ ra các link con (mỗi link con vẫn là trang riêng). */
type NavEntry = NavItem | { label: string; icon: LucideIcon; children: NavItem[] };

/** Menu theo lộ trình "học trước, chơi sau": Kiến thức (7 bài học cơ bản + học sâu từng chủ đề) → Luyện tập (xử lý tình huống, nhường
 * đường, sa hình) → Chơi (trò chơi, có tính điểm) → Thành tích (xếp hạng + Thi đấu – giáo viên / quản trị tới danh sách phòng
 * thi, học sinh tới trang vào phòng) → Minh bạch. Mỗi trang chỉ có MỘT chỗ trên menu (các tuyến Con đường đến trường chọn
 * ngay trong trang). */
function useNav(): NavEntry[] {
  const { profile } = useAuth();
  const { t } = useT();
  return [
    { to: "/", label: t("nav.home"), icon: House, end: true },
    {
      label: t("nav.knowledge"),
      icon: BookOpen,
      children: [
        { to: "/thoat-diem-mu", label: t("nav.escapeBlind"), icon: ScanEye },
        { to: "/kien-thuc", label: t("nav.basics"), icon: BookOpen },
        { to: "/chuyen-de/diem-mu", label: t("nav.blindSpot"), icon: EyeOff },
        { to: "/choi", label: t("nav.driverView"), icon: Truck },
        { to: "/goc-nhin-da-tinh-huong", label: t("nav.multiView"), icon: Layers },
        { to: "/chuyen-de/nhan-biet-xe", label: t("nav.vehicles"), icon: CarFront },
        { to: "/chuyen-de/cau-tao-xe", label: t("nav.anatomy"), icon: Bike },
        { to: "/chuyen-de/kiem-tra-xe", label: t("nav.check"), icon: Wrench },
        { to: "/chuyen-de/sac-pin-an-toan", label: t("nav.charging"), icon: BatteryCharging },
        { to: "/chuyen-de/mu-bao-hiem", label: t("nav.helmet"), icon: HardHat },
      ],
    },
    {
      label: t("nav.practice"),
      icon: TrafficCone,
      children: [
        { to: "/tinh-huong", label: t("nav.situations"), icon: TrafficCone },
        { to: "/nhuong-duong", label: t("nav.yield"), icon: Merge },
        { to: "/mo-phong-tinh-huong-giao-thong", label: t("nav.builder"), icon: Grid2x2 },
        { to: "/sa-hinh-a1", label: t("nav.sahinh"), icon: Signpost },
      ],
    },
    {
      label: t("nav.play"),
      icon: Gamepad2,
      children: [
        { to: "/choi-nhanh", label: t("nav.quick"), icon: Zap },
        { to: "/duong-den-truong", label: t("nav.road"), icon: School },
        { to: "/chuyen-de/nhan-biet-xe#ghep", label: t("nav.match"), icon: Puzzle },
      ],
    },
    {
      label: t("nav.achievements"),
      icon: Trophy,
      children: [
        { to: "/xep-hang", label: t("nav.leaderboard"), icon: Trophy },
        { to: "/huy-hieu", label: t("nav.badges"), icon: Award },
        {
          to: isStaffRole(profile?.role) ? "/giao-vien/phong" : "/thi",
          label: t("nav.contest"),
          icon: Swords,
        },
      ],
    },
    { to: "/hoat-dong", label: t("nav.activity"), icon: Newspaper },
    {
      label: t("nav.transparency"),
      icon: ShieldCheck,
      children: [
        { to: "/van-ban-luat", label: t("nav.laws"), icon: Scale },
        { to: "/minh-bach", label: t("nav.sources"), icon: ShieldCheck },
        { to: "/quyen-rieng-tu", label: t("nav.privacy"), icon: LockKeyhole },
        { to: "/dieu-khoan", label: t("nav.terms"), icon: FileText },
        { to: "/quyen-rieng-tu#xoa-du-lieu", label: t("nav.deleteData"), icon: Trash2 },
      ],
    },
  ];
}

const isGroup = (e: NavEntry): e is Extract<NavEntry, { children: NavItem[] }> => "children" in e;
/** Link có ?tham-số (ví dụ từng tuyến của Con đường đến trường) chỉ sáng khi tham số cũng khớp. */
/** Link có `?` / `#` chỉ sáng khi khớp cả phần đó; link thường không sáng khi đang ở một mục `#` có link riêng trên menu. */
const linkActive = (to: string, isActive: boolean, search: string, hash = "") =>
  isActive &&
  (to.includes("#") ? hash === to.slice(to.indexOf("#")) : !(hash && HASH_LINKS.has(to + hash))) &&
  (!to.includes("?") || search === to.slice(to.indexOf("?"), to.includes("#") ? to.indexOf("#") : undefined));
const HASH_LINKS = new Set(["/quyen-rieng-tu#xoa-du-lieu"]);

/** Nhóm trên thanh menu máy tính: di chuột hoặc tab vào → xổ danh sách link con. */
function NavGroup({ label, items }: { label: string; items: NavItem[] }) {
  const { pathname, search, hash } = useLocation();
  const active = items.some((i) => (i.end ? pathname === i.to : pathname === i.to || pathname.startsWith(`${i.to}/`)));
  return (
    <div className="group relative">
      <button
        type="button"
        aria-haspopup="true"
        className={`inline-flex min-h-11 items-center gap-0.5 whitespace-nowrap rounded-full px-2 text-[15px] font-bold 2xl:px-2.5 2xl:text-base ${active ? "bg-white text-ink" : "hover:bg-white/50"}`}
      >
        {label}
        <ChevronDown className="size-4 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden />
      </button>
      {/* pt-2: cầu nối để di chuột từ nút xuống danh sách không bị mất hover */}
      <div className="invisible absolute left-0 top-full z-50 pt-2 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <ul className="min-w-48 rounded-2xl border border-line bg-white p-2 shadow-[var(--shadow-pop)]">
          {items.map((n) => (
            <li key={n.to}>
              <NavLink
                to={n.to}
                end={n.end}
                // bỏ focus sau khi bấm – danh sách không còn mở (focus-within) khi đã sang trang mới
                onClick={(e) => e.currentTarget.blur()}
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-2 rounded-xl px-3 text-[15px] font-bold whitespace-nowrap ${linkActive(n.to, isActive, search, hash) ? "bg-primary text-ink" : "hover:bg-primary-soft"}`
                }
              >
                <n.icon className="size-5 shrink-0" aria-hidden />
                {n.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Logo() {
  const { t } = useT();
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2 rounded-lg font-extrabold" aria-label={t("nav.homeAria", { name: SITE.name })}>
      <img src="/logo-96.png" alt="" width={36} height={36} className="size-9" />
      {/* điện thoại: đúng 2 dòng "Giao Thông / Học Đường"; máy rất hẹp (< 340px) chỉ còn hình logo */}
      <span className="whitespace-nowrap text-sm leading-tight max-[339px]:hidden sm:text-lg sm:leading-none">
        {SITE.name.split(" ").slice(0, 2).join(" ")} <br className="sm:hidden" />
        {SITE.name.split(" ").slice(2).join(" ")}
      </span>
    </Link>
  );
}

function AccountButton() {
  const { user, profile, loading } = useAuth();
  const { t } = useT();
  if (isDemoMode)
    return (
      <span className="rounded-full bg-white/70 px-2.5 py-1.5 text-sm font-bold sm:px-3" title={t("acc.demoTitle")}>
        <span className="sm:hidden">{t("acc.demoShort")}</span>
        <span className="hidden sm:inline">{t("acc.demo")}</span>
      </span>
    );
  if (loading) return <span className="h-10 w-24" aria-hidden />;
  if (!user)
    return (
      <Link
        to="/dang-nhap"
        aria-label={t("acc.login")}
        className="inline-flex size-11 items-center justify-center gap-2 rounded-full bg-ink px-0 font-bold text-white hover:bg-[#121a2e] md:h-11 md:w-auto md:px-4"
      >
        <LogIn className="size-5" aria-hidden /> <span className="sr-only md:not-sr-only">{t("acc.login")}</span>
      </Link>
    );
  return (
    <Link
      to="/ho-so"
      className="inline-flex min-h-11 max-w-[5.5rem] items-center gap-1.5 rounded-full bg-white px-1.5 font-bold hover:bg-cream sm:max-w-44 sm:gap-2 sm:px-3 xl:max-w-36 2xl:max-w-44"
    >
      <UserRound className="size-5 shrink-0" aria-hidden />
      <span className="max-w-12 truncate text-sm sm:max-w-none sm:text-base">{profile?.display_name ?? t("acc.profile")}</span>
    </Link>
  );
}

export function Layout() {
  // Màn chơi toàn màn hình: /choi/<màn>, /goc-nhin-da-tinh-huong và các vai của chế độ lái (/choi/lai-xe/xe-may…);
  // trang chọn vai /choi/lai-xe và trang demo /choi/lai-xe/demo vẫn có thanh menu
  const level = useMatch("/choi/:levelId");
  const drive = useMatch("/choi/lai-xe/:role");
  const saLab = useMatch("/sa-hinh-a1/thu");
  const saExam = useMatch("/sa-hinh-a1/giam-khao");
  const saRoomHost = useMatch("/sa-hinh-a1/phong/:id/giam-khao");
  const saRoomPlayer = useMatch("/sa-hinh-a1/p/:id");
  const situation = useMatch("/tinh-huong/:id");
  const multiView = useMatch("/goc-nhin-da-tinh-huong");
  const inGame =
    (level !== null && level.params.levelId !== "lai-xe") ||
    (drive !== null && drive.params.role !== "demo") ||
    saLab !== null ||
    saExam !== null ||
    saRoomHost !== null ||
    saRoomPlayer !== null ||
    situation !== null ||
    multiView !== null;
  const { pathname, search, hash } = useLocation();

  const { user, profile, account, lockedNotice, dismissLockedNotice } = useAuth();
  const nav = useNav();
  const { t } = useT();
  const lang = useLang();
  useNoIndex(needsNoIndex(pathname, lang));
  const seo = useTx("seo");
  const seoRef = useRef(seo);
  seoRef.current = seo;
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = inGame ? "hidden" : "";
  }, [inGame]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Tiêu đề + mô tả mặc định theo đường dẫn; trang có nội dung riêng (bài học, điểm mù, tình huống) đặt lại trong
  // useEffect của trang – chạy sau useLayoutEffect này nên không bị ghi đè.
  useLayoutEffect(() => {
    setDocumentMeta(trMeta(STATIC_META[normPath(pathname)] ?? DEFAULT_META, seoRef.current));
  }, [pathname]);
  // từ điển seo của thứ tiếng đang chọn tải xong sau → dịch lại tiêu đề trang cố định (trang có tiêu đề riêng tự đặt lại)
  useEffect(() => {
    const m = STATIC_META[normPath(pathname)];
    if (m) setDocumentMeta(trMeta(m, seo));
  }, [seo]); // eslint-disable-line react-hooks/exhaustive-deps

  // Mỗi trang một địa chỉ chuẩn (canonical) để Google lập chỉ mục riêng, không gộp hết về trang chủ
  useEffect(() => {
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    // địa chỉ chuẩn kèm tiền tố thứ tiếng (/en/…): mỗi bản dịch là một trang riêng với máy tìm kiếm
    link.href = canonicalUrl(pathname, lang);
  }, [pathname, lang]);

  // Học sinh mới được cấp tài khoản: phải đổi mật khẩu + đặt biệt danh trước khi dùng web
  if (profile?.must_change_password && pathname !== "/doi-mat-khau" && pathname !== "/quyen-rieng-tu" && pathname !== "/dieu-khoan") {
    return <Navigate to="/doi-mat-khau" replace />;
  }

  // ?quay=1: trang mở lại trong điện thoại ảo 540×960 (iframe), bên trong ẩn menu và chân trang (lib/quay.tsx)
  if (isQuay(search)) {
    if (!isQuayInner()) return <QuayHost />;
    return (
      <QuayInner inGame={inGame}>
        <ScrollRestoration />
        <Suspense fallback={<Spinner label={t("common.loadingGame")} />}>
          <Outlet />
        </Suspense>
      </QuayInner>
    );
  }

  if (inGame) {
    return (
      <>
        <ScrollRestoration />
        <Suspense fallback={<Spinner label={t("common.loadingGame")} />}>
          <Outlet />
        </Suspense>
      </>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <ScrollRestoration />
      <a href="#main" className="sr-only z-50 rounded-lg bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {t("common.skip")}
      </a>
      <header className="no-print sticky top-0 z-40 bg-primary shadow-[0_2px_0_rgb(31_42_68/0.12)]">
        {/* Thanh đầu trang rộng hơn khung nội dung (max-w-6xl = 1152px chỉ chứa được logo + menu + nút khi ≥1360px) – tối đa 1536px */}
        <div className="relative mx-auto flex min-h-16 w-full max-w-[96rem] items-center justify-between gap-2 px-4 py-2 sm:gap-4">
          <Logo />
          <nav aria-label={t("nav.main")} className="hidden xl:block">
            <ul className="flex items-center gap-0.5">
              {nav.map((n) =>
                isGroup(n) ? (
                  <li key={n.label}>
                    <NavGroup label={n.label} items={n.children} />
                  </li>
                ) : (
                  // "Trang chủ": logo đã dẫn về trang chủ – ẩn trên thanh ngang khi màn hình chưa đủ rộng (≥1536px mới hiện)
                  <li key={n.to} className={n.to === "/" ? "max-2xl:hidden" : undefined}>
                    <NavLink
                      to={n.to}
                      end={n.end}
                      className={({ isActive }) =>
                        `inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-2 text-[15px] font-bold 2xl:px-2.5 2xl:text-base ${isActive ? "bg-white text-ink" : "hover:bg-white/50"}`
                      }
                    >
                      {n.label}
                    </NavLink>
                  </li>
                ),
              )}
            </ul>
          </nav>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <LanguageSwitcher />
            <SoundToggle />
            <AccountButton />
            <button
              type="button"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-ink hover:bg-cream focus-visible:outline-info xl:hidden"
              aria-label={menuOpen ? t("nav.close") : t("nav.open")}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
            </button>
          </div>
          {menuOpen && (
            <nav
              id="mobile-navigation"
              aria-label={t("nav.main")}
              className="absolute inset-x-4 top-full z-50 mt-2 rounded-2xl border border-line bg-white p-3 shadow-[var(--shadow-pop)] xl:hidden"
            >
              <div className="grid max-h-[calc(100dvh-6rem)] gap-3 overflow-y-auto">
                {nav
                  .reduce<{ label: string; items: NavItem[] }[]>((out, n) => {
                    // giữ thứ tự menu: link lẻ liền nhau gộp một khối không tiêu đề, mỗi nhóm một khối có tiêu đề
                    if (isGroup(n)) out.push({ label: n.label, items: n.children });
                    else if (out.length && !out[out.length - 1].label) out[out.length - 1].items.push(n);
                    else out.push({ label: "", items: [n] });
                    return out;
                  }, [])
                  .map((g, gi) => (
                    <section key={g.label || `chung-${gi}`} aria-label={g.label || t("nav.mainPages")}>
                      {g.label && <p className="mb-1 px-1 text-xs font-bold uppercase text-muted">{g.label}</p>}
                      <ul className="grid grid-cols-2 gap-2">
                        {g.items.map((n) => (
                          <li key={n.to}>
                            <NavLink
                              to={n.to}
                              end={n.end}
                              onClick={() => setMenuOpen(false)}
                              className={({ isActive }) =>
                                `flex min-h-12 items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${
                                  linkActive(n.to, isActive, search, hash) ? "bg-primary text-ink" : "bg-cream/70 text-ink hover:bg-primary-soft"
                                }`
                              }
                            >
                              <n.icon className="size-5 shrink-0" aria-hidden />
                              <span>{n.label}</span>
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
              </div>
            </nav>
          )}
        </div>
      </header>

      {account?.signed_in && !account.can_save && !isStaffRole(profile?.role) && pathname !== "/ho-so" && (
        <div className="no-print border-b-2 border-primary bg-primary-soft">
          <Container className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
            <span className="font-bold">{t("banner.notSaved")}</span>
            <Link to="/ho-so" className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">
              {t("banner.whatToDo")}
            </Link>
          </Container>
        </div>
      )}

      {lockedNotice && (
        <div role="alert" className="no-print border-b-2 border-danger bg-danger-soft">
          <Container className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
            <span>
              <Rich text={t("banner.locked", { reason: lockedNotice })} />
            </span>
            <button type="button" onClick={dismissLockedNotice} className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">
              {t("banner.understood")}
            </button>
          </Container>
        </div>
      )}

      <main id="main" className="flex-1">
        <Suspense key={pathname} fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>

      {user && !isDemoMode && (
        <Suspense fallback={null}>
          <BadgeUnlockWatcher />
        </Suspense>
      )}
      {/* Game 3D toàn màn hình: không kèm chân trang (trang chỉ có khung chơi) */}
      <Footer />
    </div>
  );
}

function Footer() {
  const { t } = useT();
  return (
    <footer className="no-print mt-16 bg-ink text-white">
      <HazardBar />
      <Container className="grid gap-8 py-10 md:grid-cols-3">
        <div>
          <p className="text-lg font-extrabold">{SITE.name}</p>
          <p className="mt-2 text-white/80">{t("site.tagline")}</p>
          <p className="mt-4 text-sm text-white/70">
            {t("site.owner")}. {t("site.notGov")}
          </p>
          <a
            href={SITE.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-white/10 px-4 font-bold hover:bg-white/20"
          >
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden fill="currentColor">
              <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07Z" />
            </svg>
            {t("footer.facebook")}
          </a>
        </div>
        <nav aria-label={t("footer.linksAria")}>
          <ul className="grid">
            <li>
              <Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/kien-thuc">
                {t("footer.explore")}
              </Link>
            </li>
            <li>
              <Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/tinh-huong">
                {t("footer.situations")}
              </Link>
            </li>
            <li>
              <Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/chung-nhan">
                {t("footer.myCerts")}
              </Link>
            </li>
            <li>
              <Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/tra-cuu">
                {t("footer.verify")}
              </Link>
            </li>
            <li>
              <Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/giao-vien">
                {t("footer.teachers")}
              </Link>
            </li>
            <li>
              <Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/hoat-dong">
                {t("nav.activity")}
              </Link>
            </li>
            <li>
              <Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/diem-nguy-hiem">
                {t("footer.hazards")}
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label={t("footer.infoAria")}>
          <ul className="grid">
            <li>
              <Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/quyen-rieng-tu">
                {t("nav.privacy")}
              </Link>
            </li>
            <li>
              <Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/dieu-khoan">
                {t("nav.terms")}
              </Link>
            </li>
            <li>
              <Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/hoi-dap">
                {t("footer.faq")}
              </Link>
            </li>
            <li>
              <Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/van-ban-luat">
                {t("nav.laws")}
              </Link>
            </li>
            <li>
              <Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/minh-bach">
                {t("footer.transparency")}
              </Link>
            </li>
            <li>
              <Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" to="/nguon">
                {t("footer.resources")}
              </Link>
            </li>
          </ul>
        </nav>
      </Container>
    </footer>
  );
}
