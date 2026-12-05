import { createContext, use, useCallback, useEffect, useMemo, useState } from "react";
import { BRAND } from "@/demo/brand";

export type Role = "client" | "agency";

export type CurrentUser = {
  id: string;
  email: string;
  role: Role;
  displayName: string | null;
  /** Always true here: this build has no real accounts. */
  isDemo: boolean;
};

type AuthState = { status: "signed-out" } | { status: "signed-in"; user: CurrentUser };

type AuthContextValue = {
  state: AuthState;
  /** Accepts any credentials. There is nothing behind it to protect. */
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  role: Role;
  setRole: (role: Role) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const SESSION_KEY = "hm-demo-session";
const ROLE_KEY = "hm-demo-role";

function readStored<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  if (typeof window === "undefined") return fallback;
  const v = window.localStorage.getItem(key);
  return allowed.includes(v as T) ? (v as T) : fallback;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<Role>(() => readStored(ROLE_KEY, ["client", "agency"] as const, "agency"));
  const [signedIn, setSignedIn] = useState<boolean>(
    () => typeof window !== "undefined" && window.localStorage.getItem(SESSION_KEY) === "1",
  );
  const [email, setEmail] = useState<string>(
    () => (typeof window !== "undefined" && window.localStorage.getItem(`${SESSION_KEY}-email`)) || BRAND.contactEmail,
  );

  useEffect(() => {
    window.localStorage.setItem(ROLE_KEY, role);
  }, [role]);

  const signIn = useCallback(async (enteredEmail: string, _password: string) => {
    // Any email and password are accepted: this is a demo with no data to protect.
    const clean = enteredEmail.trim() || BRAND.contactEmail;
    window.localStorage.setItem(SESSION_KEY, "1");
    window.localStorage.setItem(`${SESSION_KEY}-email`, clean);
    setEmail(clean);
    setSignedIn(true);
    return {};
  }, []);

  const signOut = useCallback(async () => {
    window.localStorage.removeItem(SESSION_KEY);
    window.localStorage.removeItem(`${SESSION_KEY}-email`);
    setSignedIn(false);
  }, []);

  const setRole = useCallback((next: Role) => setRoleState(next), []);

  const state: AuthState = useMemo(
    () =>
      signedIn
        ? {
            status: "signed-in",
            user: {
              id: "demo",
              email,
              role,
              displayName: role === "agency" ? `${BRAND.name} (agency)` : BRAND.contactName,
              isDemo: true,
            },
          }
        : { status: "signed-out" },
    [signedIn, email, role],
  );

  const value = useMemo(() => ({ state, signIn, signOut, role, setRole }), [state, signIn, signOut, role, setRole]);
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const ctx = use(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

/** For components that only render inside the signed-in app. */
export function useCurrentUser(): CurrentUser {
  const { state } = useAuth();
  if (state.status !== "signed-in") throw new Error("useCurrentUser needs a signed-in user");
  return state.user;
}
