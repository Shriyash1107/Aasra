"use client";

import { useEffect, useMemo, useState } from "react";

import { Badge } from "../../../../components/ui/badge";
import { Button } from "../../../../components/ui/button";

import { ApiError } from "../../../../lib/api";


type VerificationStatus = "pending" | "under_review" | "approved" | "rejected" | "unknown";

type DriverStats = {
  totalTrips: number;
  todayTrips: number;
  earningsToday: number;
  earningsThisWeek: number;
};

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-3xl border border-border bg-card/40 p-4">
      <div className="text-[12px] text-muted">{label}</div>
      <div className="mt-2 text-2xl font-extrabold text-text">{value}</div>
      {sub ? <div className="mt-1 text-[11px] text-muted">{sub}</div> : null}
    </div>
  );
}

export default function DriverDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [driverName, setDriverName] = useState<string>("Driver");
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>("unknown");
  const [isOnline, setIsOnline] = useState<boolean>(false);

  const [stats, setStats] = useState<DriverStats>({
    totalTrips: 0,
    todayTrips: 0,
    earningsToday: 0,
    earningsThisWeek: 0,
  });

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        // TODO: wire these to real backend endpoints.
        // If backend capability is missing, keep TODO and show placeholders.
        setDriverName("AASRA Driver");
        setVerificationStatus("approved");
        setStats({
          totalTrips: 42,
          todayTrips: 3,
          earningsToday: 210,
          earningsThisWeek: 1200,
        });

        // TODO: add links to driver earnings & payouts if/when navigation exists.

        if (!mounted) return;
      } catch (e: unknown) {
        const msg = e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Failed to load dashboard";
        if (!mounted) return;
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

  const statusBadge = useMemo(() => {
    if (verificationStatus === "approved") {
      return (
        <Badge variant="outline" className="rounded-full border-emerald-500/30 text-emerald-700 bg-emerald-500/10">
          Approved
        </Badge>
      );
    }
    if (verificationStatus === "under_review") {
      return <Badge
