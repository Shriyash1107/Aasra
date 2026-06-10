"use client";

import { useEffect, useMemo, useState } from "react";

import { ApiError } from "../../../lib/api";

import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";

type AdminStats = {
  totalUsers: number;
  totalDrivers: number;
  verifiedDrivers: number;
  pendingDrivers: number;
  activeRides: number;
  completedRides: number;
};

type RecentActivityItem = {
  id?: string;
  type?: "new_driver" | "verification_submission" | "ride_activity" | string;
  date?: string;
  summary?: string;
};

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-3xl border border-border bg-card/40 p-4">
      <div className="text-[12px] text-muted">{label}</div>
      <div className="mt-2 text-2xl font-extrabold text-text">{value}</div>
      {sub ? <div className="mt-1 text-[11px] text-muted">{sub}</div> : null}
    </div>
  );
}

function ActivityRow({ item }: { item: RecentActivityItem }) {
  const dateStr = item.date ? new Date(item.date).toLocaleString() : "—";
  const type = item.type ?? "";

  const badge =
    type === "new_driver" ? (
      <Badge className="rounded-full" variant="outline">
        New Driver
      </Badge>
    ) : type === "verification_submission" ? (
      <Badge className="rounded-full" variant="outline">
        Verification
      </Badge>
    ) : (
      <Badge className="rounded-full" variant="outline">
        Ride Activity
      </Badge>
    );

  return (
    <div className="rounded-2xl border border-border bg-background/30 p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[11px] text-muted">{badge}</div>
          <div className="mt-1 text-sm font-semibold text-text">{item.summary ?? "—"}</div>
        </div>
        <div className="text-right text-[11px] text-muted">{dateStr}</div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalDrivers: 0,
    verifiedDrivers: 0,
    pendingDrivers: 0,
    activeRides: 0,
    completedRides: 0,
  });

  const [recent, setRecent] = useState<RecentActivityItem[]>([]);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        // TODO: admin stats endpoints do not exist in the current backend module list.
        // Replace once implemented.
        // const res = await apiFetch<AdminStatsResponse>("/admin/dashboard");
        if (!mounted) return;
        setStats({
          totalUsers: 0,
          totalDrivers: 0,
          verifiedDrivers: 0,
          pendingDrivers: 0,
          activeRides: 0,
          completedRides: 0,
        });
        setRecent([]);
      } catch (e: unknown) {
        if (!mounted) return;
        const msg = e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Failed to load dashboard";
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

  const statsCards = useMemo(
    () => [
      { label: "Total Users", value: stats.totalUsers.toString() },
      { label: "Total Drivers", value: stats.totalDrivers.toString() },
      { label: "Verified Drivers", value: stats.verifiedDrivers.toString() },
      { label: "Pending Drivers", value: stats.pendingDrivers.toString() },
      { label: "Active Rides", value: stats.activeRides.toString() },
      { label: "Completed Rides", value: stats.completedRides.toString() },
    ],
    [stats]
  );

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-10 pt-8">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm font-semibold text-text">Admin Dashboard</div>
          <div className="mt-1 text-[11px] text-muted">Monitor platform operations</div>
        </div>
        <Badge variant="outline" className="rounded-full">
          Admin
        </Badge>
      </header>

      {error ? (
        <div className="mt-4 rounded-3xl border border-danger bg-card/40 p-4 text-sm text-danger">{error}</div>
      ) : null}

      <section className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-3xl border border-border bg-card/40 p-4 animate-pulse">
                <div className="h-3 w-2/3 rounded bg-border/60" />
                <div className="mt-3 h-6 w-1/2 rounded bg-border/60" />
              </div>
            ))
          : statsCards.map((c) => <StatCard key={c.label} label={c.label} value={c.value} />)}
      </section>

      <section className="mt-5 rounded-3xl border border-border bg-card/40 p-4">
        <div className="text-[12px] font-bold text-text">Quick Actions</div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <Button variant="outline" className="rounded-2xl" disabled>
            Driver Approvals
          </Button>
          <Button variant="outline" className="rounded-2xl" disabled>
            Ride Monitoring
          </Button>
          <Button variant="outline" className="rounded-2xl" disabled>
            Incident Management
          </Button>
          <Button variant="outline" className="rounded-2xl" disabled>
            Safety Operations
          </Button>
        </div>
        <div className="mt-2 text-[11px] text-muted">TODO: connect admin action endpoints.</div>
      </section>

      <section className="mt-5 rounded-3xl border border-border bg-card/40 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[12px] font-bold text-text">Recent Activity</div>
            <div className="mt-1 text-[11px] text-muted">New driver registrations, verification submissions, and ride activity</div>
          </div>
        </div>

        <div className="mt-3 space-y-3">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-border bg-background/30 p-3 animate-pulse">
                <div className="h-3 w-1/2 rounded bg-border/60" />
                <div className="mt-2 h-4 w-3/4 rounded bg-border/60" />
              </div>
            ))
          ) : recent.length === 0 ? (
            <div className="rounded-3xl border border-border bg-background/30 p-4 text-center">
              <div className="text-sm font-extrabold text-text">No recent activity</div>
              <div className="mt-1 text-[11px] text-muted">TODO: load admin activity feed once endpoint exists.</div>
            </div>
          ) : (
            recent.map((item) => <ActivityRow key={item.id ?? item.date ?? item.summary ?? Math.random()} item={item} />)
          )}
        </div>
      </section>
    </div>
  );
}

