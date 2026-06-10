"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { apiFetch, ApiError } from "@/lib/api";

type Profile = {
  full_name?: string;
  phone?: string;
  email?: string;
  photo_url?: string;
  member_since?: string;
};

type EmergencyContact = {
  id?: string;
  name?: string;
  phone?: string;
};

type RecentRide = {
  id?: string;
  status?: string;
  pickup_address?: string;
  drop_address?: string;
};

type SavedPlace = {
  id?: string;
  label?: string;
};

function Section({
  title,
  subtitle,
  children,
  right,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-border bg-card/40 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-muted">{title}</div>
          {subtitle ? <div className="mt-1 text-[11px] text-muted">{subtitle}</div> : null}
        </div>
        {right ? <div>{right}</div> : null}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function SkeletonLine({ className }: { className?: string }) {
  return <div className={"h-4 rounded bg-border/60 animate-pulse " + (className ?? "w-full")} />;
}

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [recentRides, setRecentRides] = useState<RecentRide[]>([]);
  const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>([]);

  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [editProfileBusy, setEditProfileBusy] = useState(false);
  const [editProfileError, setEditProfileError] = useState<string | null>(null);

  const [editContactsOpen, setEditContactsOpen] = useState(false);
  const [editContactsBusy, setEditContactsBusy] = useState(false);
  const [editContactsError, setEditContactsError] = useState<string | null>(null);

  // Local edit state
  const [fullNameDraft, setFullNameDraft] = useState("");
  const [phoneDraft, setPhoneDraft] = useState("");
  const [emailDraft, setEmailDraft] = useState("");

  const contactSlots = useMemo(() => {
    const slots: (EmergencyContact | null)[] = [null, null, null];
    for (let i = 0; i < 3; i++) slots[i] = contacts[i] ?? null;
    return slots;
  }, [contacts]);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError(null);
      setSuccess(null);
      try {
        // Requirements:
        // GET /api/user-management/me
        // Backend response shape not provided; use best-effort optional fields.
        const me = await apiFetch<Profile>("/user-management/me");
        if (!mounted) return;
        setProfile(me);
        setFullNameDraft(me.full_name ?? "");
        setPhoneDraft(me.phone ?? "");
        setEmailDraft(me.email ?? "");

        // Emergency contacts read endpoint not specified; TODO only.
        // TODO: Replace with GET endpoint when backend provides it.
        setContacts([]);

        // Ride history and saved places read endpoints not specified; TODO only.
        // TODO: Replace with real endpoints when backend provides them.
        setRecentRides([]);
        setSavedPlaces([]);
      } catch (e: unknown) {
        if (!mounted) return;
        const msg = e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Failed to load profile";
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

  async function onSaveProfile() {
    setEditProfileBusy(true);
    setEditProfileError(null);
    setSuccess(null);

    try {
      // Requirements:
      // PATCH /api/user-management/profile
      // Backend DTO fields are not specified; keep TODO mapping.
      await apiFetch<any>("/user-management/profile", {
        method: "PATCH",
        body: JSON.stringify({
          // TODO: Align keys to backend DTO.
          full_name: fullNameDraft,
          phone: phoneDraft,
          email: emailDraft,
        }),
      });

      // Re-fetch profile to show success.
      const me = await apiFetch<Profile>("/user-management/me");
      setProfile(me);
      setSuccess("Profile updated successfully.");
      setEditProfileOpen(false);
    } catch (e: unknown) {
      const msg = e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Failed to update profile";
      setEditProfileError(msg);
    } finally {
      setEditProfileBusy(false);
    }
  }

  async function onSaveContacts() {
    setEditContactsBusy(true);
    setEditContactsError(null);

    try {
      // Requirements:
      // PATCH /api/user-management/emergency-contacts
      await apiFetch<any>("/user-management/emergency-contacts", {
        method: "PATCH",
        body: JSON.stringify({
          // TODO: { contact_1: ..., contact_2: ..., contact_3: ... }
        }),
      });

      // TODO: Re-fetch via GET endpoint when available.
      setEditContactsOpen(false);
    } catch (e: unknown) {
      const msg = e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Failed to update contacts";
      setEditContactsError(msg);
    } finally {
      setEditContactsBusy(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 pb-10 pt-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/15 border border-primary/25">👤</div>
          <div>
            <div className="text-sm font-semibold text-text">Profile</div>
            <div className="text-[11px] text-muted">Manage your account and safety preferences</div>
          </div>
        </div>
        <Badge variant="outline">Account</Badge>
      </header>

      {error ? (
        <div className="mt-4 rounded-2xl border border-danger bg-card/40 p-3 text-sm text-danger">{error}</div>
      ) : null}
      {success ? (
        <div className="mt-4 rounded-2xl border border-primary bg-card/40 p-3 text-sm text-primary">{success}</div>
      ) : null}

      {loading ? (
        <div className="mt-4 grid gap-4">
          <div className="rounded-3xl border border-border bg-card/40 p-4">
            <SkeletonLine className="w-2/3" />
            <div className="mt-3 flex items-center gap-3">
              <div className="h-14 w-14 rounded-full bg-border/60 animate-pulse" />
              <div className="flex-1">
                <SkeletonLine className="w-4/5" />
                <div className="mt-2">
                  <SkeletonLine className="w-3/4" />
                </div>
              </div>
            </div>
          </div>
          <Section title="Loading" subtitle="Fetching your data…" right={null}>
            <div className="grid gap-2">
              <SkeletonLine />
              <SkeletonLine className="w-2/3" />
              <SkeletonLine className="w-1/2" />
            </div>
          </Section>
        </div>
      ) : null}

      {!loading ? (
        <div className="mt-4 grid gap-4">
          {/* Section 1: User Profile */}
          <Section
            title="User Profile"
            subtitle="Your details and account metadata"
            right={
              <Button
                variant="outline"
                className="rounded-full px-4"
                onClick={() => {
                  setEditProfileOpen(true);
                  setEditProfileError(null);
                  setSuccess(null);
                  setFullNameDraft(profile?.full_name ?? "");
                  setPhoneDraft(profile?.phone ?? "");
                  setEmailDraft(profile?.email ?? "");
                }}
              >
                Edit Profile
              </Button>
            }
          >
            <div className="flex items-center gap-3">
              <div className="grid h-14 w-14 place-items-center overflow-hidden rounded-3xl bg-background border border-border">
                {profile?.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profile.photo_url} alt={profile.full_name ?? "Profile"} className="h-full w-full object-cover" />
                ) : (
                  <div className="text-[11px] text-muted">Photo</div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-text">{profile?.full_name ?? "—"}</div>
                <div className="mt-1 text-[12px] text-muted">{profile?.email ?? "—"}</div>
                <div className="mt-1 text-[12px] text-muted">{profile?.phone ?? "—"}</div>
                <div className="mt-2 rounded-2xl border border-primary/20 bg-primary/5 p-3">
                  <div className="text-[11px] text-muted">Member Since</div>
                  <div className="mt-1 text-sm font-semibold">{profile?.member_since ?? "—"}</div>
                </div>
              </div>
            </div>
          </Section>

          {/* Section 2: Emergency Contacts */}
          <Section
            title="Emergency Contacts"
            subtitle="Your 3 quick contacts"
            right={
              <Button
                variant="outline"
                className="rounded-full px-4"
                onClick={() => {
                  setEditContactsOpen(true);
                  setEditContactsError(null);
                }}
              >
                Edit Contacts
              </Button>
            }
          >
            <div className="grid gap-2">
              {contactSlots.map((c, idx) => (
                <div key={idx} className="rounded-2xl bg-background border border-border p-3">
                  <div className="text-[11px] text-muted">Contact {idx + 1}</div>
                  <div className="mt-1 text-sm font-semibold">{c?.name ?? "—"}</div>
                  <div className="mt-1 text-[12px] text-muted">{c?.phone ?? "—"}</div>
                </div>
              ))}
            </div>
          </Section>

          {/* Section 3: Ride History Preview */}
          <Section
            title="Ride History"
            subtitle="Recent rides"
            right={
              <Button
                variant="outline"
                className="rounded-full px-4"
                onClick={() => {
                  // TODO: Wire to ride history list when backend read endpoints exist.
                }}
              >
                View All
              </Button>
            }
          >
            {recentRides.length === 0 ? (
              <div className="rounded-2xl bg-background border border-border p-3 text-[12px] text-muted">
                TODO: Add backend endpoint to fetch recent rides.
              </div>
            ) : (
              <div className="grid gap-2">
                {recentRides.slice(0, 3).map((r) => (
                  <div key={r.id ?? r.pickup_address ?? Math.random()} className="rounded-2xl bg-background border border-border p-3">
                    <div className="text-sm font-semibold">{r.pickup_address ?? "—"}</div>
                    <div className="mt-1 text-[12px] text-muted">→ {r.drop_address ?? "—"}</div>
                    <div className="mt-1 text-[11px] text-muted">Status: {r.status ?? "—"}</div>
                  </div>
                ))}
              </div>
            )}
          </Section>

          {/* Section 4: Saved Places */}
          <Section
            title="Saved Places"
            subtitle="Quick pickup shortcuts"
          >
            <div className="grid gap-2">
              <div className="rounded-2xl bg-background border border-border p-3">
                <div className="text-[11px] text-muted">Home</div>
                <div className="mt-1 text-sm font-semibold">TODO: backend saved-place endpoint</div>
              </div>
              <div className="rounded-2xl bg-background border border-border p-3">
                <div className="text-[11px] text-muted">Work</div>
                <div className="mt-1 text-sm font-semibold">TODO: backend saved-place endpoint</div>
              </div>
              <div className="rounded-2xl bg-background border border-border p-3">
                <div className="text-[11px] text-muted">Other Saved Places</div>
                <div className="mt-1 text-sm font-semibold">TODO: backend saved-place endpoint</div>
              </div>
            </div>
          </Section>

          {/* Section 5: Settings */}
          <Section title="Settings" subtitle="Preferences and account actions">
            <div className="grid gap-2">
              <div className="rounded-2xl bg-background border border-border p-3">
                <div className="text-sm font-semibold">Notifications</div>
                <div className="mt-1 text-[12px] text-muted">TODO: configure notification preferences.</div>
              </div>
              <div className="rounded-2xl bg-background border border-border p-3">
                <div className="text-sm font-semibold">Privacy</div>
                <div className="mt-1 text-[12px] text-muted">TODO: configure privacy settings.</div>
              </div>
+              <div className="rounded-2xl bg-background border border-border p-3">
+                <div className="text-sm font-semibold">Safety Preferences</div>
+                <div className="mt-1 text-[12px] text-muted">TODO: configure safety options.</div>
+              </div>
+              <Button
+                variant="destructive"
+                className="w-full rounded-2xl"
+                onClick={() => {
+                  // TODO: implement logout endpoint / token clearing.
+                  try {
+                    localStorage.removeItem("aasra_access_token");
+                  } catch {
+                    // ignore
+                  }
+                  window.location.href = "/login";
+                }}
+              >
+                Logout
+              </Button>
            </div>
          </Section>
        </div>
      ) : null}

      {/* Edit Profile Modal */}
      <Modal open={editProfileOpen} onOpenChange={setEditProfileOpen}>
        <div className="p-1">
          <div className="text-base font-semibold">Edit Profile</div>
          <div className="mt-2 text-[13px] text-muted">Update your account details.</div>

          {editProfileError ? (
            <div className="mt-3 rounded-2xl border border-danger bg-card/40 p-3 text-sm text-danger">{editProfileError}</div>
          ) : null}

          <div className="mt-3 grid gap-2">
            <label className="text-[12px] text-muted">Full Name</label>
            <input
              className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
              value={fullNameDraft}
              onChange={(e) => setFullNameDraft(e.target.value)}
              disabled={editProfileBusy}
            />

            <label className="text-[12px] text-muted">Phone</label>
            <input
              className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
              value={phoneDraft}
              onChange={(e) => setPhoneDraft(e.target.value)}
              disabled={editProfileBusy}
            />

            <label className="text-[12px] text-muted">Email</label>
            <input
              className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
              value={emailDraft}
              onChange={(e) => setEmailDraft(e.target.value)}
              disabled={editProfileBusy}
            />

            <Button className="w-full rounded-2xl" disabled={editProfileBusy} onClick={() => void onSaveProfile()}>
              {editProfileBusy ? "Saving…" : "Save Changes"}
            </Button>

            <Button
              variant="outline"
              className="w-full rounded-2xl"
              disabled={editProfileBusy}
              onClick={() => setEditProfileOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      {/* Edit Contacts Modal */}
      <Modal open={editContactsOpen} onOpenChange={setEditContactsOpen}>
        <div className="p-1">
          <div className="text-base font-semibold">Edit Contacts</div>
          <div className="mt-2 text-[13px] text-muted">Update your 3 emergency contacts.</div>

          {editContactsError ? (
            <div className="mt-3 rounded-2xl border border-danger bg-card/40 p-3 text-sm text-danger">{editContactsError}</div>
          ) : null}

          <div className="mt-3 grid gap-2">
            <div className="rounded-2xl border border-border bg-background p-3 text-[12px] text-muted">
              TODO: Provide real contact input fields matching backend DTO. This UI is wired to PATCH when fields exist.
            </div>

            <Button className="w-full rounded-2xl" disabled={editContactsBusy} onClick={() => void onSaveContacts()}>
              {editContactsBusy ? "Saving…" : "Save"}
            </Button>

            <Button
              variant="outline"
              className="w-full rounded-2xl"
              disabled={editContactsBusy}
              onClick={() => setEditContactsOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}


