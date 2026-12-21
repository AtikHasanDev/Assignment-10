"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { toast } from "sonner";
import { authClient } from "@/lib/auth/client";
import { createProtectedApi } from "@/lib/api";
import { afterLogin, dashboard, routeDecision } from "@/lib/auth/routes";

type SessionState = ReturnType<typeof authClient.useSession>;
type AuthState = {
  user: NonNullable<SessionState["data"]>["user"] | null;
  pending: boolean;
  refresh: SessionState["refetch"];
  logout: () => Promise<void>;
  api: ReturnType<typeof createProtectedApi>;
};

const AuthContext = createContext<AuthState | null>(null);

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth requires AuthProvider");
  return value;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const session = authClient.useSession();
  // A new session gets a new query cache and JWT, including after cross-tab logout.
  return (
    <SessionScope key={session.data?.session.id ?? "guest"} session={session}>
      {children}
    </SessionScope>
  );
}

function SessionScope({ children, session }: { children: React.ReactNode; session: SessionState }) {
  const [queries] = useState(() => new QueryClient({
    queryCache: new QueryCache({
      onError: (_, query) => {
        const resource = String(query.queryKey[0]);
        const names: Record<string, string> = {
          order: "payment status", orders: "orders", "operator-orders": "batch orders",
          batches: "harvest batches", dashboard: "dashboard figures", payments: "payments",
          "admin-users": "users", crops: "crops", districts: "districts",
        };
        const name = names[resource] ?? "data";
        toast.error("Couldn’t " + (query.state.data ? "refresh " : "load ") + name + ". Please try again.",
          { id: "query-" + resource });
      },
    }),
    defaultOptions: { queries: { staleTime: 30_000, retry: false } },
  }));
  const [api] = useState(() => createProtectedApi(() => { void session.refetch(); }));
  const path = usePathname();
  const router = useRouter();
  const user = session.data?.user ?? null;
  const role = user ? user.role ?? "user" : undefined;
  const decision = routeDecision(path, role, user?.isVerified === true);
  const blocked = decision !== "allow";
  const unavailable = !!session.error && session.error.status !== 401;
  const waiting = session.isPending || unavailable;

  useEffect(() => {
    if (waiting || !blocked) return;
    if (decision === "login") {
      const target = path + window.location.search + window.location.hash;
      router.replace("/login?returnTo=" + encodeURIComponent(target));
    } else if (role) {
      const target = new URLSearchParams(window.location.search).get("returnTo");
      router.replace(decision === "signed-in" ? afterLogin(target, role) : dashboard(role));
    }
  }, [blocked, decision, path, role, router, waiting]);

  useEffect(() => {
    if (session.isPending) return;
    const url = new URL(window.location.href);
    const result = url.searchParams.get("googleLogin");
    if (!result) return;
    url.searchParams.delete("googleLogin");
    window.history.replaceState(window.history.state, "", url.href);
    if (result === "complete" && user) toast.success("Signed in with Google.", { id: "google-login" });
    if (result === "failed" && !user) toast.error("Google sign-in didn’t finish. Please try again.", { id: "google-login" });
  }, [session.isPending, user]);

  async function logout() {
    try {
      const result = await authClient.signOut();
      if (result.error) throw result.error;
      queries.clear();
      toast.success("Signed out");
      router.replace("/");
    } catch {
      toast.error("Could not sign out. Please try again.");
    }
  }

  useEffect(() => {
    if (blocked && unavailable) toast.error("Couldn’t check your session. Try again.", { id: "session" });
  }, [blocked, unavailable]);

  if (blocked && unavailable) {
    return (
      <main className="grid min-h-dvh place-content-center gap-4 text-center">
        <p role="alert">We couldn’t check your session.</p>
        <button className="underline" onClick={() => void session.refetch()}>Try again</button>
      </main>
    );
  }

  if (blocked) return (
    <main className="grid min-h-dvh place-items-center" role="status">
      {waiting ? "Checking your session…" : "Redirecting…"}
    </main>
  );

  return (
    <QueryClientProvider client={queries}>
      <AuthContext.Provider value={{ user, pending: session.isPending, refresh: session.refetch, logout, api }}>
        {children}
      </AuthContext.Provider>
    </QueryClientProvider>
  );
}
