"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";

type FareEstimate = {
  ride_pricing?: {
    fare_estimate_amount?: number;
    currency?: string;
  };
  eta_minutes?: number | null;
};

export default function RideConfirmPage() {
  const [pickup, setPickup] = useState<string>("");
  const [destination, setDestination] = useState<string>("");
  const [vehicleType, setVehicleType] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [fare, setFare] = useState<{ amount: number; currency: string } | null>(null);
  const [etaMinutes, setEtaMinutes] = useState<number | null>(null);

  useEffect(() => {
    const qp = new URLSearchParams(window.location.search);
    setPickup(qp.get("pickup") ?? "");
    setDestination(qp.get("destination") ?? "");
    setVehicleType(qp.get("vehicle_type") ?? "");
  }, []);

  const canBook = useMemo(() => {
    return pickup.trim().length > 0 && destination.trim().length > 0 && vehicleType.trim().length > 0;
  }, [pickup, destination, vehicleType]);

  useEffect(() => {
    if (!canBook) return;
    // Preload fare so confirm screen shows something immediately.
    void (async () => {
      try {
        const res = await apiFetch<FareEstimate>("/rides/fare-estimate", {
          method: "POST",
          body: JSON.stringify({
            vehicle_type: vehicleType,
            pickup_address: pickup,
            drop_address: destination,
          }),
        });
        const amount = Number(res?.ride_pricing?.fare_estimate_amount ?? 0);
        const currency = String(res?.ride_pricing?.currency ?? "INR");
        const eta = res?.eta_minutes ?? null;
        setFare({ amount, currency });
        setEtaMinutes(typeof eta === "number" ? eta : null);
      } catch {
        // ignore preload failure
      }
    })();
  }, [canBook, destination, pickup, vehicleType]);

  async function onBookRide() {
    setError(null);
    setSuccess(null);

    if (!canBook) {
      setError("Missing ride details.");
      return;
    }

    setLoading(true);
    try {
      // Backend DTO expects CreateRideDto fields; we follow the existing controller DTO.
      // TODO: Align payload keys with CreateRideDto fields if they differ.
      const res = await apiFetch<any>("/rides/create", {
        method: "POST",
        body: JSON.stringify({
          vehicle_type: vehicleType,
          pickup_address: pickup,
          drop_address: destination,
        }),
      });

      setSuccess("Ride booked. Matching in progress.");

      // Optional navigation to active ride screen can be added later.
      window.location.href = "/dashboard";
    } catch (e: unknown) {
      const msg = e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Failed to book ride";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 pb-10 pt-6">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-primary/15 border border-primary/25">✅</div>
          <div>
            <div className="text-sm font-semibold text-text">Confirm ride</div>
            <div className="text-[11px] text-muted">Review and book</div>
          </div>
        </div>
        <Badge variant="outline">Step 3/3</Badge>
      </header>

      <div className="mt-6 grid gap-4">
        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="text-xs font-semibold text-muted">Pickup & destination</div>
          <div className="mt-3 grid gap-2">
            <div className="rounded-2xl bg-background border border-border p-3">
              <div className="text-[11px] text-muted">Pickup</div>
              <div className="text-sm font-semibold break-all">{pickup || "—"}</div>
            </div>
            <div className="rounded-2xl bg-background border border-border p-3">
              <div className="text-[11px] text-muted">Destination</div>
              <div className="text-sm font-semibold break-all">{destination || "—"}</div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="text-xs font-semibold text-muted">Vehicle</div>
          <div className="mt-3 grid gap-2">
            <div className="rounded-2xl bg-background border border-border p-3">
              <div className="text-[11px] text-muted">Vehicle type</div>
              <div className="text-sm font-semibold capitalize">{vehicleType || "—"}</div>
            </div>
            <div className="rounded-2xl bg-background border border-border p-3">
              <div className="text-[11px] text-muted">ETA</div>
              <div className="text-sm font-semibold">{etaMinutes == null ? "—" : `${etaMinutes} min`}</div>
            </div>
            <div className="rounded-2xl bg-background border border-border p-3">
              <div className="text-[11px] text-muted">Estimated fare</div>
              <div className="text-sm font-semibold">
                {fare ? `${fare.currency} ${fare.amount.toFixed(0)}` : "—"}
              </div>
            </div>
          </div>
        </div>

        {error ? <div className="rounded-2xl border border-danger bg-card/40 p-3 text-sm text-danger">{error}</div> : null}
        {success ? <div className="rounded-2xl border border-primary bg-card/40 p-3 text-sm text-primary">{success}</div> : null}
      </div>

      <div className="mt-auto pb-2 pt-5">
        <Button className="w-full rounded-2xl" onClick={() => void onBookRide()} disabled={!canBook || loading}>
          {loading ? "Booking…" : "Book Ride"}
        </Button>
      </div>
    </div>
  );
}

