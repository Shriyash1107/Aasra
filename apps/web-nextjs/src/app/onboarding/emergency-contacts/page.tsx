"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";
import type { ApiError } from "@/lib/api";

function phoneError(v: string) {
  const p = v.trim();
  if (!p) return "Phone is required";
  if (!/^\d{10,15}$/.test(p)) return "Enter a valid phone (10–15 digits)";
  return null;
}

function nameError(v: string) {
  const n = v.trim();
  if (!n) return "Name is required";
  if (n.length < 2) return "Name is too short";
  return null;
}

export default function EmergencyContactsOnboardingPage() {
  const [c1Name, setC1Name] = useState("");
  const [c1Phone, setC1Phone] = useState("");

  const [c2Name, setC2Name] = useState("");
  const [c2Phone, setC2Phone] = useState("");

  const [c3Name, setC3Name] = useState("");
  const [c3Phone, setC3Phone] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const e1n = useMemo(() => nameError(c1Name), [c1Name]);
  const e1p = useMemo(() => phoneError(c1Phone), [c1Phone]);

  const e2n = useMemo(() => nameError(c2Name), [c2Name]);
  const e2p = useMemo(() => phoneError(c2Phone), [c2Phone]);

  const e3n = useMemo(() => nameError(c3Name), [c3Name]);
  const e3p = useMemo(() => phoneError(c3Phone), [c3Phone]);

  const canSave = !e1n && !e1p && !e2n && !e2p && !e3n && !e3p;

  async function onSave() {
    setError(null);
    setSuccess(null);

    if (!canSave) {
      setError("Please fill all contacts with valid values.");
      return;
    }

    setLoading(true);
    try {
      // Backend enforces exactly 3 contacts.
      // TODO: Align payload keys with CreateEmergencyContactsConstraintDto fields.
      await apiFetch("/user-management/emergency-contacts", {
        method: "PATCH",
        body: JSON.stringify({
          contacts: [
            { name: c1Name.trim(), phone: c1Phone.trim() },
            { name: c2Name.trim(), phone: c2Phone.trim() },
            { name: c3Name.trim(), phone: c3Phone.trim() },
          ],
        }),
      });

      setSuccess("Emergency contacts saved.");
      window.location.href = "/dashboard";
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to save emergency contacts";
      setError(msg);
      return;
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 pb-10 pt-6">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-danger/15 border border-danger/25">
            <span className="text-lg">☎</span>
          </div>
          <div>
            <div className="text-sm font-semibold text-text">AASRA</div>
            <div className="text-[11px] text-muted">Emergency contacts</div>
          </div>
        </div>
        <Badge variant="outline">Step 3/3</Badge>
      </header>

      <div className="mt-6">
        <h1 className="text-2xl font-extrabold tracking-tight">Who should we contact in an emergency?</h1>
        <p className="mt-2 text-sm text-muted">Add exactly 3 trusted people. SOS uses these contacts.</p>
      </div>

      <section className="mt-5 grid gap-4">
        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="text-xs font-semibold text-muted">Contact 1</div>
          <div className="mt-3 grid gap-3">
            <div className="grid gap-2">
              <label className="text-xs font-semibold text-muted" htmlFor="c1n">Name</label>
              <Input id="c1n" value={c1Name} onChange={(e) => setC1Name(e.target.value)} placeholder="Full name" />
              {e1n ? <div className="text-[11px] text-danger">{e1n}</div> : null}
            </div>
            <div className="grid gap-2">
              <label className="text-xs font-semibold text-muted" htmlFor="c1p">Phone</label>
              <Input id="c1p" value={c1Phone} onChange={(e) => setC1Phone(e.target.value)} placeholder="10–15 digits" inputMode="tel" />
              {e1p ? <div className="text-[11px] text-danger">{e1p}</div> : null}
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="text-xs font-semibold text-muted">Contact 2</div>
          <div className="mt-3 grid gap-3">
            <div className="grid gap-2">
              <label className="text-xs font-semibold text-muted" htmlFor="c2n">Name</label>
              <Input id="c2n" value={c2Name} onChange={(e) => setC2Name(e.target.value)} placeholder="Full name" />
              {e2n ? <div className="text-[11px] text-danger">{e2n}</div> : null}
            </div>
            <div className="grid gap-2">
              <label className="text-xs font-semibold text-muted" htmlFor="c2p">Phone</label>
              <Input id="c2p" value={c2Phone} onChange={(e) => setC2Phone(e.target.value)} placeholder="10–15 digits" inputMode="tel" />
              {e2p ? <div className="text-[11px] text-danger">{e2p}</div> : null}
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="text-xs font-semibold text-muted">Contact 3</div>
          <div className="mt-3 grid gap-3">
            <div className="grid gap-2">
              <label className="text-xs font-semibold text-muted" htmlFor="c3n">Name</label>
              <Input id="c3n" value={c3Name} onChange={(e) => setC3Name(e.target.value)} placeholder="Full name" />
              {e3n ? <div className="text-[11px] text-danger">{e3n}</div> : null}
            </div>
            <div className="grid gap-2">
              <label className="text-xs font-semibold text-muted" htmlFor="c3p">Phone</label>
              <Input id="c3p" value={c3Phone} onChange={(e) => setC3Phone(e.target.value)} placeholder="10–15 digits" inputMode="tel" />
              {e3p ? <div className="text-[11px] text-danger">{e3p}</div> : null}
            </div>
          </div>
        </div>
      </section>

      {error ? <div className="mt-4 rounded-2xl border border-danger bg-card/40 p-3 text-sm text-danger">{error}</div> : null}
      {success ? <div className="mt-4 rounded-2xl border border-primary bg-card/40 p-3 text-sm text-primary">{success}</div> : null}

      <div className="mt-auto pb-2">
        <Button className="w-full rounded-2xl" onClick={() => void onSave()} disabled={!canSave || loading}>
          {loading ? "Saving..." : "Save"}
        </Button>

        <div className="mt-2 text-center text-[11px] text-muted">Backend: PATCH /api/user-management/emergency-contacts</div>
      </div>
    </div>
  );
}

