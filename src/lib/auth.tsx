import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User as SupabaseAuthUser, Session } from "@supabase/supabase-js";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type { User, UserRole } from "@/types";

import { DEMO_USERS } from "@/lib/users";
export { DEMO_USERS };

interface AuthContextValue {
  session: Session | null;
  supabaseUser: SupabaseAuthUser | null;
  user: User;
  role: UserRole;
  isAuthenticated: boolean;
  isLoading: boolean;
  signInWithEmail: (
    email: string,
    password: string,
  ) => Promise<{ error: Error | null; role?: UserRole }>;
  signInWithGoogle: () => Promise<{ error: Error | null; data?: any }>;
  signUpWithEmail: (
    email: string,
    password: string,
    name: string,
    role: UserRole,
  ) => Promise<{ error: Error | null }>;
  signInWithDemoRole: (role: UserRole) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = "qpilot_active_role";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<SupabaseAuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeRole, setActiveRole] = useState<UserRole>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(STORAGE_KEY) as UserRole | null;
      if (stored && DEMO_USERS[stored]) return stored;
    }
    return "TM";
  });
  const [liveProfile, setLiveProfile] = useState<User | null>(null);

  // Fetch or upsert profile from Supabase if an auth session exists
  const syncProfile = useCallback(async (sbUser: SupabaseAuthUser) => {
    try {
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", sbUser.id)
        .maybeSingle();

      if (profile && !error) {
        const mappedUser: User = {
          id: profile.id,
          name: profile.name,
          role: profile.role as UserRole,
          roleLabel: profile.role_label,
          email: profile.email,
          territory: profile.territory ?? "Unassigned",
          reportingManager: profile.reporting_manager ?? "Manager",
          currentCampaignId: profile.current_campaign_id ?? "cardiocare-a",
          initials: profile.initials ?? profile.name.slice(0, 2).toUpperCase(),
        };
        setLiveProfile(mappedUser);
        setActiveRole(mappedUser.role);
        return;
      }

      // Upsert default profile for newly registered user
      const userMeta = sbUser.user_metadata as Record<string, any> | undefined;
      const defaultRole = (userMeta?.['role'] as UserRole) || "TM";
      const name =
        userMeta?.['full_name'] ||
        userMeta?.['name'] ||
        sbUser.email?.split("@")[0] ||
        "User";
      const roleLabel = DEMO_USERS[defaultRole]?.roleLabel || "Territory Manager";
      const initials =
        name
          .split(" ")
          .map((part: string) => part[0])
          .join("")
          .slice(0, 2)
          .toUpperCase() || "QP";

      await supabase.from("profiles").upsert({
        id: sbUser.id,
        email: sbUser.email,
        name,
        role: defaultRole,
        role_label: roleLabel,
        territory: "Field Territory",
        reporting_manager: "Manager",
        current_campaign_id: "cardiocare-a",
        initials,
      });

      const fallback: User = {
        id: sbUser.id,
        name,
        role: defaultRole,
        roleLabel,
        email: sbUser.email || "",
        territory: "Field Territory",
        reportingManager: "Manager",
        currentCampaignId: "cardiocare-a",
        initials,
      };
      setLiveProfile(fallback);
      setActiveRole(defaultRole);
    } catch (err) {
      console.warn("Failed to sync profile from Supabase:", err);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setIsLoading(false);
      return;
    }

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setSupabaseUser(session?.user ?? null);
      if (session?.user) {
        syncProfile(session.user).finally(() => setIsLoading(false));
      } else {
        setIsLoading(false);
      }
    });

    // Listen for auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setSupabaseUser(session?.user ?? null);
      if (session?.user) {
        syncProfile(session.user);
      } else {
        setLiveProfile(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [syncProfile]);

  const signInWithDemoRole = useCallback(
    (role: UserRole) => {
      setActiveRole(role);
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, role);
      }
      setLiveProfile((prev) => {
        if (!prev && !supabaseUser) return null;
        const meta = supabaseUser?.user_metadata as Record<string, any> | undefined;
        const currentName =
          prev?.name ||
          meta?.['full_name'] ||
          meta?.['name'] ||
          supabaseUser?.email?.split("@")[0] ||
          DEMO_USERS[role]?.name ||
          "User";
        const currentEmail = prev?.email || supabaseUser?.email || DEMO_USERS[role]?.email || "";
        const roleLabel = DEMO_USERS[role]?.roleLabel || role;
        const initials =
          currentName
            .split(" ")
            .map((part: string) => part[0])
            .join("")
            .slice(0, 2)
            .toUpperCase() || "QP";

        return {
          id: prev?.id || supabaseUser?.id || "user",
          name: currentName,
          role,
          roleLabel,
          email: currentEmail,
          territory: prev?.territory || "Field Territory",
          reportingManager: prev?.reportingManager || "Manager",
          currentCampaignId: prev?.currentCampaignId || "cardiocare-a",
          initials,
        };
      });
    },
    [supabaseUser],
  );

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<{ error: Error | null; role?: UserRole }> => {
      // 1. Attempt Supabase Auth login
      try {
        if (isSupabaseConfigured()) {
          const { data, error } = await supabase.auth.signInWithPassword({ email, password });
          if (!error && data.session && data.user) {
            setSession(data.session);
            setSupabaseUser(data.user);
            await syncProfile(data.user);
            const userMeta = data.user.user_metadata as Record<string, any> | undefined;
            const role = (userMeta?.role as UserRole) || "TM";
            return { error: null, role };
          }
        }
      } catch (err: any) {
        console.warn("Supabase auth attempt error:", err);
      }

      // 2. Role-specific test credentials match (password: 279880)
      const normalizedEmail = email.trim().toLowerCase();
      if (password === "279880") {
        let matchedRole: UserRole | null = null;
        if (
          normalizedEmail === "tm@quantae.ai" ||
          normalizedEmail === "tm.manager@quantae.ai" ||
          normalizedEmail === "tm@qpilot.ai"
        ) {
          matchedRole = "TM";
        } else if (
          normalizedEmail === "mm@quantae.ai" ||
          normalizedEmail === "marketing.lead@quantae.ai" ||
          normalizedEmail === "marketing@quantae.ai" ||
          normalizedEmail === "mm@qpilot.ai"
        ) {
          matchedRole = "MM";
        } else if (
          normalizedEmail === "sm@quantae.ai" ||
          normalizedEmail === "sales.director@quantae.ai" ||
          normalizedEmail === "sales@quantae.ai" ||
          normalizedEmail === "sm@qpilot.ai"
        ) {
          matchedRole = "SM";
        } else if (
          normalizedEmail === "admin@quantae.ai" ||
          normalizedEmail === "superadmin@quantae.ai" ||
          normalizedEmail === "admin@qpilot.ai"
        ) {
          matchedRole = "ADMIN";
        }

        if (matchedRole) {
          signInWithDemoRole(matchedRole);
          return { error: null, role: matchedRole };
        }
      }

      return { error: new Error("Invalid login credentials. Please check your email and password.") };
    },
    [syncProfile, signInWithDemoRole],
  );

  const signInWithGoogle = useCallback(async () => {
    try {
      if (!isSupabaseConfigured()) {
        throw new Error("Supabase is not configured.");
      }
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
        },
      });
      if (error) return { error };
      return { data, error: null };
    } catch (err: any) {
      return { error: err };
    }
  }, []);

  const signUpWithEmail = useCallback(
    async (email: string, password: string, name: string, role: UserRole) => {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name, role },
          },
        });
        if (error) return { error };
        if (data.user) {
          setSupabaseUser(data.user);
          await syncProfile(data.user);
        }
        return { error: null };
      } catch (err: any) {
        return { error: err };
      }
    },
    [syncProfile],
  );

  const signOut = useCallback(async () => {
    try {
      if (isSupabaseConfigured() && session) {
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.warn("Sign out error:", err);
    } finally {
      setSession(null);
      setSupabaseUser(null);
      setLiveProfile(null);
      signInWithDemoRole("TM");
    }
  }, [session, signInWithDemoRole]);

  const user = useMemo(() => {
    if (liveProfile) return liveProfile;
    return DEMO_USERS[activeRole] || DEMO_USERS.TM;
  }, [liveProfile, activeRole]);

  const value = useMemo(
    () => ({
      session,
      supabaseUser,
      user,
      role: user.role,
      isAuthenticated: Boolean(session || activeRole),
      isLoading,
      signInWithEmail,
      signInWithGoogle,
      signUpWithEmail,
      signInWithDemoRole,
      signOut,
    }),
    [
      session,
      supabaseUser,
      user,
      isLoading,
      activeRole,
      signInWithEmail,
      signInWithGoogle,
      signUpWithEmail,
      signInWithDemoRole,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
