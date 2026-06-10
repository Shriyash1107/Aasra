"use client";

import { useEffect, useMemo, useState } from "react";

import { ApiError, apiFetch } from "../../../lib/api";

import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Modal } from "../../../components/ui/modal";

type RideStatus = "requested" | "accepted" | "started" | "completed" | "cancelled" | string;

type Priority = "Low" | "Medium" | "High" | "Critical";

type RideRowModel = {
  id: string;
  passengerName?: string;
  passengerPhone?: string;
  driverName?: string;
  pickup?: string;
  destination?: string;
  status?: RideStatus;
  startTime?: string;

  driver?: {
    name?: string;
    vehicle?: {
      type?: string;
      registrationNumber?: string;
    };
  };

  passenger?: {
    name?: string;
    phone?: string;
  };

  vehicle?: {
    type?: string;
    registrationNumber?: string;
  };

  timeline?: Array<{ label: string; value?: string }>;

  sos?: {
    triggeredAt?: string;
    triggeredBy?: "voice" | "silent" | "hold" | string;
    active?: boolean;
    priority?: Priority;
    incidentState?: string;
    passengerName?: string;
    driverName?: string;
  };
};

type SosAlertRowModel = {
  rideId: string;
  alertTime?: string;
  passengerName?: string;
  driverName?: string;
  priority?: Priority;
  state?: "active" | "resolved" | string;
};

type RideMonitoringStats = {
  activeRides: number;
  completedRidesToday: number;
  cancelledRidesToday: number;
  sosIncidentsToday: number;
};

type RideMonitoringResponse = {
  stats: RideMonitoringStats;
  rides: RideRowModel[];
  sosAlerts: SosAlertRowModel[];
};

type RideFilter = "active" | "completed" | "cancelled" | "sos";

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-border bg-card/40 p-4">
      <div className="text-[12px] text-muted">{label}</div>
      <div className="mt-2 text-2xl font-extrabold text-text">{value}</div>
    </div>
  );
}

function formatDateTime(value?: string) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString();
}

