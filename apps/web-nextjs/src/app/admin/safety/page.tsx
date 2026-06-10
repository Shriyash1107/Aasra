"use client";

import { useEffect, useMemo, useState } from "react";

import { ApiError, apiFetch } from "../../../lib/api";

import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Modal } from "../../../components/ui/modal";

type IncidentStatus = "open" | "investigating" | "escalated" | "resolved";

type SafetyStats = {
  activeSOSAlerts: number;
  sosAlertsToday: number;
  resolvedIncidents: number;
  criticalIncidents: number;
};

type SosTimelineEvent = {
  label: string;
  timestamp?: string;
  details?: string;
};

type EmergencyContact = {
  name?: string;
  phone?: string;
  relationship?: string;
};

type PassengerDetails = {
  name?: string;
  phone?: string;
  emergency_contacts?: EmergencyContact[];
};

type DriverDetails = {
  name?: string;
  phone?: string;
};

type VehicleDetails = {
  makeModel?: string;
  plateNumber?: string;
  vehicleType?: string;
};

type RideDetails = {
  ride_id?: string;
  pickup_address?: string;
  drop_address?: string;
};

type SafetyIncident = {
  alert_id?: string;
  ride_id?: string;
  passenger?: PassengerDetails;
  driver?: DriverDetails;
  vehicle?: VehicleDetails;
  ride?: RideDetails;
  timestamp?: string;
  status?: IncidentStatus;
  priority?: "low" | "medium" | "high" | "critical";

  timeline?: SosTimelineEvent[];
  actions_taken?: string[];
  escalations?: string[];
  resolution?: string;

  emergency_contacts?: EmergencyContact[];
  shared_trips_active?: number;
};

function formatDateTime(value?: string) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString();
}

function statusBadgeVariant(status?: IncidentStatus) {
  const s = (status ?? "open").toLowerCase();
  if (s === "resolved") return "outline" as const;
  if (s === "escalated") return "destructive" as const;
  if (s === "investigating") return "default" as const;
  return "default" as const;
}

function statusLabel(status?: IncidentStatus) {
  const s = status ?? "open";
  if (s === "open") return "Open";
  if (s === "investigating") return "Investigating";
  if (s === "escalated") return "Escalated";
  if (s === "resolved") return "Resolved";
  return "Open";
}

function priorityBadge(priority?: SafetyIncident["priority"]) {
  const p = priority ?? "low";
  const norm = p.toLowerCase();
  if (norm === "critical") {
    return (
      <Badge className="rounded-full" variant="destructive">
        Critical
      </Badge>
    );
  }
  if (norm === "high") {
    return (
      <Badge className="rounded-full" variant="default">
        High
      </Badge>
    );
  }
  if (norm === "medium") {
    return (
      <Badge className="rounded-full" variant="outline">
        Medium
      </Badge>
    );
  }
  return (
    <Badge className="rounded-full" variant="outline">
      Low
    </Badge>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-border bg-card/40 p-4">
      <div className="text-sm font-semibold text-text">{title}</div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-3xl border border-border bg-card/40 p-4">
      <div className="text-[12px] text-muted">{label}</div>
      <div className="mt-2 text-2xl font-extrabold text-text">{value}</div>
    </div>
  );
}

