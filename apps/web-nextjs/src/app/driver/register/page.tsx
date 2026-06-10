"use client";

import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function DriverRegisterPage() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    if (!fullName.trim()) return false;
    if (!phone.trim()) return false;
    if (!email.trim()) return false;
    if (password.trim().length < 6) return false;
    if (confirmPassword !== password) return false;
    return true;
  }, [confirmPassword, email, fullName, phone, password]);

  async function onRegister() {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // TODO: Wire to existing backend driver registration when endpoint exists.
      // Do not create fake endpoints.
      // await apiFetch("/driver-auth/register", { method: "POST", body: JSON.stringify({ fullName, phone, email, password }) });

      if (!canSubmit) throw new Error("Please complete all fields correctly.");

      setSuccess("Registration request submitted. TODO: integrate driver registration endpoint.");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Driver registration failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-0px)] w-full max-w-md flex-col px-4 py-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-primary/15 border border-primary/25">🧑‍✈️</div>
          <div>
            <div className="text-sm font-semibold text-text">Driver Portal</div>
            <div className="text-[11px] text-muted">Register to start verification</div>
          </div>
        </div>
        <Badge variant="outline">Driver</Badge>
      </div>

      <div className="mt-6">
        <h1 className="text-2xl font-extrabold tracking-tight">Driver Registration</h1>
        <p className="mt-2 text-sm text-muted">Create your driver account.</p>
      </div>

      <form
        className="mt-6 grid gap-4"
onSubmit={(e: React.FormEvent) => {
          e.preventDefault();
          void onRegister();
        }}
      >
        <div className="grid gap-2">
          <label className="text-xs font-semibold text-muted" htmlFor="driver-fullName">
            Full Name
          </label>
          <Input
            id="driver-fullName"
            value={fullName}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFullName(e.target.value)}
            placeholder="John Doe"
            autoComplete="name"
          />
        </div>

        <div className="grid gap-2">
          <label className="text-xs font-semibold text-muted" htmlFor="driver-phone">
            Phone Number
          </label>
          <Input
            id="driver-phone"
            type="tel"
            value={phone}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhone(e.target.value)}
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
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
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
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            autoComplete="new-password"
          />
        </div>

        <div className="grid gap-2">
          <label className="text-xs font-semibold text-muted" htmlFor="driver-confirmPassword">
            Confirm Password
          </label>
          <Input
            id="driver-confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter password"
            autoComplete="new-password"
          />
        </div>

        <Button type="submit" disabled={loading || !canSubmit} className="mt-1">
          {loading ? "Creating…" : "Register"}
        </Button>

        {error ? <div className="rounded-2xl border border-danger bg-card/40 p-3 text-sm text-danger">{error}</div> : null}
        {success ? <div className="rounded-2xl border border-primary bg-card/40 p-3 text-sm text-primary">{success}</div> : null}

        <div className="flex items-center justify-between gap-3 pt-1">
          <a href="/driver/login" className="text-xs font-semibold text-primary hover:text-primary/90">
            Back to login
          </a>
          <a
            href="#"
            className="text-xs font-semibold text-muted hover:text-text"
            onClick={(e: React.MouseEvent) => {
              e.preventDefault();
              setError("TODO: Add verification/requirements info when backend provides it.");
            }}
          >
            What’s next?
          </a>
        </div>
      </form>

      <div className="mt-auto pb-2 pt-6">
        <div className="rounded-3xl border border-border bg-card/30 p-4">
          <div className="text-xs font-semibold">Backend integration</div>
          <div className="mt-1 text-[11px] leading-relaxed text-muted">
            TODO: Connect this UI to the driver registration endpoint when available.
          </div>
        </div>
      </div>
    </div>
  );
}