function StatusBadge({ status }: { status?: string }) {
  const s = (status ?? "").toLowerCase();
  if (s === "started" || s === "accepted") {
    return (
      <Badge variant="outline" className="rounded-full">
        {status ?? "—"}
      </Badge>
    );
  }

  if (s === "completed") {
    return (
      <Badge variant="outline" className="rounded-full">
        {status ?? "—"}
      </Badge>
    );
  }

  if (s === "cancelled") {
    return (
      <Badge variant="destructive" className="rounded-full">
        {status ?? "—"}
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className="rounded-full">
      {status ?? "—"}
    </Badge>
  );
}

function PriorityBadge({ priority }: { priority?: Priority }) {
  const p = priority ?? "Low";
  if (p === "Critical") {
    return (
      <Badge variant="destructive" className="rounded-full">
        Critical
      </Badge>
    );
  }
  if (p === "High") {
    return (
      <Badge variant="outline" className="rounded-full">
        High
      </Badge>
    );
  }
  if (p === "Medium") {
    return (
      <Badge variant="outline" className="rounded-full">
        Medium
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="rounded-full">
      Low
    </Badge>
  );
}

function TableHeaderCell({ children }: { children: React.ReactNode }) {
  return <th className="px-3 py-2 text-left text-[11px] font-semibold text-muted">{children}</th>;
}

function TableCell({ children }: { children: React.ReactNode }) {
  return <td className="px-3 py-2 text-[12px] text-text">{children}</td>;
}


export default function AdminRidesPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filter, setFilter] = useState<RideFilter>("active");
  const [search, setSearch] = useState("");

  const [stats, setStats] = useState<RideMonitoringStats>({
    activeRides: 0,
    completedRidesToday: 0,
    cancelledRidesToday: 0,
    sosIncidentsToday: 0,
  });

  const [rides, setRides] = useState<RideRowModel[]>([]);
  const [sosAlerts, setSosAlerts] = useState<SosAlertRowModel[]>([]);

  const [selectedRide, setSelectedRide] = useState<RideRowModel | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        // TODO: Backend endpoints for admin ride monitoring are not present in current backend module list.
        // Expected endpoints (example):
        // - GET /admin/rides/monitoring?filter=active
        // - GET /admin/rides/sos-alerts
        // Replace once implemented.
        // const res = await apiFetch<RideMonitoringResponse>("/admin/rides/monitoring");
        // if (!mounted) return;
        // setStats(res.stats);
        // setRides(res.rides);
        // setSosAlerts(res.sosAlerts);

        if (!mounted) return;
        setStats({
          activeRides: 0,
          completedRidesToday: 0,
          cancelledRidesToday: 0,
          sosIncidentsToday: 0,
        });
        setRides([]);
        setSosAlerts([]);
      } catch (e: unknown) {
        if (!mounted) return;
        const msg = e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Failed to load ride monitoring";
        setError(msg);
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    }

    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredRides = useMemo(() => {
    const q = search.trim().toLowerCase();

    let base = rides;
    if (filter === "active") {
      base = rides.filter((r) => (r.status ?? "").toLowerCase() !== "completed" && (r.status ?? "").toLowerCase() !== "cancelled");
    } else if (filter === "completed") {
      base = rides.filter((r) => (r.status ?? "").toLowerCase() === "completed");
    } else if (filter === "cancelled") {
      base = rides.filter((r) => (r.status ?? "").toLowerCase() === "cancelled");
    } else if (filter === "sos") {
      base = rides.filter((r) => r.sos?.active || (r.sos?.incidentState ?? "").toLowerCase() === "escalated");
    }

    if (!q) return base;

    return base.filter((r) => {
      const hay = [r.id, r.passengerName, r.driverName, r.pickup, r.destination].filter(Boolean).join(" ").toLowerCase();
      return hay.includes(q);
    });
  }, [rides, filter, search]);

  const sosFilteredAlerts = useMemo(() => {
    if (filter !== "sos") return sosAlerts;
    // If backend already returns SOS alerts, this is a pass-through.
    return sosAlerts;
  }, [sosAlerts, filter]);

  const statsCards = useMemo(
    () => [
      { label: "Active Rides", value: stats.activeRides.toString() },
      { label: "Completed Rides Today", value: stats.completedRidesToday.toString() },
      { label: "Cancelled Rides Today", value: stats.cancelledRidesToday.toString() },
      { label: "SOS Incidents Today", value: stats.sosIncidentsToday.toString() },
    ],
    [stats]
  );

  function openRideDetails(ride: RideRowModel) {
    setSelectedRide(ride);
    setDetailsOpen(true);
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-8">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm font-semibold text-text">Ride Monitoring</div>
          <div className="mt-1 text-[11px] text-muted">Admin view of rides and SOS escalation</div>
        </div>
        <Badge variant="outline" className="rounded-full">
          Admin
        </Badge>
      </header>

      {error ? (
        <div className="mt-4 rounded-3xl border border-danger bg-card/40 p-4 text-sm text-danger">{error}</div>
      ) : null}

      <section className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-3xl border border-border bg-card/40 p-4 animate-pulse">
                <div className="h-3 w-2/3 rounded bg-border/60" />
                <div className="mt-3 h-6 w-1/2 rounded bg-border/60" />
              </div>
            ))
          : statsCards.map((c) => <StatCard key={c.label} label={c.label} value={c.value} />)}
      </section>

      <section className="mt-5 rounded-3xl border border-border bg-card/40 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="text-[12px] font-bold text-text">Filters</div>
            <div className="mt-1 text-[11px] text-muted">Narrow the ride table view</div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={filter === "active" ? "default" : "outline"}
              className="rounded-2xl"
              onClick={() => setFilter("active")}
            >
              Active
            </Button>
            <Button
              variant={filter === "completed" ? "default" : "outline"}
              className="rounded-2xl"
              onClick={() => setFilter("completed")}
            >
              Completed
            </Button>
            <Button
              variant={filter === "cancelled" ? "default" : "outline"}
              className="rounded-2xl"
              onClick={() => setFilter("cancelled")}
            >
              Cancelled
            </Button>
            <Button
              variant={filter === "sos" ? "default" : "outline"}
              className="rounded-2xl"
              onClick={() => setFilter("sos")}
            >
              SOS Triggered
            </Button>
          </div>
        </div>

        <div className="mt-3">
          <div className="text-[11px] text-muted">Search rides</div>
          <div className="mt-2">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ride ID / Passenger / Driver / Pickup / Destination"
            />
          </div>
        </div>
      </section>

      <section className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="rounded-3xl border border-border bg-card/40 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[12px] font-bold text-text">Ride Table</div>
                <div className="mt-1 text-[11px] text-muted">Click a row to view details</div>
              </div>
              <Badge variant="outline" className="rounded-full">
                {loading ? "Loading" : `${filteredRides.length} rides`}
              </Badge>
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse">
                <thead>
                  <tr className="border-b border-border">
                    <TableHeaderCell>Ride ID</TableHeaderCell>
                    <TableHeaderCell>Passenger</TableHeaderCell>
                    <TableHeaderCell>Driver</TableHeaderCell>
                    <TableHeaderCell>Pickup</TableHeaderCell>
                    <TableHeaderCell>Destination</TableHeaderCell>
                    <TableHeaderCell>Status</TableHeaderCell>
                    <TableHeaderCell>Start Time</TableHeaderCell>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <tr key={i} className="border-b border-border">
                        <td className="px-3 py-2" colSpan={7}>
                          <div className="h-10 w-full animate-pulse rounded-2xl bg-background/20" />
                        </td>
                      </tr>
                    ))
                  ) : filteredRides.length === 0 ? (
                    <tr>
                      <td className="px-3 py-6 text-center text-[12px] text-muted" colSpan={7}>
                        No rides found. {search ? "Try adjusting filters/search." : ""}
                      </td>
                    </tr>
                  ) : (
                    filteredRides.map((r) => (
                      <tr
                        key={r.id}
                        className="cursor-pointer border-b border-border hover:bg-background/30"
                        onClick={() => openRideDetails(r)}
                      >
                        <TableCell>
                          <div className="break-all font-semibold">{r.id}</div>
                        </TableCell>
                        <TableCell>
                          <div className="font-semibold">{r.passengerName ?? "—"}</div>
                        </TableCell>
                        <TableCell>
                          <div className="font-semibold">{r.driverName ?? r.driver?.name ?? "—"}</div>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-[160px] break-words">{r.pickup ?? "—"}</div>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-[160px] break-words">{r.destination ?? "—"}</div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={r.status} />
                        </TableCell>
                        <TableCell>
                          <div>{formatDateTime(r.startTime)}</div>
                        </TableCell>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="rounded-3xl border border-border bg-card/40 p-4">
            <div>
              <div className="text-[12px] font-bold text-text">SOS Monitoring</div>
              <div className="mt-1 text-[11px] text-muted">Active SOS alerts and priority</div>
            </div>

            <div className="mt-3 space-y-3">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="rounded-2xl border border-border bg-background/30 p-3 animate-pulse">
                    <div className="h-3 w-2/3 rounded bg-border/60" />
                    <div className="mt-2 h-3 w-1/2 rounded bg-border/60" />
                  </div>
                ))
              ) : sosFilteredAlerts.length === 0 ? (
                <div className="rounded-3xl border border-border bg-background/30 p-4 text-center">
                  <div className="text-sm font-extrabold text-text">No active SOS alerts</div>
                  <div className="mt-1 text-[11px] text-muted">TODO: wire to SOS alert endpoint</div>
                </div>
              ) : (
                sosFilteredAlerts.map((a) => (
                  <div key={a.rideId + (a.alertTime ?? "")}
                    className="rounded-2xl border border-border bg-background/30 p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-[11px] text-muted">Alert Time</div>
                        <div className="mt-1 text-[12px] font-semibold text-text">{formatDateTime(a.alertTime)}</div>
                      </div>
                      <div>
                        <PriorityBadge priority={a.priority} />
                      </div>
                    </div>

                    <div className="mt-2 space-y-1">
                      <div className="text-[11px] text-muted">Ride ID</div>
                      <div className="break-all text-[12px] font-semibold text-text">{a.rideId}</div>
                    </div>

                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <div className="rounded-2xl bg-background border border-border p-2">
                        <div className="text-[11px] text-muted">Passenger</div>
                        <div className="mt-1 text-[12px] font-semibold">{a.passengerName ?? "—"}</div>
                      </div>
                      <div className="rounded-2xl bg-background border border-border p-2">
                        <div className="text-[11px] text-muted">Driver</div>
                        <div className="mt-1 text-[12px] font-semibold">{a.driverName ?? "—"}</div>
                      </div>
                    </div>

                    <div className="mt-3">
                      <Button
                        variant="outline"
                        className="w-full rounded-2xl"
                        onClick={() => {
                          const ride = rides.find((r) => r.id === a.rideId) ?? null;
                          if (ride) openRideDetails(ride);
                          else {
                            // No ride details in current dataset.
                            setSelectedRide({
                              id: a.rideId,
                              passengerName: a.passengerName,
                              driverName: a.driverName,
                              status: "sos_escalated",
                              startTime: undefined,
                              sos: {
                                active: true,
                                priority: a.priority,
                                passengerName: a.passengerName,
                                driverName: a.driverName,
                                triggeredAt: a.alertTime,
                                incidentState: "escalated",
                              },
                            });
                            setDetailsOpen(true);
                          }
                        }}
                      >
                        View Ride
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      <Modal open={detailsOpen} onOpenChange={setDetailsOpen}>
        <div className="p-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-base font-semibold text-text">Ride Details</div>
              <div className="mt-1 text-[11px] text-muted">{selectedRide?.id ?? "—"}</div>
            </div>
            <Button variant="outline" className="rounded-full px-4" onClick={() => setDetailsOpen(false)}>
              Close
            </Button>
          </div>

          {!selectedRide ? (
            <div className="mt-4 text-[12px] text-muted">No ride selected.</div>
          ) : (
            <div className="mt-4 grid gap-3">
              <div className="rounded-3xl border border-border bg-card/40 p-4">
                <div className="text-xs font-semibold text-muted">Passenger Information</div>
                <div className="mt-2 text-sm font-semibold">{selectedRide.passengerName ?? selectedRide.passenger?.name ?? "—"}</div>
                <div className="mt-1 text-[12px] text-muted">{selectedRide.passengerPhone ?? selectedRide.passenger?.phone ?? "—"}</div>
              </div>

              <div className="rounded-3xl border border-border bg-card/40 p-4">
                <div className="text-xs font-semibold text-muted">Driver Information</div>
                <div className="mt-2 text-sm font-semibold">{selectedRide.driverName ?? selectedRide.driver?.name ?? "—"}</div>
                <div className="mt-1 text-[12px] text-muted">
                  TODO: add face verification status / rating when backend endpoints exist.
                </div>
              </div>

              <div className="rounded-3xl border border-border bg-card/40 p-4">
                <div className="text-xs font-semibold text-muted">Vehicle Information</div>
                <div className="mt-2 rounded-2xl bg-background border border-border p-3">
                  <div className="text-[11px] text-muted">Vehicle Type</div>
                  <div className="mt-1 text-sm font-semibold">{selectedRide.vehicle?.type ?? selectedRide.driver?.vehicle?.type ?? "—"}</div>

                  <div className="mt-3 text-[11px] text-muted">Registration</div>
                  <div className="mt-1 text-sm font-semibold">{selectedRide.vehicle?.registrationNumber ?? selectedRide.driver?.vehicle?.registrationNumber ?? "—"}</div>
                </div>
              </div>

              <div className="rounded-3xl border border-border bg-card/40 p-4">
                <div className="text-xs font-semibold text-muted">Ride Timeline</div>

                <div className="mt-3 space-y-2">
                  {(selectedRide.timeline ?? []).length === 0 ? (
                    <div className="text-[12px] text-muted">TODO: show ride timeline events when backend provides timeline data.</div>
                  ) : (
                    selectedRide.timeline!.map((t, i) => (
                      <div key={t.label + i} className="flex items-start justify-between gap-3">
                        <div className="text-[11px] text-muted">{t.label}</div>
                        <div className="text-[12px] text-text text-right">{t.value ?? "—"}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-primary/20 bg-primary/5 p-3">
                <div className="text-[11px] text-muted">SOS Context</div>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <div className="rounded-2xl bg-background border border-border p-2">
                    <div className="text-[11px] text-muted">Alert Time</div>
                    <div className="mt-1 text-[12px] font-semibold">{formatDateTime(selectedRide.sos?.triggeredAt)}</div>
                  </div>
                  <div className="rounded-2xl bg-background border border-border p-2">
                    <div className="text-[11px] text-muted">Priority</div>
                    <div className="mt-1">{selectedRide.sos?.priority ? <PriorityBadge priority={selectedRide.sos.priority} /> : "—"}</div>
                  </div>
                </div>
                <div className="mt-2 text-[12px] text-muted">
                  TODO: add triggeredBy + incident state transitions when backend endpoints exist.
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  className="w-full rounded-2xl"
                  onClick={() => {
                    // TODO: wire to receipt download endpoint.
                    setDetailsOpen(false);
                  }}
                >
                  Download Receipt
                </Button>
                <Button
                  variant="destructive"
                  className="w-full rounded-2xl"
                  onClick={() => {
                    // TODO: wire to incident report/triage endpoint.
                    setDetailsOpen(false);
                  }}
                >
                  Escalate
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}