export default function AdminSafetyPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [stats, setStats] = useState<SafetyStats>({
    activeSOSAlerts: 0,
    sosAlertsToday: 0,
    resolvedIncidents: 0,
    criticalIncidents: 0,
  });

  const [feedLoading, setFeedLoading] = useState(true);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [incidents, setIncidents] = useState<SafetyIncident[]>([]);

  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const selectedIncident = useMemo(
    () => incidents.find((x) => (x.alert_id ?? "") === selectedAlertId) ?? null,
    [incidents, selectedAlertId]
  );

  const [query, setQuery] = useState("");
  const filteredIncidents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return incidents;
    return incidents.filter((x) => {
      const alertId = (x.alert_id ?? "").toLowerCase();
      const rideId = (x.ride?.ride_id ?? x.ride_id ?? "").toLowerCase();
      const passenger = (x.passenger?.name ?? "").toLowerCase();
      const driver = (x.driver?.name ?? "").toLowerCase();
      const status = (x.status ?? "").toLowerCase();
      return [alertId, rideId, passenger, driver, status].some((s) => s.includes(q));
    });
  }, [incidents, query]);

  // Action modal state
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [actionType, setActionType] = useState<
    | "contact_passenger"
    | "contact_driver"
    | "notify_emergency_contacts"
    | "escalate_to_police"
    | "mark_resolved"
    | null
  >(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadStats() {
      setLoading(true);
      setError(null);
      try {
        // TODO: reuse/implement backend endpoints for admin safety stats.
        // Example: GET /admin/safety/stats
        // const data = await apiFetch<SafetyStats>("/admin/safety/stats");
        if (!mounted) return;
        setStats({
          activeSOSAlerts: 0,
          sosAlertsToday: 0,
          resolvedIncidents: 0,
          criticalIncidents: 0,
        });
      } catch (e: unknown) {
        if (!mounted) return;
        const msg = e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Failed to load safety stats";
        setError(msg);
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    }

    void loadStats();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    async function loadFeed() {
      setFeedLoading(true);
      setFeedError(null);
      try {
        // TODO: reuse/implement backend endpoint for active SOS alerts.
        // Example: GET /admin/safety/incidents?status=active
        // const data = await apiFetch<SafetyIncident[]>("/admin/safety/incidents");
        if (!mounted) return;
        setIncidents([]);
      } catch (e: unknown) {
        if (!mounted) return;
        const msg = e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Failed to load SOS feed";
        setFeedError(msg);
      } finally {
        if (!mounted) return;
        setFeedLoading(false);
      }
    }

    void loadFeed();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedAlertId && incidents.length > 0) {
      setSelectedAlertId((incidents[0]?.alert_id ?? null) as string | null);
    }
  }, [incidents, selectedAlertId]);

  function openActionModal(type: NonNullable<typeof actionType>) {
    setActionType(type);
    setActionError(null);
    setActionModalOpen(true);
  }

  async function confirmAction() {
    if (!selectedIncident?.alert_id || !actionType) return;

    setActionLoading(true);
    setActionError(null);

    try {
      const alert_id = selectedIncident.alert_id;
      // TODO: wire backend endpoints when available.
      // - POST /admin/safety/incidents/:alert_id/contact-passenger
      // - POST /admin/safety/incidents/:alert_id/contact-driver
      // - POST /admin/safety/incidents/:alert_id/notify-emergency-contacts
      // - POST /admin/safety/incidents/:alert_id/escalate-police
      // - POST /admin/safety/incidents/:alert_id/mark-resolved

      // await apiFetch<void>(`/admin/safety/incidents/${encodeURIComponent(alert_id)}/${actionType}`, {
      //   method: "POST",
      // });

      setActionModalOpen(false);
      setActionType(null);
    } catch (e: unknown) {
      const msg = e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Action failed";
      setActionError(msg);
    } finally {
      setActionLoading(false);
    }
  }

  const statsCards = useMemo(
    () => [
      { label: "Active SOS Alerts", value: stats.activeSOSAlerts },
      { label: "SOS Alerts Today", value: stats.sosAlertsToday },
      { label: "Resolved Incidents", value: stats.resolvedIncidents },
      { label: "Critical Incidents", value: stats.criticalIncidents },
    ],
    [stats]
  );

  const statusOptions: IncidentStatus[] = ["open", "investigating", "escalated", "resolved"];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-8">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm font-semibold text-text">Safety Operations Dashboard</div>
          <div className="mt-1 text-[11px] text-muted">Monitor, triage, and resolve SOS incidents</div>
        </div>
        <Badge variant="outline" className="rounded-full">
          Admin Safety
        </Badge>
      </header>

      {error ? (
        <div className="mt-4 rounded-3xl border border-danger bg-card/40 p-4 text-sm text-danger">{error}</div>
      ) : null}

      <section className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-3xl border border-border bg-card/40 p-4 animate-pulse">
                <div className="h-3 w-1/2 rounded bg-border/60" />
                <div className="mt-3 h-6 w-1/3 rounded bg-border/60" />
              </div>
            ))
          : statsCards.map((c) => <StatCard key={c.label} label={c.label} value={c.value} />)}
      </section>

      <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionCard title="Live SOS Feed">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="w-full sm:max-w-[260px]">
                <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by alert/ride/passenger/driver/status" />
              </div>
              <div className="hidden sm:flex items-center gap-2">
                {statusOptions.map((s) => (
                  <Badge
                    key={s}
                    variant="outline"
                    className="rounded-full"
                    title={`Filter: ${s}`}
                    onClick={() => {
                      // TODO: wire backend/local filter once feed supports server-side pagination.
                      setQuery(String(s));
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    {statusLabel(s)}
                  </Badge>
                ))}
              </div>
            </div>

            {feedError ? (
              <div className="mt-3 rounded-3xl border border-danger bg-card/40 p-3 text-sm text-danger">{feedError}</div>
            ) : null}

            {feedLoading ? (
              <div className="mt-3 space-y-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="rounded-2xl border border-border bg-background/30 p-3 animate-pulse">
                    <div className="h-3 w-1/3 rounded bg-border/60" />
                    <div className="mt-2 h-4 w-full rounded bg-border/60" />
                  </div>
                ))}
              </div>
            ) : filteredIncidents.length === 0 ? (
              <div className="mt-3 rounded-3xl border border-border bg-background/30 p-4 text-center">
                <div className="text-sm font-extrabold text-text">No SOS incidents</div>
                <div className="mt-1 text-[11px] text-muted">When an SOS is triggered, it will appear here.</div>
              </div>
            ) : (
              <div className="mt-3 space-y-2">
                {filteredIncidents.map((inc) => {
                  const alertId = inc.alert_id ?? "";
                  const rideId = inc.ride?.ride_id ?? inc.ride_id ?? "—";
                  const passengerName = inc.passenger?.name ?? "—";
                  const driverName = inc.driver?.name ?? "—";
                  const active = selectedAlertId && alertId === selectedAlertId;

                  return (
                    <button
                      key={alertId || `${rideId}-${passengerName}`}
                      type="button"
                      className={
                        "w-full text-left rounded-3xl border p-3 transition " +
                        (active
                          ? "border-primary/40 bg-primary/10"
                          : "border-border bg-background/30 hover:bg-background/40")
                      }
                      onClick={() => setSelectedAlertId(alertId || null)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-[11px] text-muted">Alert ID</div>
                          <div className="mt-1 text-sm font-semibold text-text">{alertId || "—"}</div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          {priorityBadge(inc.priority)}
                          <Badge variant={statusBadgeVariant(inc.status)} className="rounded-full">
                            {statusLabel(inc.status)}
                          </Badge>
                        </div>
                      </div>

                      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div>
                          <div className="text-[11px] text-muted">Ride ID</div>
                          <div className="mt-1 text-sm font-semibold text-text">{rideId}</div>
                        </div>
                        <div>
                          <div className="text-[11px] text-muted">Timestamp</div>
                          <div className="mt-1 text-sm font-semibold text-text">{formatDateTime(inc.timestamp)}</div>
                        </div>
                        <div>
                          <div className="text-[11px] text-muted">Passenger</div>
                          <div className="mt-1 text-sm font-semibold text-text">{passengerName}</div>
                        </div>
                        <div>
                          <div className="text-[11px] text-muted">Driver</div>
                          <div className="mt-1 text-sm font-semibold text-text">{driverName}</div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </SectionCard>

          <div className="mt-3">
            <SectionCard title="Trusted Circle Monitoring">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-3xl border border-border bg-background/20 p-4">
                  <div className="text-[11px] text-muted">Active Shared Trips</div>
                  <div className="mt-2 text-sm font-semibold text-text">{selectedIncident?.shared_trips_active ?? 0}</div>
                  <div className="mt-1 text-[11px] text-muted">TODO: wire shared trips endpoint</div>
                </div>
                <div className="rounded-3xl border border-border bg-background/20 p-4">
                  <div className="text-[11px] text-muted">Emergency Contact Notifications</div>
                  <div className="mt-2 text-sm font-semibold text-text">{selectedIncident?.emergency_contacts?.length ?? 0}</div>
                  <div className="mt-1 text-[11px] text-muted">TODO: wire notification audit endpoint</div>
                </div>
              </div>
            </SectionCard>
          </div>
        </div>

        <div className="lg:col-span-7">
          <SectionCard title="SOS Details Panel">
            {!selectedIncident ? (
              <div className="rounded-3xl border border-border bg-background/30 p-4 text-center text-[12px] text-muted">Select an alert from the feed to view details.</div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-3xl border border-border bg-background/20 p-4">
                    <div className="text-[11px] text-muted">Passenger Details</div>
                    <div className="mt-2 text-sm font-semibold text-text">{selectedIncident.passenger?.name ?? "—"}</div>
                    <div className="mt-1 text-[11px] text-muted">{selectedIncident.passenger?.phone ?? "Phone: —"}</div>
                  </div>
                  <div className="rounded-3xl border border-border bg-background/20 p-4">
                    <div className="text-[11px] text-muted">Driver Details</div>
                    <div className="mt-2 text-sm font-semibold text-text">{selectedIncident.driver?.name ?? "—"}</div>
                    <div className="mt-1 text-[11px] text-muted">{selectedIncident.driver?.phone ?? "Phone: —"}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-3xl border border-border bg-background/20 p-4">
                    <div className="text-[11px] text-muted">Ride Details</div>
                    <div className="mt-2 text-sm font-semibold text-text">{selectedIncident.ride?.ride_id ?? selectedIncident.ride_id ?? "—"}</div>
                    <div className="mt-2 text-[11px] text-muted">Pickup</div>
                    <div className="mt-1 text-sm font-semibold break-words">{selectedIncident.ride?.pickup_address ?? "—"}</div>
                    <div className="mt-2 text-[11px]
