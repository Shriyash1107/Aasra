"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { apiFetch, ApiError } from "@/lib/api";
import { MapPlaceholder } from "@/components/map/map-placeholder";

type EmergencyContact = {
  id?: string;
  name?: string;
  phone?: string;
};

type TrustedCircleMember = {
  id?: string;
  name?: string;
  relation?: string;
};

function formatPhone(phone?: string) {
  if (!phone) return "—";
  return phone;
}

function PlaceholderCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-border bg-card/40 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-muted">{title}</div>
          {subtitle ? <div className="mt-1 text-[11px] text-muted">{subtitle}</div> : null}
        </div>
      </div>
      {children ? <div className="mt-3">{children}</div> : null}
    </div>
  );
}

function SectionHeader({
  title,
  action,
}: {
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="text-sm font-semibold text-text">{title}</div>
      {action ? <div>{action}</div> : null}
    </div>
  );
}

export default function SafetyCenterPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [members, setMembers] = useState<TrustedCircleMember[]>([]);

  const [editContactsOpen, setEditContactsOpen] = useState(false);
  const [editContactsBusy, setEditContactsBusy] = useState(false);
  const [editContactsError, setEditContactsError] = useState<string | null>(null);

  const [addMemberBusy, setAddMemberBusy] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        // Without a guaranteed GET endpoint in the provided API list, we keep this as TODO.
        // TODO: Replace with real GET endpoint when available.
        // const res = await apiFetch<{ emergency_contacts?: EmergencyContact[] }>("/user-management/emergency-contacts");
        // if (!mounted) return;
        // setContacts(res.emergency_contacts ?? []);

        // TODO: Trusted circle fetch endpoint.
        // const circle = await apiFetch<{ members?: TrustedCircleMember[] }>("/user-management/trusted-circle");
        // if (!mounted) return;
        // setMembers(circle.members ?? []);

        await new Promise((r) => setTimeout(r, 250));
        if (!mounted) return;

        // Keep empty arrays if backend read endpoints are missing.
        setContacts([]);
        setMembers([]);
      } catch (e: unknown) {
        if (!mounted) return;
        const msg =
          e instanceof ApiError
            ? e.message
            : e instanceof Error
              ? e.message
              : "Failed to load safety center";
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

  const contactSlots = useMemo(() => {
    const slots: (EmergencyContact | null)[] = [null, null, null];
    for (let i = 0; i < 3; i++) slots[i] = contacts[i] ?? null;
    return slots;
  }, [contacts]);

  async function onEditContactsSave() {
    setEditContactsBusy(true);
    setEditContactsError(null);
    try {
      // Requirements: Use PATCH /api/user-management/emergency-contacts
      // Backend payload shape is not provided in the task; keep TODO.
      // TODO: Implement payload according to backend DTO: emergency contact fields.
      await apiFetch<any>("/user-management/emergency-contacts", {
        method: "PATCH",
        body: JSON.stringify({
          // TODO: { contact_1: ..., contact_2: ..., contact_3: ... }
        }),
      });

      // TODO: after success, re-fetch contacts via GET endpoint.
      setEditContactsOpen(false);
    } catch (e: unknown) {
      const msg = e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Failed to update emergency contacts";
      setEditContactsError(msg);
    } finally {
      setEditContactsBusy(false);
    }
  }

  async function onAddMember() {
    setAddMemberBusy(true);
    try {
      // TODO: backend endpoint not specified; keep UI interaction with TODO only.
      // await apiFetch("/user-management/trusted-circle/members", { method: "POST", body: JSON.stringify({ ... }) })

      // No fake data: just keep UI unchanged.
    } catch (e: unknown) {
      // ignore for now
      void e;
    } finally {
      setAddMemberBusy(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 pb-10 pt-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/15 border border-primary/25">🛡️</div>
          <div>
            <div className="text-sm font-semibold text-text">Safety Center</div>
            <div className="text-[11px] text-muted">Emergency contacts & live safety tools</div>
          </div>
        </div>
        <Badge variant="outline">Protected</Badge>
      </header>

      {error ? (
        <div className="mt-4 rounded-2xl border border-danger bg-card/40 p-3 text-sm text-danger">{error}</div>
      ) : null}

      <div className="mt-4 grid gap-4">
        {/* Section 1: Emergency Contacts */}
        <PlaceholderCard title="Emergency Contacts" subtitle="Reach your people during emergencies.">
          <SectionHeader
            title="Your contacts"
            action={
              <Button size="sm" variant="outline" className="rounded-full px-4" onClick={() => setEditContactsOpen(true)}>
                Edit Contacts
              </Button>
            }
          />

          <div className="mt-3 grid gap-2">
            {contactSlots.map((c, idx) => (
              <div key={idx} className="rounded-2xl bg-background border border-border p-3">
                <div className="text-[11px] text-muted">Contact {idx + 1}</div>
                <div className="mt-1 text-sm font-semibold">{c?.name ?? (loading ? "Loading…" : "—")}</div>
                <div className="mt-1 text-[12px] text-muted">{loading ? "…" : formatPhone(c?.phone)}</div>
              </div>
            ))}
          </div>
        </PlaceholderCard>

        {/* Section 2: Trusted Circle */}
        <PlaceholderCard title="Trusted Circle" subtitle="People you want notified." >
          <SectionHeader
            title="Circle members"
            action={
              <Button
                size="sm"
                variant="default"
                className="rounded-full px-4"
                onClick={() => void onAddMember()}
                disabled={addMemberBusy}
              >
                {addMemberBusy ? "Adding…" : "Add Member"}
              </Button>
            }
          />

          <div className="mt-3 grid gap-2">
            {members.length === 0 ? (
              <div className="rounded-2xl bg-background border border-border p-3 text-[12px] text-muted">
                No members yet.
                <div className="mt-1">
                  TODO: Hook up backend trusted-circle endpoints (list/add/remove).
                </div>
              </div>
            ) : (
              members.map((m) => (
                <div key={m.id ?? m.name} className="rounded-2xl bg-background border border-border p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold">{m.name ?? "Member"}</div>
                      <div className="mt-1 text-[12px] text-muted">{m.relation ?? "Trusted"}</div>
                    </div>
                    <Button
                      variant="destructive"
                      className="rounded-full"
                      onClick={() => {
                        // TODO: backend remove member endpoint not provided.
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </PlaceholderCard>

        {/* Section 3: Safety Features */}
        <PlaceholderCard title="Safety Features" subtitle="Built for quick action during rides.">
          <div className="grid gap-3">
            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-3">
              <div className="text-xs font-semibold text-text">SOS Information</div>
              <div className="mt-1 text-[12px] text-muted">
                SOS triggers notifications to your emergency contacts and safety team.
              </div>
              <div className="mt-2 text-[12px] text-text">
                TODO: Link to SOS flow status once backend provides live state.
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-background p-3">
              <div className="text-xs font-semibold text-text">Live Tracking</div>
              <div className="mt-1 text-[12px] text-muted">
                Ride location sharing and ETA are powered by backend streams.
              </div>
              <div className="mt-2 text-[12px] text-text">TODO: Integrate live tracking when ride streaming endpoints exist.</div>
            </div>

            <div className="rounded-2xl border border-border bg-background p-3">
              <div className="text-xs font-semibold text-text">Ride Sharing</div>
              <div className="mt-1 text-[12px] text-muted">
                Share your trip with your trusted circle for additional support.
              </div>
              <div className="mt-2 text-[12px] text-text">TODO: Add share-trip actions to backend when available.</div>
            </div>
          </div>
        </PlaceholderCard>

        {/* Section 4: Crime Heatmap Preview */}
        <PlaceholderCard title="Crime Heatmap Preview" subtitle="Preview only. No fake data.">
          <div className="grid gap-3">
            <div className="rounded-2xl border border-border bg-background p-3">
              <div className="text-xs font-semibold text-text">Map Preview</div>
              <div className="mt-1 text-[12px] text-muted">Placeholder map UI — integrate real heatmap later.</div>
              <div className="mt-3">
                <MapPlaceholder />
              </div>
              <div className="mt-2 text-[12px] text-text">
                TODO: Integrate crime heatmap tiles/aggregates from backend/third-party (no mock values).
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-background p-3">
              <div className="text-xs font-semibold text-text">Area Safety Score</div>
              <div className="mt-1 text-[12px] text-muted">Placeholder score card — connect to real risk data when available.</div>
              <div className="mt-3 rounded-2xl bg-primary/5 border border-primary/20 p-3">
                <div className="text-[11px] text-muted">Safety score</div>
                <div className="mt-1 text-xl font-extrabold text-text">—</div>
              </div>
              <div className="mt-2 text-[12px] text-text">TODO: Fetch area safety scores for the current location.</div>
            </div>
          </div>
        </PlaceholderCard>

        {/* Section 5: Safety Resources */}
        <PlaceholderCard title="Safety Resources" subtitle="Quick references and help.">
          <div className="grid gap-2">
            <div className="rounded-2xl bg-background border border-border p-3">
              <div className="text-sm font-semibold">Emergency Helpline</div>
              <div className="mt-1 text-[12px] text-muted">If in immediate danger, call your local emergency number.</div>
            </div>
            <div className="rounded-2xl bg-background border border-border p-3">
              <div className="text-sm font-semibold">Police Assistance</div>
              <div className="mt-1 text-[12px] text-muted">TODO: Add region-aware police assistance details via backend.</div>
            </div>
            <div className="rounded-2xl bg-background border border-border p-3">
              <div className="text-sm font-semibold">Safety Tips</div>
              <ul className="mt-2 list-disc pl-5 text-[12px] text-muted">
                <li>Verify driver details before boarding.</li>
                <li>Share your trip with a trusted person.</li>
                <li>Use SOS if you feel unsafe.</li>
              </ul>
            </div>
          </div>
        </PlaceholderCard>
      </div>

      {/* Edit Contacts Modal */}
      <Modal open={editContactsOpen} onOpenChange={setEditContactsOpen}>
        <div className="p-1">
          <div className="text-base font-semibold">Edit emergency contacts</div>
          <div className="mt-2 text-[13px] text-muted">
            TODO: Provide contact fields matching backend DTO. This modal is UI-ready.
          </div>

          {editContactsError ? (
            <div className="mt-3 rounded-2xl border border-danger bg-card/40 p-3 text-sm text-danger">{editContactsError}</div>
          ) : null}

          <div className="mt-3 grid gap-2">
            <div className="rounded-2xl border border-border bg-background p-3 text-[12px] text-muted">
              Placeholder form fields (no mock data). Use backend DTO to wire save.
            </div>

            <Button className="w-full rounded-2xl" disabled={editContactsBusy} onClick={() => void onEditContactsSave()}>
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

      {loading ? (
        <div className="fixed bottom-4 left-0 right-0 mx-auto w-full max-w-md px-4">
          <div className="rounded-3xl border border-border bg-card/40 p-3 text-center text-[12px] text-muted">Loading safety center…</div>
        </div>
      ) : null}
    </div>
  );
}

