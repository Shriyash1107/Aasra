"use client";

import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type VerificationStatus = "pending" | "approved" | "rejected" | "unknown";

type DriverProfileDraft = {
  personalInfo: {
    fullName: string;
    phone: string;
    email: string;
  };
  address: {
    line1: string;
    city: string;
    state: string;
  };
  emergencyContact: {
    name: string;
    phone: string;
  };
  profilePhotoFileName?: string;
};

function StatusCard({ status }: { status: VerificationStatus }) {
  const map = {
    pending: { label: "Pending", className: "border-amber-500/30 bg-amber-500/10 text-amber-800" },
    approved: { label: "Approved", className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700" },
    rejected: { label: "Rejected", className: "border-danger/30 bg-danger/10 text-danger" },
    unknown: { label: "Pending", className: "border-amber-500/30 bg-amber-500/10 text-amber-800" },
  } as const;

  const v = map[status];

  return (
    <div className="rounded-3xl border border-border bg-card/40 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-text">Verification Status</div>
          <div className="mt-1 text-[12px] text-muted">Driver review progress</div>
        </div>
        <Badge variant="outline" className={`rounded-full ${v.className}`}>
          {v.label}
        </Badge>
      </div>
      <div className="mt-3 text-[12px] text-muted">
        TODO: Display backend-provided rejection reason(s) when available.
      </div>
    </div>
  );
}

export default function DriverOnboardingPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [status, setStatus] = useState<VerificationStatus>("pending");

  const [draft, setDraft] = useState<DriverProfileDraft>({
    personalInfo: { fullName: "", phone: "", email: "" },
    address: { line1: "", city: "", state: "" },
    emergencyContact: { name: "", phone: "" },
  });

  const [photoBusy, setPhotoBusy] = useState(false);
  const [saveBusy, setSaveBusy] = useState(false);

  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError(null);
      setSuccess(null);

      try {
        // TODO: Use existing driver-verification endpoints if available.
        // const res = await apiFetch<{ status: ... }>("/driver-verification/status");
        // if (!mounted) return;
        // setStatus(res.status ?? "pending");

        // No fake API calls.
        if (!mounted) return;
        setStatus("pending");
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : "Failed to load verification status";
        if (!mounted) return;
        setError(msg);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const completion = useMemo(() => {
    const fields = [
      draft.personalInfo.fullName.trim(),
      draft.personalInfo.phone.trim(),
      draft.personalInfo.email.trim(),
      draft.address.line1.trim(),
      draft.address.city.trim(),
      draft.address.state.trim(),
      draft.emergencyContact.name.trim(),
      draft.emergencyContact.phone.trim(),
    ];

    const filled = fields.filter(Boolean).length;
    return Math.round((filled / fields.length) * 100);
  }, [draft]);

  async function onSave() {
    setSaveBusy(true);
    setError(null);
    setSuccess(null);

    try {
      // TODO: Use existing driver onboarding/profile endpoints when available.
      // await apiFetch("/driver-verification/onboarding", { method: "POST", body: JSON.stringify(draft) });

      setSuccess("Onboarding submitted. TODO: integrate backend endpoint.");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to submit onboarding";
      setError(msg);
    } finally {
      setSaveBusy(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 pb-10 pt-6">
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/15 border border-primary/25">🧩</div>
          <div>
            <div className="text-sm font-semibold text-text">Driver Onboarding</div>
            <div className="text-[11px] text-muted">Personal & verification details</div>
          </div>
        </div>
        <Badge variant="outline">Driver</Badge>
      </header>

      {error ? <div className="mt-4 rounded-2xl border border-danger bg-card/40 p-3 text-sm text-danger">{error}</div> : null}
      {success ? <div className="mt-4 rounded-2xl border border-primary bg-card/40 p-3 text-sm text-primary">{success}</div> : null}

      {loading ? (
        <div className="mt-4 rounded-3xl border border-border bg-card/40 p-4 text-[12px] text-muted">Loading onboarding…</div>
      ) : null}

      {!loading ? (
        <div className="mt-4 grid gap-4">
          <StatusCard status={status} />

          <section className="rounded-3xl border border-border bg-card/40 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-text">Personal Information</div>
                <div className="mt-1 text-[12px] text-muted">Complete your profile for verification</div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-muted">Completion</div>
                <div className="mt-1 text-lg font-extrabold text-text">{completion}%</div>
              </div>
            </div>

            <div className="mt-3 grid gap-3">
              <div className="grid gap-2">
                <label className="text-xs font-semibold text-muted" htmlFor="onb-fullName">Full Name</label>
                <Input id="onb-fullName" value={draft.personalInfo.fullName} onChange={(e) => setDraft((d) => ({ ...d, personalInfo: { ...d.personalInfo, fullName: e.target.value } }))} />
              </div>
              <div className="grid gap-2">
                <label className="text-xs font-semibold text-muted" htmlFor="onb-phone">Phone</label>
                <Input id="onb-phone" value={draft.personalInfo.phone} onChange={(e) => setDraft((d) => ({ ...d, personalInfo: { ...d.personalInfo, phone: e.target.value } }))} />
              </div>
              <div className="grid gap-2">
                <label className="text-xs font-semibold text-muted" htmlFor="onb-email">Email</label>
                <Input id="onb-email" type="email" value={draft.personalInfo.email} onChange={(e) => setDraft((d) => ({ ...d, personalInfo: { ...d.personalInfo, email: e.target.value } }))} />
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card/40 p-4">
            <div className="text-sm font-semibold text-text">Address</div>
            <div className="mt-1 text-[12px] text-muted">Where you operate from</div>
            <div className="mt-3 grid gap-3">
              <div className="grid gap-2">
                <label className="text-xs font-semibold text-muted" htmlFor="addr-line1">Address Line 1</label>
                <Input id="addr-line1" value={draft.address.line1} onChange={(e) => setDraft((d) => ({ ...d, address: { ...d.address, line1: e.target.value } }))} />
              </div>
              <div className="grid gap-2">
                <label className="text-xs font-semibold text-muted" htmlFor="addr-city">City</label>
                <Input id="addr-city" value={draft.address.city} onChange={(e) => setDraft((d) => ({ ...d, address: { ...d.address, city: e.target.value } }))} />
              </div>
              <div className="grid gap-2">
                <label className="text-xs font-semibold text-muted" htmlFor="addr-state">State</label>
                <Input id="addr-state" value={draft.address.state} onChange={(e) => setDraft((d) => ({ ...d, address: { ...d.address, state: e.target.value } }))} />
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card/40 p-4">
            <div className="text-sm font-semibold text-text">Emergency Contact</div>
            <div className="mt-1 text-[12px] text-muted">Used during SOS/verification events</div>
            <div className="mt-3 grid gap-3">
              <div className="grid gap-2">
                <label className="text-xs font-semibold text-muted" htmlFor="em-name">Name</label>
                <Input id="em-name" value={draft.emergencyContact.name} onChange={(e) => setDraft((d) => ({ ...d, emergencyContact: { ...d.emergencyContact, name: e.target.value } }))} />
              </div>
              <div className="grid gap-2">
                <label className="text-xs font-semibold text-muted" htmlFor="em-phone">Phone</label>
                <Input id="em-phone" value={draft.emergencyContact.phone} onChange={(e) => setDraft((d) => ({ ...d, emergencyContact: { ...d.emergencyContact, phone: e.target.value } }))} />
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card/40 p-4">
            <div className="text-sm font-semibold text-text">Profile Photo Upload</div>
            <div className="mt-1 text-[12px] text-muted">Upload a photo for verification</div>

            <div className="mt-3 grid gap-3">
              <div className="rounded-2xl border border-border bg-background/30 p-3">
                <div className="text-[12px] font-semibold">Selected file</div>
                <div className="mt-1 text-[12px] text-muted">{draft.profilePhotoFileName ?? "—"}</div>
              </div>

              <label className="rounded-2xl border border-border bg-background/30 px-4 py-3 text-center text-sm font-semibold text-text cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setPhotoBusy(true);
                    setDraft((d) => ({ ...d, profilePhotoFileName: file.name }));
                    // TODO: Upload file to backend when endpoint exists.
                    // await apiFetch("/driver-verification/photo", { method: "POST", body: formData });
                    setPhotoBusy(false);
                  }}
                  disabled={photoBusy}
                />
                {photoBusy ? "Uploading…" : "Choose Photo"}
              </label>

              <div className="text-[12px] text-muted">
                TODO: Implement real photo upload endpoint (no mock backend responses).
              </div>
            </div>
          </section>

          <Button className="rounded-2xl" onClick={() => void onSave()} disabled={saveBusy}>
            {saveBusy ? "Submitting…" : "Submit for Verification"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

