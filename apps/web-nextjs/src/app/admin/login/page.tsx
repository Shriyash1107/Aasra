"use client";

import { useEffect, useState } from "react";

import { ApiError, apiFetch } from "../../../lib/api";

import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";

type LoginState = "idle" | "loading" | "error" | "success";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setLoading(true);
    setError(null);

    try {
      // TODO: replace with real admin authentication endpoint once available.
      // const res = await apiFetch<{ access_token: string }>("/admin/login", {
      //   method: "POST",
      //   body: JSON.stringify({ email, password }),
      // });
      // localStorage.setItem("aasra_access_token", res.access_token);

      setError(null);
    } catch (e: unknown) {
      if (e instanceof ApiError) setError(e.message);
      else if (e instanceof Error) setError(e.message);
      else setError("Failed to login");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-10 pt-8">
      <header>
        <div className="text-sm font-semibold text-text">Admin Login</div>
        <div className="mt-1 text-[11px] text-muted">Sign in to manage the platform</div>
      </header>

      <section className="mt-6 rounded-3xl border border-border bg-card/40 p-4">
        <div className="space-y-3">
          <div>
            <div className="text-[11px] text-muted">Email</div>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@aasra.com"
              disabled={loading}
            />
          </div>

          <div>
            <div className="text-[11px] text-muted">Password</div>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={loading}
            />
          </div>

          {error ? (
            <div className="rounded-2xl border border-danger bg-card/40 p-3 text-sm text-danger">{error}</div>
          ) : null}

          <Button className="w-full rounded-2xl" disabled={loading || !email || !password} onClick={() => void submit()}>
            {loading ? "Logging in…" : "Login"}
          </Button>

          <div className="text-center text-[11px] text-muted">
            TODO: backend admin auth integration.
          </div>
        </div>
      </section>
    </div>
  );
}

