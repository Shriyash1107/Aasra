"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";


function validatePhone(phone: string) {
  const p = phone.trim();
  if (!p) return "Phone number is required";
  if (!/^\d{10,15}$/.test(p)) return "Enter a valid phone number (10–15 digits)";
  return null;
}

function validateDob(dob: string) {
  if (!dob.trim()) return "Date of birth is required";
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return "Enter a valid date";
  const now = new Date();
  if (d > now) return "Date of birth cannot be in the future";
  return null;
}

export default function OnboardingProfilePage() {
  const [fullName, setFullName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [dob, setDob] = useState<string>("");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [meLoading, setMeLoading] = useState(false);

  const fullNameError = useMemo(() => {
    const v = fullName.trim();
    if (!v) return "Full name is required";
    if (v.length < 2) return "Full name is too short";
    return null;
  }, [fullName]);

  const phoneError = useMemo(() => validatePhone(phone), [phone]);
  const dobError = useMemo(() => validateDob(dob), [dob]);

  const canSave = !fullNameError && !phoneError && !dobError;

  async function onSaveAndContinue() {
    setError(null);
    setSuccess(null);

    if (!canSave) {
      setError("Please fix validation errors.");
      return;
    }

    setLoading(true);
    try {
      // User-management API exists for /profile update.
      // DTO shape is defined by backend. We pass fields that match likely schema.
      // TODO: Align payload keys with backend UpdateProfileDto fields.
      await apiFetch("/user-management/profile", {
        method: "PATCH",
        body: JSON.stringify({
          full_name: fullName.trim(),
          phone: phone.trim(),
          dob: dob,
          // Photo upload not supported by backend endpoints in this list.
          // TODO: If backend supports profile photo upload, connect it.
        }),
      });

      setSuccess("Profile saved.");
      window.location.href = "/onboarding/emergency-contacts";
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to save profile";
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
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-primary/15 border border-primary/25">
            <span className="text-lg">👤</span>
          </div>
          <div>
            <div className="text-sm font-semibold text-text">AASRA</div>
            <div className="text-[11px] text-muted">Profile setup</div>
          </div>
        </div>
        <Badge variant="outline">Step 2/3</Badge>
      </header>

      <div className="mt-6">
        <h1 className="text-2xl font-extrabold tracking-tight">Let’s set up your profile</h1>
        <p className="mt-2 text-sm text-muted">Used for ride confirmations and safety contact sharing.</p>
      </div>

      <div className="mt-5 grid gap-4">
        <div className="grid gap-2">
          <label className="text-xs font-semibold text-muted" htmlFor="fullName">
            Full Name
          </label>
          <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" />
          {fullNameError ? <div className="text-[11px] text-danger">{fullNameError}</div> : null}
        </div>

        <div className="grid gap-2">
          <label className="text-xs font-semibold text-muted" htmlFor="phone">
            Phone Number
          </label>
          <Input
            id="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10–15 digits"
            inputMode="tel"
            autoComplete="tel"
          />
          {phoneError ? <div className="text-[11px] text-danger">{phoneError}</div> : null}
        </div>

        <div className="grid gap-2">
          <label className="text-xs font-semibold text-muted" htmlFor="dob">
            Date of Birth
          </label>
          <Input id="dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
          {dobError ? <div className="text-[11px] text-danger">{dobError}</div> : null}
        </div>

        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-semibold">Profile Photo</div>
              <div className="mt-1 text-xs text-muted">Upload UI only (backend upload TODO if needed).</div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-background border border-border overflow-hidden">
              {photoPreview ? <img alt="profile" src={photoPreview} className="h-full w-full object-cover" /> : <span className="text-lg">📷</span>}
            </div>
            <div className="flex-1">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0] ?? null;
                  setPhotoFile(f);
                  if (f) {
                    const url = URL.createObjectURL(f);
                    setPhotoPreview(url);
                  } else {
                    setPhotoPreview(null);
                  }
                }}
                className="block w-full text-xs text-muted file:rounded-full file:border file:border-border file:bg-background file:px-3 file:py-2 file:text-xs file:font-semibold"
              />
              {photoFile ? <div className="mt-2 text-[11px] text-muted">Selected: {photoFile.name}</div> : null}
            </div>
          </div>
        </div>
      </div>

      {error ? <div className="mt-4 rounded-2xl border border-danger bg-card/40 p-3 text-sm text-danger">{error}</div> : null}
      {success ? <div className="mt-4 rounded-2xl border border-primary bg-card/40 p-3 text-sm text-primary">{success}</div> : null}

      <div className="mt-auto pb-2">
        <Button className="w-full rounded-2xl" onClick={() => void onSaveAndContinue()} disabled={!canSave || loading}>
          {loading ? "Saving..." : "Save & Continue"}
        </Button>

        <div className="mt-2 text-center text-[11px] text-muted">Backend: PATCH /api/user-management/profile</div>
      </div>
    </div>
  );
}

