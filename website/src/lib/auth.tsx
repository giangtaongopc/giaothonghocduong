import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { isDemoMode } from "./supabaseConfig";
import type { MySchool, Profile } from "./api";
import type { AccountStatus } from "./accountApi";

// Thư viện Supabase + hàm hồ sơ không nằm trong lượt tải đầu (trang chủ hiện nhanh hơn trên điện thoại) nhưng bắt đầu tải
// ngay khi mở web, song song với việc vẽ trang.
let pending: Promise<typeof import("./authDeps")> | null = null;
const deps = () => (pending ??= import("./authDeps"));
if (!isDemoMode) void deps();

// Hồ sơ lần trước lưu trong trình duyệt: mở web lại thì hiện ngay (không chờ máy chủ), rồi cập nhật ngầm.
// Chỉ phục vụ giao diện – quyền thật do máy chủ kiểm (RLS / hàm security definer).
const CACHE_KEY = "tdm-auth-profile";
interface Cached {
  uid: string;
  profile: Profile;
  school: MySchool | null;
  account: AccountStatus | null;
}
function readCache(uid: string): Cached | null {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null") as Cached | null;
    return c?.uid === uid && c.profile ? c : null;
  } catch {
    return null;
  }
}
function writeCache(c: Cached | null) {
  try {
    if (c) localStorage.setItem(CACHE_KEY, JSON.stringify(c));
    else localStorage.removeItem(CACHE_KEY);
  } catch {
    // trình duyệt chặn bộ nhớ → lần sau chờ máy chủ như cũ
  }
}

interface AuthState {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  /** Trường của người dùng (tên kèm tỉnh, logo, liên hệ). */
  school: MySchool | null;
  /** "THCS Nguyễn Du · Nghệ An" – dùng cho chứng nhận, hồ sơ. */
  schoolName: string | null;
  loading: boolean;
  /** GĐ-A: trạng thái "được lưu điểm" (máy chủ tính). null: chưa đăng nhập / máy chủ chưa cập nhật. */
  account: AccountStatus | null;
  /** GĐ-E: tài khoản vừa bị quản trị khoá → đã đăng xuất; hiện lý do một lần. */
  lockedNotice: string | null;
  dismissLockedNotice: () => void;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [school, setSchool] = useState<MySchool | null>(null);
  const [account, setAccount] = useState<AccountStatus | null>(null);
  const [loading, setLoading] = useState(!isDemoMode);
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);

  const user = session?.user ?? null;

  const loadProfile = useCallback(async (u: User | null) => {
    const { supabase, getMyProfile, getMySchool, myAccountStatus } = await deps();
    if (!u || !supabase) {
      writeCache(null);
      setProfile(null);
      setSchool(null);
      setAccount(null);
      return;
    }
    try {
      const p = await getMyProfile(u.id);
      // Tài khoản học sinh đã bị khoá (chuyển trường / hết năm học) → đăng xuất
      if (p?.archived_at) {
        writeCache(null);
        await supabase.auth.signOut();
        setProfile(null);
        setSchool(null);
        return;
      }
      // SECURITY: tài khoản bị quản trị khoá (GĐ-E) → đăng xuất; máy chủ cũng đã chặn lưu điểm / xếp hạng / vào phòng bằng tài khoản này.
      if (p?.locked_at) {
        setLockedNotice(p.locked_reason || "Vi phạm quy định sử dụng.");
        writeCache(null);
        await supabase.auth.signOut();
        setProfile(null);
        setSchool(null);
        setAccount(null);
        return;
      }
      const [s, a] = await Promise.all([p?.school_id ? getMySchool(p.school_id) : Promise.resolve(null), myAccountStatus().catch(() => null)]);
      setProfile(p);
      setSchool(s);
      setAccount(a);
      writeCache(p ? { uid: u.id, profile: p, school: s, account: a } : null);
    } catch {
      // mạng lỗi: còn hồ sơ lần trước thì giữ, không thì coi như chưa có hồ sơ
      if (!readCache(u.id)) setProfile(null);
    }
  }, []);

  useEffect(() => {
    if (isDemoMode) return;
    let active = true;
    let unsubscribe = () => {};
    void deps().then(({ supabase }) => {
      if (!active || !supabase) return;
      supabase.auth.getSession().then(async ({ data }) => {
        if (!active) return;
        const u = data.session?.user ?? null;
        setSession(data.session);
        const c = u && readCache(u.id);
        if (c) {
          setProfile(c.profile);
          setSchool(c.school);
          setAccount(c.account);
          setLoading(false);
        }
        await loadProfile(u);
        if (active) setLoading(false);
      });
      const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
        setSession(s);
        // Phiên ban đầu đã do getSession() lo; làm mới token không đổi người dùng → khỏi tải lại hồ sơ (trước đây tải trùng)
        if (event === "INITIAL_SESSION" || event === "TOKEN_REFRESHED") return;
        // Không await trong callback (tránh deadlock của supabase-js) – tải hồ sơ ở lượt sau.
        setTimeout(() => void loadProfile(s?.user ?? null), 0);
      });
      unsubscribe = () => sub.subscription.unsubscribe();
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [loadProfile]);

  const value = useMemo<AuthState>(
    () => ({
      session,
      user,
      profile,
      school,
      schoolName: school?.label ?? null,
      loading,
      account,
      lockedNotice,
      dismissLockedNotice: () => setLockedNotice(null),
      refreshProfile: () => loadProfile(user),
      signOut: async () => {
        writeCache(null);
        await (await deps()).supabase?.auth.signOut();
        setProfile(null);
        setSchool(null);
        setAccount(null);
      },
    }),
    [session, user, profile, school, loading, account, lockedNotice, loadProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth phải nằm trong AuthProvider");
  return ctx;
}
