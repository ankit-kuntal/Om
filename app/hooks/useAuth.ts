import { useEffect, useState } from "react";
import { apiUrl } from "~/utils/api";
import { authClient } from "~/lib/auth.client";
import { useNavigate } from "react-router";
import { normalizeAuthUser } from "~/schemas/auth";

interface AuthUser {
  id: string;
  email?: string | null;
  name?: string | null;
  image?: string | null;
}

interface UseAuthResult {
  user: AuthUser | null;
  isLoading: boolean;
  isSigningIn: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

export function useAuth(): UseAuthResult {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    const extractUser = (data: unknown): AuthUser | null => {
      const u = normalizeAuthUser(data);
      return u ? { id: u.id, email: u.email ?? null, name: u.name ?? null, image: u.image ?? null } : null;
    };

    const fetchRestSession = async (): Promise<AuthUser | null | undefined> => {
      try {
        const sessionUrl = apiUrl("/api/auth/session", false, true);
        const res = await fetch(sessionUrl, {
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-cache",
            Accept: "application/json",
          },
        });
        if (res.ok) {
          const json = await res.json();
          return extractUser(json);
        }
        if (res.status === 404) return null;
        return undefined;
      } catch {
        return undefined;
      }
    };

    const fetchClientSession = async (): Promise<AuthUser | null | undefined> => {
      try {
        const result = await authClient.getSession?.();
        return extractUser(result);
      } catch {
        return undefined;
      }
    };

    const reconcileAndSet = (a: AuthUser | null | undefined, b: AuthUser | null | undefined) => {
      if (!isMounted) return;
      const next = a || b || (a === null && b === null ? null : user);
      if (next?.id !== user?.id || !!next !== !!user) {
        setUser(next ?? null);
      }
    };

    const initialCheck = async () => {
      const [a, b] = await Promise.all([fetchRestSession(), fetchClientSession()]);
      reconcileAndSet(a, b);
      if (isMounted) setIsLoading(false);
    };

    // IMPORTANT: window access is safe here because useEffect only runs on the client.
    // Accessing window.location during render (outside useEffect) crashes SSR and
    // corrupts the React dispatcher — causing "Cannot read properties of null (reading 'useMemo')"
    // in Radix UI components like DropdownMenu.
    const urlParams = new URLSearchParams(window.location.search);
    const hasOAuthParams = urlParams.has("code") || urlParams.has("state") || urlParams.has("error");

    if (hasOAuthParams) {
      let attempts = 0;
      const checkWithRetry = async () => {
        attempts++;
        const [a, b] = await Promise.all([fetchRestSession(), fetchClientSession()]);
        reconcileAndSet(a, b);
        if (attempts < 5) {
          setTimeout(checkWithRetry, 800);
        }
      };
      setTimeout(checkWithRetry, 400);
      // Clean up OAuth params from URL after processing
      setTimeout(() => {
        const url = new URL(window.location.href);
        if (url.origin === window.location.origin) {
          url.searchParams.delete("code");
          url.searchParams.delete("state");
          url.searchParams.delete("error");
          window.history.replaceState({}, "", url.pathname + url.search + url.hash);
        }
      }, 5000);
      initialCheck();
    } else {
      initialCheck();
    }

    const handleFocus = () => {
      if (!isMounted) return;
      Promise.all([fetchRestSession(), fetchClientSession()]).then(([a, b]) => reconcileAndSet(a, b));
    };

    const handleVisibilityChange = () => {
      if (!isMounted || document.hidden) return;
      setTimeout(() => {
        Promise.all([fetchRestSession(), fetchClientSession()]).then(([a, b]) => reconcileAndSet(a, b));
      }, 150);
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    let unsubscribe: (() => void) | undefined;
    if ("onAuthStateChange" in authClient && typeof authClient.onAuthStateChange === "function") {
      unsubscribe = authClient.onAuthStateChange((event: unknown) => {
        if (!isMounted) return;
        const nextUser = extractUser(event);
        if (typeof nextUser !== "undefined") setUser(nextUser);
      });
    }

    return () => {
      isMounted = false;
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, [user]);

  const signInWithGoogle = async () => {
    setIsSigningIn(true);
    try {
      if (authClient.signIn) {
        await authClient.signIn.social({
          provider: "google",
          callbackURL: "/projects",
        });
      }
    } catch (error) {
      console.error("Sign in error:", error);
    } finally {
      setIsSigningIn(false);
    }
  };

  const signOut = async () => {
    try {
      if (authClient.signOut) {
        await authClient.signOut();
        setUser(null);
      }
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  return { user, isLoading, isSigningIn, signInWithGoogle, signOut };
}
