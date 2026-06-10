"use client";

import { useEffect, useMemo, useState } from "react";

import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";

import { ApiError } from "../../../lib/api";

type RideDetails = {
  ride_id?: string;
  pickup_address?: string;
  drop_address?: string;
  passenger_name?: string;
  estimated_distance?: number;
  estimated_distance_km?: number;
  estimated_duration_minutes?: number;
  eta_minutes?: number;
  estimated_fare_amount?: number;
  estimated_fare_currency?: string;
  ride_type?: string;
};

function formatKm(v: number | undefined | null): string {
  if (typeof v !== "number" || Number.isNaN(v)) return "—";
  return `${v.toFixed(1)} km`;
}

function formatDuration(v: number | undefined | null): string {
  if (typeof v !== "number" || Number.isNaN(v)) return "—";
  return `${v} min`;
}

function formatFare(amount: number | undefined | null, currency?: string | null): string {
  if (typeof amount !== "number" || Number.isNaN(amount)) return "—";
  const cur = currency ?? "INR";
  return `${cur} ${amount.toFixed(0)}`;
}

export default function DriverRideDetailsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ride, setRide] = useState<RideDetails | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const rideIdFromQuery = useMemo(() => {
    if (typeof window === "undefined") return "";
    const qp = new URLSearchParams(window.location.search);
    // fallback: allow passing ride_id as query param
    return qp.get("ride_id") ?? "";
  }, []);

  useEffect(() => {
    // In Next app router, [rideId] segment value is accessible via params in a server component,
    // but this page is client-only. Fallback to query param.
    let mounted = true;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        // TODO: wire backend endpoint for ride details by id.
        // Keep placeholder until endpoint exists.
        const data: RideDetails | null = {
          ride_id: rideIdFromQuery || undefined,
          pickup_address: "—",
          drop_address: "—",
          passenger_name: "—",
          estimated_distance: undefined,
          estimated_duration_minutes: undefined,
          estimated_fare_amount: undefined,
          estimated_fare_currency: "INR",
          ride_type: "—",
        };

        if (!mounted) return;
        setRide(data);
      } catch (e: unknown) {
        if (!mounted) return;
        const msg = (() => {
          if (e instanceof ApiError) return e.message;
          if (e instanceof Error) return e.message;
          return "Failed to load ride details";
        })();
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
  }, [rideIdFromQuery]);

  async function acceptRide() {
    if (!ride?.ride_id) return;
    setActionLoading(true);
    setError(null);

    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:3000/api"}/rides/driver-accept`, {
        method: "POST",
        headers: {
          Authorization: localStorage.getItem("aasra_access_token") ? `Bearer ${localStorage.getItem("aasra_access_token")}` : "",
        },
        body: JSON.stringify({ ride_id: ride.ride_id }),
      });

      setError(null);
      // TODO: navigate to active ride screen when backend supports it.
    } catch (e: unknown) {
      const msg = (() => {
        if (e instanceof ApiError) return e.message;
        if (e instanceof Error) return e.message;
        return "Failed to accept ride";
      })();
      setError(msg);
    } finally {
      setActionLoading(false);
    }
  }

  function rejectRide() {
    // TODO: backend reject endpoint unknown.
    // Keep placeholder UX.
    window.history.back();
  }

  const rideDistance = ride?.estimated_distance ?? ride?.estimated_distance_km;
  const rideDuration = ride?.estimated_duration_minutes ?? ride?.eta_minutes;

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-10 pt-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl border border-primary/20 bg-primary/10">🧾</div>
            <div>
              <h1 className="text-base font-bold text-text">Ride Details</h1>
              <div className="mt-0.5 text-[12px] text-muted">Review pickup, destination and pricing</div>
            </div>
          </div>
        </div>
        <Badge variant="outline" className="rounded-full">Request</Badge>
      </header>

      {error ? (
        <div className="mt-4 rounded-3xl border border-danger bg-card/40 p-3 text-sm text-danger">{error}</div>
      ) : null}

      {loading ? (
        <div className="mt-4 rounded-3xl border border-border bg-card/40 p-4 animate-pulse">
          <div className="h-5 w-52 rounded bg-muted" />
          <div className="mt-3 h-4 w-full rounded bg-muted/60" />
          <div className="mt-2 h-4 w-full rounded bg-muted/60" />
          <div className="mt-2 h-4 w-full rounded bg-muted/60" />
        </div>
      ) : null}

      {!loading && ride ? (
        <div className="mt-4 grid gap-3">
          <section className="rounded-3xl border border-border bg-card/40 p-4">
            <div className="text-sm font-semibold text-text">Pickup</div>
            <div className="mt-2 text-sm font-semibold break-words">{ride.pickup_address ?? "—"}</div>
          </section>

          <section className="rounded-3xl border border-border bg-card/40 p-4">
            <div className="text-sm font-semibold text-text">Destination</div>
            <div className="mt-2 text-sm font-semibold break-words">{ride.drop_address ?? "—"}</div>
          </section>

          <section className="rounded-3xl border border-border bg-card/40 p-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-[11px] text-muted">Passenger</div>
                <div className="mt-1 text-sm font-semibold break-words">{ride.passenger_name ?? "—"}</div>
              </div>
              <div>
                <div className="text-[11px] text-muted">Ride Type</div>
                <div className="mt-1 text-sm font-semibold">{ride.ride_type ?? "—"}</div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-border bg-background/20 p-3">
                <div className="text-[11px] text-muted">Estimated Distance</div>
                <div className="mt-1 text-sm font-semibold">{formatKm(rideDistance)}</div>
              </div>
              <div className="rounded-2xl border border-border bg-background/20 p-3">
                <div className="text-[11px] text-muted">Estimated Duration</div>
                <div className="mt-1 text-sm font-semibold">{formatDuration(rideDuration)}</div>
              </div>
            </div>

            <div className="mt-3 rounded-2xl border border-border bg-background/20 p-3">
              <div className="text-[11px] text-muted">Estimated Fare</div>
              <div className="mt-1 text-sm font-semibold">{formatFare(ride.estimated_fare_amount, ride.estimated_fare_currency)}</div>
            </div>

            {ride.ride_id ? (
              <div className="mt-3 text-[11px] text-muted">
                Ride ID: <span className="font-semibold text-text">{ride.ride_id}</span>
              </div>
            ) : null}
          </section>

          <section className="rounded-3xl border border-border bg-card/30 p-4">
            <div className="grid grid-cols-2 gap-3">
              <Button className="rounded-2xl" disabled={actionLoading} onClick={() => void acceptRide()}>
                {actionLoading ? "Accepting…" : "Accept Ride"}
              </Button>
              <Button variant="outline" className="rounded-2xl" disabled={actionLoading} onClick={rejectRide}>
                Reject
              </Button>
            </div>
            <div className="mt-2 text-[11px] text-muted">
              API: <span className="font-semibold text-text">POST /api/rides/driver-accept</span>
              <div className="mt-1">TODO: wire ride accept navigation to active ride.</div>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}

