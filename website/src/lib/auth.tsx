import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { isDemoMode } from "./supabaseConfig";
import type { MySchool, Profile } from "./api";
import type { AccountStatus } from "./accountApi";

// Thư viện Supabase + hàm hồ sơ tải SAU khi trang đã vẽ (không nằm trong lượt tải đầu) – trang chủ hiện nhanh hơn trên
// điện thoại; trạng thái đăng nhập về ngay sau đó.
const deps = () => import("./authDeps");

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
      setProfile(null);
      setSchool(null);
      setAccount(null);
      return;
    }
    try {
      const p = await getMyProfile(u.id);
      // Tài khoản học sinh đã bị khoá (chuyển trường / hết năm học) → đăng xuất
      if (p?.archived_at) {
        await supabase.auth.signOut();
        setProfile(null);
        setSchool(null);
        return;
      }
      // SECURITY: tài khoản bị quản trị khoá (GĐ-E) → đăng xuất; máy chủ cũng đã chặn lưu điểm / xếp hạng / vào phòng bằng tài khoản này.
      if (p?.locked_at) {
        setLockedNotice(p.locked_reason || "Vi phạm quy định sử dụng.");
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
    } catch {
      setProfile(null);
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
        setSession(data.session);
        await loadProfile(data.session?.user ?? null);
        if (active) setLoading(false);
      });
      const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
        setSession(s);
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
