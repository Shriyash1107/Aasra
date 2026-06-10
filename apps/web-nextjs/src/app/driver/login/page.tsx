"use client";

import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type LoginPayload = {
  phone?: string;
  email?: string;
  password: string;
};

export default function DriverLoginPage() {
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    const hasPhoneOrEmail = Boolean(phone.trim()) || Boolean(email.trim());
    return hasPhoneOrEmail && password.trim().length > 0;
  }, [phone, email, password]);

  async function onLogin() {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // TODO: Wire to existing auth API when driver auth endpoints are available.
      // Do not create fake backend endpoints.
      // Example placeholder comment only:
      // await apiFetch("/driver-auth/login", { method: "POST", body: JSON.stringify({ phone, email, password }) });

      // Temporary: client-side validation only (no fake token / no fake API call).
      if (!canSubmit) throw new Error("Enter phone or email and password.");

      setSuccess("Login request submitted. TODO: integrate driver auth endpoint.");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Driver login failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-0px)] w-full max-w-md flex-col px-4 py-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-primary/15 border border-primary/25">
            🚙
          </div>
          <div>
            <div className="text-sm font-semibold text-text">Driver Portal</div>
            <div className="text-[11px] text-muted">Login to start verifying</div>
          </div>
        </div>
        <Badge variant="outline">Driver</Badge>
      </div>

      <div className="mt-6">
        <h1 className="text-2xl font-extrabold tracking-tight">Driver Login</h1>
        <p className="mt-2 text-sm text-muted">Use phone or email, then password.</p>
      </div>

      <form
        className="mt-6 grid gap-4"
        onSubmit={(e: React.FormEvent) => {
          e.preventDefault();
          void onLogin();
        }}
      >
        <div className="grid gap-2">
          <label className="text-xs font-semibold text-muted" htmlFor="driver-phone">
            Phone Number
          </label>
          <Input
            id="driver-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1 555 123 4567"
            autoComplete="tel"
            inputMode="tel"
          />
        </div>

        <div className="grid gap-2">
          <label className="text-xs font-semibold text-muted" htmlFor="driver-email">
            Email
          </label>
          <Input
            id="driver-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="driver@example.com"
            autoComplete="email"
            inputMode="email"
          />
        </div>

        <div className="grid gap-2">
          <label className="text-xs font-semibold text-muted" htmlFor="driver-password">
            Password
          </label>
          <Input
            id="driver-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
          />
        </div>

        <Button type="submit" disabled={loading || !canSubmit} className="mt-1">
          {loading ? "Logging in…" : "Login"}
        </Button>

        {error ? (
          <div className="rounded-2xl border border-danger bg-card/40 p-3 text-sm text-danger">{error}</div>
        ) : null}

        {success ? (
          <div className="rounded-2xl border border-primary bg-card/40 p-3 text-sm text-primary">{success}</div>
        ) : null}

        <div className="flex items-center justify-between gap-3 pt-1">
          <a
            href="/driver/register"
            className="text-xs font-semibold text-primary hover:text-primary/90"
          >
            Create driver account
          </a>
          <a
            href="#"
            className="text-xs font-semibold text-muted hover:text-text"
            onClick={(e: React.MouseEvent) => {
              e.preventDefault();
              setError("Forgot password is TODO (backend endpoint not specified)." );
            }}
          >
            Forgot password?
          </a>
        </div>
      </form>

      <div className="mt-auto pb-2 pt-6">
        <div className="rounded-3xl border border-border bg-card/30 p-4">
          <div className="text-xs font-semibold">Backend integration</div>
          <div className="mt-1 text-[11px] leading-relaxed text-muted">
            TODO: Connect this UI to the driver authentication endpoints when available.
          </div>
        </div>
      </div>
    </div>
  );
}

