import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { getMyProfile, getMySchool, type MySchool, type Profile } from "./api";

interface AuthState {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  /** Trường của người dùng (tên kèm tỉnh, logo, liên hệ). */
  school: MySchool | null;
  /** "THCS Nguyễn Du · Nghệ An" – dùng cho chứng nhận, hồ sơ. */
  schoolName: string | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [school, setSchool] = useState<MySchool | null>(null);
  const [loading, setLoading] = useState(supabase !== null);

  const user = session?.user ?? null;

  const loadProfile = useCallback(async (u: User | null) => {
    if (!u || !supabase) {
      setProfile(null);
      setSchool(null);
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
      const s = p?.school_id ? await getMySchool(p.school_id) : null;
      setProfile(p);
      setSchool(s);
    } catch {
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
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
    return () => {
      active = false;
      sub.subscription.unsubscribe();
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
      refreshProfile: () => loadProfile(user),
      signOut: async () => {
        await supabase?.auth.signOut();
        setProfile(null);
        setSchool(null);
      },
    }),
    [session, user, profile, school, loading, loadProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth phải nằm trong AuthProvider");
  return ctx;
}
