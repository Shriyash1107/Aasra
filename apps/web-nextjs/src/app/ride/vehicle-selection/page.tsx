"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { apiFetch, ApiError } from "@/lib/api";

type VehicleKey = "bike" | "scooter" | "auto" | "cab";

type FareEstimateResponse = {
  ride_pricing?: {
    fare_estimate_amount?: number;
    currency?: string;
  };
  eta_minutes?: number | null;
  confidence?: unknown;
  [k: string]: unknown;
};

type VehicleOption = {
  key: VehicleKey;
  label: string;
  etaMinutes: number | null;
  fare: { amount: number; currency: string } | null;
  loading: boolean;
  error: string | null;
};

function parseQuery() {
  if (typeof window === "undefined") return null;
  const qp = new URLSearchParams(window.location.search);
  const pickup = qp.get("pickup") ?? "";
  const destination = qp.get("destination") ?? "";
  return { pickup, destination };
}

export default function RideVehicleSelectionPage() {
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [loadInit, setLoadInit] = useState(true);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [selected, setSelected] = useState<VehicleKey | null>(null);

  const [vehicles, setVehicles] = useState<Record<VehicleKey, VehicleOption>>({
    bike: { key: "bike", label: "Bike", etaMinutes: null, fare: null, loading: false, error: null },
    scooter: { key: "scooter", label: "Scooter", etaMinutes: null, fare: null, loading: false, error: null },
    auto: { key: "auto", label: "Auto", etaMinutes: null, fare: null, loading: false, error: null },
    cab: { key: "cab", label: "Cab", etaMinutes: null, fare: null, loading: false, error: null },
  });

  useEffect(() => {
    const parsed = parseQuery();
    if (parsed) {
      setPickup(parsed.pickup);
      setDestination(parsed.destination);
    }
    setLoadInit(false);
  }, []);

  const canEstimate = useMemo(() => pickup.trim().length > 0 && destination.trim().length > 0, [pickup, destination]);

  async function estimateForVehicle(vehicle_type: VehicleKey) {
    if (!canEstimate) return;

    setVehicles((prev) => ({
      ...prev,
      [vehicle_type]: { ...prev[vehicle_type], loading: true, error: null },
    }));

    try {
      const res = await apiFetch<FareEstimateResponse>("/rides/fare-estimate", {
        method: "POST",
        body: JSON.stringify({
          vehicle_type,
          pickup_address: pickup,
          drop_address: destination,
        }),
      });

      const amount = Number(res?.ride_pricing?.fare_estimate_amount ?? 0);
      const currency = String(res?.ride_pricing?.currency ?? "INR");
      const eta = res?.eta_minutes ?? null;

      setVehicles((prev) => ({
        ...prev,
        [vehicle_type]: {
          ...prev[vehicle_type],
          loading: false,
          error: null,
          etaMinutes: typeof eta === "number" ? eta : null,
          fare: { amount, currency },
        },
      }));
    } catch (e: unknown) {
      const msg = e instanceof ApiError ? e.message : "Failed to estimate fare";
      setVehicles((prev) => ({
        ...prev,
        [vehicle_type]: { ...prev[vehicle_type], loading: false, error: msg },
      }));
    }
  }

  useEffect(() => {
    if (!canEstimate) return;
    void estimateForVehicle("bike");
    void estimateForVehicle("scooter");
    void estimateForVehicle("auto");
    void estimateForVehicle("cab");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canEstimate]);

  const continueEnabled = !!selected && canEstimate;

  function formatFare(v: VehicleOption) {
    if (!v.fare) return "—";
    const amount = v.fare.amount;
    const cur = v.fare.currency;
    return `${cur} ${amount.toFixed(0)}`;
  }

  function formatEta(v: VehicleOption) {
    if (v.etaMinutes == null) return "—";
    return `${v.etaMinutes} min`;
  }

  async function onContinueConfirm() {
    setError(null);
    setSuccess(null);
    if (!selected) {
      setError("Select a vehicle type");
      return;
    }
    try {
      const qp = new URLSearchParams();
      qp.set("pickup", pickup);
      qp.set("destination", destination);
      qp.set("vehicle_type", selected);
      window.location.href = `/ride/confirm?${qp.toString()}`;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to continue";
      setError(msg);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 pb-10 pt-6">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-primary/15 border border-primary/25">🚘</div>
          <div>
            <div className="text-sm font-semibold text-text">Vehicle selection</div>
            <div className="text-[11px] text-muted">Choose your ride</div>
          </div>
        </div>
        <Badge variant="outline">Step 2/3</Badge>
      </header>

      <div className="mt-5 grid gap-4">
        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="text-xs font-semibold text-muted">Pickup & destination</div>
          <div className="mt-2 grid gap-2">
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
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold text-muted">Vehicles</div>
            <div className="text-[11px] text-muted">ETA + Fare estimate</div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {(
              [
                vehicles.bike,
                vehicles.scooter,
                vehicles.auto,
                vehicles.cab,
              ] as VehicleOption[]
            ).map((v) => {
              const isActive = selected === v.key;
              return (
                <button
                  key={v.key}
                  type="button"
                  className={`rounded-3xl border p-4 text-left transition ${
                    isActive ? "border-primary/60 bg-primary/10" : "border-border bg-background/30 hover:bg-background"
                  }`}
                  onClick={() => setSelected(v.key)}
                >
                  <div className="text-sm font-semibold">{v.label}</div>
                  <div className="mt-2 grid gap-1">
                    <div className="text-[11px] text-muted">ETA</div>
                    <div className="text-sm font-semibold">{formatEta(v)}</div>
                  </div>
                  <div className="mt-3 grid gap-1">
                    <div className="text-[11px] text-muted">Estimated fare</div>
                    <div className="text-sm font-semibold">{formatFare(v)}</div>
                  </div>
                  {v.loading ? <div className="mt-3 text-[11px] text-muted">Estimating…</div> : null}
                  {v.error ? <div className="mt-3 text-[11px] text-danger">{v.error}</div> : null}
                </button>
              );
            })}
          </div>
        </div>

        {error ? <div className="rounded-2xl border border-danger bg-card/40 p-3 text-sm text-danger">{error}</div> : null}
        {success ? <div className="rounded-2xl border border-primary bg-card/40 p-3 text-sm text-primary">{success}</div> : null}
      </div>

      <div className="mt-auto pb-2 pt-5">
        <Button
          className="w-full rounded-2xl"
          onClick={() => void onContinueConfirm()}
          disabled={!continueEnabled || loadInit}
        >
          Continue
        </Button>
      </div>
    </div>
  );
}

