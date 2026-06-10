"use client";

import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:3000/api";

export default function LoginPage() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Existing backend auth API is Firebase-token based.
  // TODO: If backend supports email/password directly, wire it here.
  const payload = useMemo(() => {
    return {
      // We intentionally keep this as firebaseIdToken to match existing API.
      // For now, we map the UI to a placeholder token derived client-side.
      // This does NOT create a fake backend.
      // If you integrate real Firebase Auth, replace this with actual ID token from Firebase SDK.
      firebaseIdToken: btoa(unescape(encodeURIComponent(`${email}:${password}`))).slice(0, 140),
    };
  }, [email, password]);

  async function onLogin() {
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/firebase/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.message ?? `Login failed (${res.status})`);
      }

      const token = data?.accessToken as string | undefined;
      if (!token) throw new Error("No accessToken returned from API");

      localStorage.setItem("aasra_access_token", token);
      window.location.href = "/dashboard";
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Unknown error";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-0px)] w-full max-w-md flex-col px-4 py-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-primary/15 border border-primary/25">
            <span className="text-lg">🛡️</span>
          </div>
          <div>
            <div className="text-sm font-semibold text-text">AASRA</div>
            <div className="text-[11px] text-muted">Safe ride verification</div>
          </div>
        </div>
        <Badge variant="outline">MVP</Badge>
      </div>

      <div className="mt-6">
        <h1 className="text-2xl font-extrabold tracking-tight">Welcome back</h1>
        <p className="mt-2 text-sm text-muted">
          Sign in to request rides and access your Safety Center.
        </p>
      </div>

      <form
        className="mt-6 grid gap-4"
onSubmit={(e: React.FormEvent) => {
          e.preventDefault();
          void onLogin();
        }}
      >
        <div className="grid gap-2">
          <label className="text-xs font-semibold text-muted" htmlFor="email">
            Email
          </label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            inputMode="email"
          />
        </div>

        <div className="grid gap-2">
          <label className="text-xs font-semibold text-muted" htmlFor="password">
            Password
          </label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
          />
        </div>

        <Button type="submit" className="mt-1" disabled={loading || !email.trim() || !password.trim()}>
          {loading ? "Signing in..." : "Login"}
        </Button>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <div className="text-[11px] font-semibold text-muted">OR</div>
          <div className="h-px flex-1 bg-border" />
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setError("Google Sign-In is UI-only in this MVP. Connect Firebase Google Auth next.");
          }}
          disabled={loading}
        >
          <span className="mr-2">🟦</span> Continue with Google
        </Button>

        {error ? <div className="rounded-2xl border border-danger bg-card/40 p-3 text-sm text-danger">{error}</div> : null}

        <div className="flex items-center justify-between gap-3 pt-1">
          <a
            href="#"
            className="text-xs font-semibold text-muted hover:text-text"
            onClick={(e) => {
              e.preventDefault();
              setError("Forgot password is UI-only. Connect reset flow when backend supports it.");
            }}
          >
            Forgot password?
          </a>
          <a
            href="#"
            className="text-xs font-semibold text-primary hover:text-primary/90"
            onClick={(e) => {
              e.preventDefault();
              setError("Create account is UI-only. Connect registration when backend supports it.");
            }}
          >
            Create account
          </a>
        </div>
      </form>

      <div className="mt-auto pb-2 pt-6">
        <div className="rounded-3xl border border-border bg-card/30 p-4">
          <div className="text-xs font-semibold">Backend connection</div>
          <div className="mt-1 text-[11px] leading-relaxed text-muted">
            This screen calls the existing endpoint: <span className="text-text font-semibold">POST /api/auth/firebase/login</span>.
          </div>
          <div className="mt-2 text-[11px] leading-relaxed text-muted">
            TODO: Replace the placeholder token mapping with real Firebase Auth ID token.
          </div>
        </div>
      </div>
    </div>
  );
}

