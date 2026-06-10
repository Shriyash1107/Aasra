"use client";

import { useEffect, useMemo, useState } from "react";

import { ApiError } from "../../../lib/api";
import { apiFetch } from "../../../lib/api";

import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";

type FilterKey = "today" | "week" | "month" | "custom";

type EarningsSummary = {
  today?: number;
  weekly?: number;
  monthly?: number;
  total?: number;
};

type TripEarning = {
  ride_id?: string;
  date?: string;
  fare_amount?: number;
  commission?: number;
  net_earnings?: number;
  fare_currency?: string;
};

type EarningsResponse = {
  summary?: EarningsSummary;
  trips?: TripEarning[];
};

function formatCurrency(amount: number | undefined | null, currency?: string | null): string {
  if (typeof amount !== "number" || Number.isNaN(amount)) return "—";
  const cur = currency ?? "INR";
  return `${cur} ${amount.toFixed(0)}`;
}

function formatDate(value?: string): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString();
}

function FilterPill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? "rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-[12px] font-bold text-text"
          : "rounded-full border border-border bg-card/40 px-3 py-1 text-[12px] font-semibold text-muted"
      }
    >
      {label}
    </button>
  );
}

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-3xl border border-border bg-card/40 p-4">
      <div className="text-[12px] text-muted">{label}</div>
      <div className="mt-2 text-2xl font-extrabold text-text">{value}</div>
      {sub ? <div className="mt-1 text-[11px] text-muted">{sub}</div> : null}
    </div>
  );
}

function EmptyState({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="rounded-3xl border border-border bg-card/40 p-4 text-center">
      <div className="text-sm font-extrabold text-text">{title}</div>
      {subtitle ? <div className="mt-1 text-[12px] text-muted">{subtitle}</div> : null}
    </div>
  );
}

function RowSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-background/30 p-3 animate-pulse">
      <div className="h-4 w-2/3 rounded bg-border/60" />
      <div className="mt-2 h-3 w-1/2 rounded bg-border/60" />
    </div>
  );
}

export default function DriverEarningsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filter, setFilter] = useState<FilterKey>("today");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");

  const [currency, setCurrency] = useState<string>("INR");

  const [summary, setSummary] = useState<EarningsSummary>({});
  const [trips, setTrips] = useState<TripEarning[]>([]);

  const requestParams = useMemo(() => {
    // TODO: wire these to real backend query params once endpoints exist.
    switch (filter) {
      case "today":
        return { range: "today" };
      case "week":
        return { range: "week" };
      case "month":
        return { range: "month" };
      case "custom":
        return { range: "custom", from: customFrom || undefined, to: customTo || undefined };
    }
  }, [filter, customFrom, customTo]);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        // Backend rules: use existing APIs if available.
        // No driver earnings endpoints exist in current backend module list.
        // TODO: Replace with real endpoint once implemented.
        // const data = await apiFetch<EarningsResponse>(`/driver/earnings?${new URLSearchParams(...)}`)
        if (!mounted) return;

        // TODO: keep empty state until endpoint is available
        setTrips([]);
        setSummary({});
      } catch (e: unknown) {
        if (!mounted) return;
        const msg = e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Failed to load earnings";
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
  }, [requestParams]);

  const summaryCards = useMemo(() => {
    return {
      today: formatCurrency(summary.today ?? undefined, currency),
      weekly: formatCurrency(summary.weekly ?? undefined, currency),
      monthly: formatCurrency(summary.monthly ?? undefined, currency),
      total: formatCurrency(summary.total ?? undefined, currency),
    };
  }, [summary, currency]);

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-10 pt-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-text">Driver Earnings</div>
          <div className="mt-1 text-[11px] text-muted">Track earnings by period</div>
        </div>
        <Badge variant="outline" className="rounded-full">
          {filter === "today" ? "Today" : filter === "week" ? "Week" : filter === "month" ? "Month" : "Custom"}
        </Badge>
      </header>

      <section className="mt-4 rounded-3xl border border-border bg-card/40 p-4">
        <div className="text-[12px] font-bold text-text">Filters</div>
        <div className="mt-3 flex flex-wrap gap-2">
          <FilterPill label="Today" active={filter === "today"} onClick={() => setFilter("today")} />
          <FilterPill label="Week" active={filter === "week"} onClick={() => setFilter("week")} />
          <FilterPill label="Month" active={filter === "month"} onClick={() => setFilter("month")} />
          <FilterPill label="Custom" active={filter === "custom"} onClick={() => setFilter("custom")} />
        </div>

        {filter === "custom" ? (
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div>
              <div className="text-[11px] text-muted">From</div>
              <Input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} />
            </div>
            <div>
              <div className="text-[11px] text-muted">To</div>
              <Input type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} />
            </div>
          </div>
        ) : null}

        <div className="mt-3 text-[11px] text-muted">
          TODO: apply custom range on backend query.
        </div>
      </section>

      <section className="mt-4 grid grid-cols-2 gap-3">
        <StatCard label="Today's Earnings" value={summaryCards.today} sub="—" />
        <StatCard label="Weekly Earnings" value={summaryCards.weekly} sub="—" />
        <StatCard label="Monthly Earnings" value={summaryCards.monthly} sub="—" />
        <StatCard label="Total Earnings" value={summaryCards.total} sub="—" />
      </section>

      <section className="mt-4 rounded-3xl border border-border bg-card/40 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[12px] font-bold text-text">Trip Earnings</div>
            <div className="mt-1 text-[11px] text-muted">Ride-by-ride commission and net earnings</div>
          </div>
        </div>

        <div className="mt-3 space-y-3">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => <RowSkeleton key={i} />)
          ) : error ? (
            <div className="rounded-3xl border border-danger bg-card/40 p-4 text-sm text-danger">
              {error}
            </div>
          ) : trips.length === 0 ? (
            <EmptyState title="No earnings found" subtitle="Try a different filter or date range." />
          ) : (
            trips.map((t) => (
              <div key={t.ride_id ?? `${t.date ?? ""}-${Math.random()}`} className="rounded-2xl border border-border bg-background/30 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-muted">Ride ID</div>
                    <div className="mt-1 text-sm font-extrabold text-text break-all">{t.ride_id ?? "—"}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-muted">Date</div>
                    <div className="mt-1 text-sm font-semibold text-text">{formatDate(t.date)}</div>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  <div>
                    <div className="text-[11px] text-muted">Fare</div>
                    <div className="mt-1 text-sm font-semibold">
                      {formatCurrency(t.fare_amount, t.fare_currency ?? currency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-muted">Commission</div>
                    <div className="mt-1 text-sm font-semibold">
                      {formatCurrency(t.commission, t.fare_currency ?? currency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-muted">Net</div>
                    <div className="mt-1 text-sm font-extrabold text-text">
                      {formatCurrency(t.net_earnings, t.fare_currency ?? currency)}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <div className="mt-4">
        <Button className="w-full rounded-2xl" onClick={() => window.location.assign("/driver/payouts")}>
          Go to Payouts
        </Button>
        <div className="mt-2 text-[11px] text-muted text-center">
          TODO: earnings page backend integration.
        </div>
      </div>
    </div>
  );
}

