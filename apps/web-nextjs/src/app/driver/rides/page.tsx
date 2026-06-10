"use client";

import { useEffect, useMemo, useState } from "react";

import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";

import { ApiError } from "../../lib/api";

type RideRequest = {
  ride_id?: string;
  pickup_address?: string;
  drop_address?: string;
  estimated_distance_km?: number;
  estimated_distance?: number;
  estimated_fare_amount?: number;
  estimated_fare_currency?: string;
  passenger_name?: string;
  ride_type?: string;
};

function formatKm(v: number | undefined | null): string {
  if (typeof v !== "number" || Number.isNaN(v)) return "—";
  return `${v.toFixed(1)} km`;
}

function formatFare(amount: number | undefined | null, currency?: string | null): string {
  if (typeof amount !== "number" || Number.isNaN(amount)) return "—";
  const cur = currency ?? "INR";
  return `${cur} ${amount.toFixed(0)}`;
}

function RideCard({
  ride,
  onAccept,
  onReject,
  loading,
}: {
  ride: RideRequest;
  onAccept: () => void;
  onReject: () => void;
  loading: boolean;
}) {
  const rideId = ride.ride_id ?? "—";
  const pickup = ride.pickup_address ?? "—";
  const drop = ride.drop_address ?? "—";
  const distance = ride.estimated_distance ?? ride.estimated_distance_km;
  const fare = ride.estimated_fare_amount;

  return (
    <div className="rounded-3xl border border-border bg-card/40 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-text">Ride Request</div>
          <div className="mt-1 text-[11px] text-muted">ID: <span className="font-semibold text-text">{rideId}</span></div>
        </div>
        <Badge variant="outline" className="rounded-full">LIVE</Badge>
      </div>

      <div className="mt-4 grid gap-2">
        <div className="rounded-2xl border border-border bg-background/30 p-3">
          <div className="text-[11px] text-muted">Pickup</div>
          <div className="mt-1 text-sm font-semibold break-words">{pickup}</div>
        </div>
        <div className="rounded-2xl border border-border bg-background/30 p-3">
          <div className="text-[11px] text-muted">Destination</div>
          <div className="mt-1 text-sm font-semibold break-words">{drop}</div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-2xl border border-border bg-background/20 p-3">
            <div className="text-[11px] text-muted">Estimated Distance</div>
            <div className="mt-1 text-sm font-semibold">{formatKm(distance)}</div>
          </div>
          <div className="rounded-2xl border border-border bg-background/20 p-3">
            <div className="text-[11px] text-muted">Estimated Fare</div>
            <div className="mt-1 text-sm font-semibold">{formatFare(fare, ride.estimated_fare_currency)}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-2xl border border-border bg-background/20 p-3">
            <div className="text-[11px] text-muted">Passenger</div>
            <div className="mt-1 text-sm font-semibold break-words">{ride.passenger_name ?? "—"}</div>
          </div>
          <div className="rounded-2xl border border-border bg-background/20 p-3">
            <div className="text-[11px] text-muted">Ride Type</div>
            <div className="mt-1 text-sm font-semibold">{ride.ride_type ?? "—"}</div>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button className="rounded-2xl" disabled={loading} onClick={onAccept}>
          Accept Ride
        </Button>
        <Button variant="outline" className="rounded-2xl" disabled={loading} onClick={onReject}>
          Reject
        </Button>
      </div>
    </div>
  );
}

export default function DriverRideRequestsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rides, setRides] = useState<RideRequest[]>([]);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        // TODO: replace once backend provides driver ride requests endpoint.
        // For now, keep empty state.
        const data: RideRequest[] = [];
        if (!mounted) return;
        setRides(data);
      } catch (e: unknown) {
        if (!mounted) return;
        const msg = (() => {
          if (e instanceof ApiError) return e.message;
          if (e instanceof Error) return e.message;
          return "Failed to load ride requests";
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
  }, []);

  async function acceptRide(ride: RideRequest) {
    const rideId = ride.ride_id;
    if (!rideId) return;

    setActionLoading(rideId);
    setError(null);

    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:3000/api"}/rides/driver-accept`, {
        method: "POST",
        headers: {
          Authorization: localStorage.getItem("aasra_access_token") ? `Bearer ${localStorage.getItem("aasra_access_token")}` : "",
        },
        body: JSON.stringify({ ride_id: rideId }),
      });

      setRides((prev) => prev.filter((x) => (x.ride_id ?? "") !== rideId));
    } catch (e: unknown) {
      const msg = (() => {
        if (e instanceof ApiError) return e.message;
        if (e instanceof Error) return e.message;
        return "Failed to accept ride";
      })();
      setError(msg);
    } finally {
      setActionLoading(null);
    }
  }

  function rejectRide(ride: RideRequest) {
    // TODO: backend reject endpoint unknown.
    // For now, remove from list.
    setRides((prev) => prev.filter((x) => (x.ride_id ?? "") !== (ride.ride_id ?? "")));
  }

  const isEmpty = !loading && rides.length === 0;

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-10 pt-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl border border-primary/20 bg-primary/10">📨</div>
            <div>
              <h1 className="text-base font-bold text-text">Ride Requests</h1>
              <div className="mt-0.5 text-[12px] text-muted">Accept or reject incoming rides</div>
            </div>
          </div>
        </div>
        <Badge variant="outline" className="rounded-full">Driver</Badge>
      </header>

      {error ? (
        <div className="mt-4 rounded-3xl border border-danger bg-card/40 p-3 text-sm text-danger">{error}</div>
      ) : null}

      {loading ? (
        <div className="mt-4 rounded-3xl border border-border bg-card/40 p-4 animate-pulse">
          <div className="h-4 w-40 rounded bg-muted" />
          <div className="mt-3 h-4 w-full rounded bg-muted/60" />
          <div className="mt-2 h-4 w-full rounded bg-muted/60" />
        </div>
      ) : null}

      {!loading && isEmpty ? (
        <div className="mt-4 rounded-3xl border border-border bg-card/30 p-4">
          <div className="text-sm font-semibold text-text">No ride requests</div>
          <div className="mt-2 text-[12px] text-muted">When a passenger books, the request will appear here.</div>
          <div className="mt-3">
            <Badge variant="outline" className="rounded-full">Waiting…</Badge>
          </div>
        </div>
      ) : null}

      <div className="mt-4 grid gap-3">
        {rides.map((ride) => {
          const rideId = ride.ride_id ?? "";
          return (
            <RideCard
              key={rideId || JSON.stringify(ride)}
              ride={ride}
              loading={actionLoading === rideId}
              onAccept={() => void acceptRide(ride)}
              onReject={() => rejectRide(ride)}
            />
          );
        })}
      </div>

      <div className="mt-6 text-[11px] text-muted">
        API: <span className="font-semibold text-text">POST /api/rides/driver-accept</span>
        <div className="mt-1">TODO: wire ride-list endpoint for driver requests.</div>
      </div>
    </div>
  );
}

