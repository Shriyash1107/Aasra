"use client";

import { useEffect, useMemo, useState } from "react";

import { Badge } from "../../../../components/ui/badge";
import { Button } from "../../../../components/ui/button";
import { Modal } from "../../../../components/ui/modal";

import { ApiError } from "../../../../lib/api";
import { MapPlaceholder } from "../../../../components/map/map-placeholder";

import { ProgressPill } from "../../../../components/ride/progress-pill";




type DriverActiveRideState = {
  ride_id?: string;
  status?: string;
  eta_minutes?: number | null;

  passenger?: {
    name?: string;
    rating?: number | null;
  };

  pickup_address?: string;
  drop_address?: string;

  fare_amount?: number;
  fare_currency?: string;

  distance_km?: number;
  duration_minutes?: number;
};

function formatKm(v: number | undefined | null): string {
  if (typeof v !== "number" || Number.isNaN(v)) return "—";
  return `${v.toFixed(1)} km`;
}

function formatDuration(v: number | undefined | null): string {
  if (typeof v !== "number" || Number.isNaN(v)) return "—";
  return `${v} min`;
}

function formatFare(v: number | undefined | null, currency?: string | null): string {
  if (typeof v !== "number" || Number.isNaN(v)) return "—";
  const cur = currency ?? "INR";
  return `${cur} ${v.toFixed(0)}`;
}

function statusToToneAndLabel(status?: string) {
  const s = status ?? "requested";
  const norm = s.toLowerCase();

  if (norm.includes("accepted") || norm.includes("driver")) {
    return { tone: "default" as const, label: "Driver accepted" };
  }
  if (norm.includes("arriving") || norm.includes("pickup")) {
    return { tone: "default" as const, label: "Arriving" };
  }
  if (norm.includes("in_progress") || norm.includes("ongoing") || norm.includes("started")) {
    return { tone: "default" as const, label: "In progress" };
  }
  if (norm.includes("completed") || norm.includes("done")) {
    return { tone: "outline" as const, label: "Completed" };
  }


  return { tone: "outline" as const, label: s };
}

export default function DriverActiveRidePage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [ride, setRide] = useState<DriverActiveRideState | null>(null);

  // ride_id expected from navigation (driver activates from driver/active ride requests details).
  const rideId = useMemo(() => {
    if (typeof window === "undefined") return "";
    const qp = new URLSearchParams(window.location.search);
    return qp.get("ride_id") ?? "";
  }, []);

  const statusBadge = useMemo(() => statusToToneAndLabel(ride?.status), [ride?.status]);

  const progress = useMemo(() => {
    const s = ride?.status?.toLowerCase() ?? "";
    if (s.includes("started") || s.includes("in_progress") || s.includes("ongoing")) return 80;
    if (s.includes("accepted") || s.includes("arriving") || s.includes("pickup")) return 60;
    if (s.includes("requested") || s.includes("search") || !s) return 25;
    if (s.includes("completed") || s.includes("done")) return 100;
    return 20;
  }, [ride?.status]);

  const etaLabel = useMemo(() => {
    const eta = ride?.eta_minutes;
    if (eta == null) return "—";
    if (typeof eta !== "number") return "—";
    if (eta <= 0) return "Arriving";
    return `${eta} min`;
  }, [ride?.eta_minutes]);

  // Emergency hold-to-confirm UI
  const [holdMs, setHoldMs] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);
  const EMERGENCY_HOLD_MS = 3000;

  // Loading and success states for start/end
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError(null);
      setSuccessMessage(null);

      try {
        if (!rideId) {
          // TODO: wire backend endpoint for fetching driver active ride by auth context.
          if (!mounted) return;
          setRide({ status: "active", eta_minutes: null });
          return;
        }

        // TODO: backend endpoint does not exist in provided API list.
        // Uncomment once available:
        // const data = await apiFetch<DriverActiveRideState>(`/rides/driver-active?ride_id=${encodeURIComponent(rideId)}`)
        // setRide(data)

        if (!mounted) return;
        setRide({ ride_id: rideId, status: "accepted", eta_minutes: null });
      } catch (e: unknown) {
        if (!mounted) return;
        const msg = (() => {
          if (e instanceof ApiError) return e.message;
          if (e instanceof Error) return e.message;
          return "Failed to load active ride";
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
  }, [rideId]);

  function startHold() {
    setIsHolding(true);
    setHoldMs(0);
    const startedAt = Date.now();

    const tick = () => {
      const elapsed = Date.now() - startedAt;
      setHoldMs(Math.min(elapsed, EMERGENCY_HOLD_MS));
      if (elapsed >= EMERGENCY_HOLD_MS) {
        setIsHolding(false);
        setEmergencyModalOpen(true);
        return;
      }
      window.requestAnimationFrame(tick);
    };

    window.requestAnimationFrame(tick);
  }

  function cancelHold() {
    setIsHolding(false);
    setHoldMs(0);
  }

  async function startRide() {
    if (!ride?.ride_id) return;
    setActionLoading("start");
    setError(null);
    setSuccessMessage(null);

    try {
      // TODO: backend endpoint to start ride for driver.
      // await apiFetch('/rides/driver-start', { method:'POST', body: JSON.stringify({ ride_id: ride.ride_id })})
      setSuccessMessage("Ride started. (TODO: backend integration)");
    } catch (e: unknown) {
      const msg = (() => {
        if (e instanceof ApiError) return e.message;
        if (e instanceof Error) return e.message;
        return "Failed to start ride";
      })();
      setError(msg);
    } finally {

      setActionLoading(null);
    }
  }

  async function endRide() {
    if (!ride?.ride_id) return;
    setActionLoading("end");
    setError(null);
    setSuccessMessage(null);

    try {
      // TODO: backend endpoint to end ride for driver.
      // await apiFetch('/rides/driver-end', { method:'POST', body: JSON.stringify({ ride_id: ride.ride_id })})
      setSuccessMessage("Ride ended. (TODO: backend integration)");
    } catch (e: unknown) {
      const msg = (() => {
        if (e instanceof ApiError) return e.message;
        if (e instanceof Error) return e.message;
        return "Failed to end ride";
      })();
      setError(msg);
    } finally {

      setActionLoading(null);
    }
  }

  async function callPassenger() {
    // TODO: backend endpoint for driver calling passenger (if any) or integrate with phone.
  }

  async function shareTrip() {
    // TODO: create real trip share URL when backend supports ride tracking.
    try {
      if (!ride?.ride_id) return;
      const url = `${window.location.origin}/driver/active-ride?ride_id=${encodeURIComponent(ride.ride_id)}`;
      await navigator.clipboard.writeText(url);
      setSuccessMessage("Trip link copied.");
    } catch {
      setSuccessMessage(null);
    }


  }

  async function emergencyConfirm() {
    setActionLoading("emergency");
    setError(null);

    try {
      // TODO: backend SOS endpoint for driver active ride.
      // await apiFetch('/rides/driver-sos', { method:'POST', body: JSON.stringify({ ride_id: ride?.ride_id })})
      setSuccessMessage("Emergency alert sent. (TODO: backend integration)");
      setEmergencyModalOpen(false);
    } catch (e: unknown) {
      const msg = (() => {
        if (e instanceof ApiError) return e.message;
        if (e instanceof Error) return e.message;
        return "Failed to trigger emergency";
      })();
      setError(msg);
    } finally {

      setActionLoading(null);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 pb-10 pt-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/15 border border-primary/25">🚕</div>
            <div>
              <div className="text-sm font-semibold text-text">Active Ride</div>
              <div className="text-[11px] text-muted">Driver mode</div>
            </div>
          </div>
        </div>
        <Badge variant={statusBadge.tone === "default" ? "default" : "outline"} className={statusBadge.tone === "default" ? "rounded-full" : "rounded-full"}>
          {statusBadge.label}
        </Badge>
      </header>

      <section className="mt-4 rounded-3xl border border-border bg-card/40 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] text-muted">ETA</div>
            <div className="mt-1 text-base font-semibold text-text">{loading ? "Loading…" : etaLabel}</div>
          </div>
          <ProgressPill value={progress} />
        </div>
        <div className="mt-3">
          <div className="text-[11px] text-muted">Trip progress</div>
          <div className="mt-2 w-full rounded-full bg-border/60 h-2 overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-muted">
            <span>Pickup</span>
            <span>On route</span>
            <span>Done</span>
          </div>
        </div>
      </section>

      <section className="mt-4 rounded-3xl border border-border bg-card/40 p-4">
        <div className="text-sm font-semibold text-text">Passenger</div>

        <div className="mt-3 grid gap-3">
          <div className="rounded-2xl bg-background border border-border p-3">
            <div className="text-[11px] text-muted">Passenger Name</div>
            <div className="mt-1 text-sm font-semibold break-words">{loading ? "Loading…" : ride?.passenger?.name ?? "—"}</div>
          </div>
          <div className="rounded-2xl bg-background border border-border p-3">
            <div className="text-[11px] text-muted">Rating</div>
            <div className="mt-1 text-sm font-semibold">
              {ride?.passenger?.rating == null ? "—" : `★ ${ride.passenger.rating.toFixed(1)}`}
            </div>
          </div>
          <div className="rounded-2xl bg-background border border-border p-3">
            <div className="text-[11px] text-muted">Pickup</div>
            <div className="mt-1 text-sm font-semibold break-words">{loading ? "Loading…" : ride?.pickup_address ?? "—"}</div>
          </div>
          <div className="rounded-2xl bg-background border border-border p-3">
            <div className="text-[11px] text-muted">Destination</div>
            <div className="mt-1 text-sm font-semibold break-words">{loading ? "Loading…" : ride?.drop_address ?? "—"}</div>
          </div>
        </div>
      </section>

      <section className="mt-4 rounded-3xl border border-border bg-card/40 p-4">
        <div className="text-sm font-semibold text-text">Trip Information</div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-background border border-border p-3">
            <div className="text-[11px] text-muted">Ride ID</div>
            <div className="mt-1 text-sm font-semibold break-all">{loading ? "—" : ride?.ride_id ?? "—"}</div>
          </div>
          <div className="rounded-2xl bg-background border border-border p-3">
            <div className="text-[11px] text-muted">Distance</div>
            <div className="mt-1 text-sm font-semibold">{loading ? "—" : formatKm(ride?.distance_km)}</div>
          </div>
          <div className="rounded-2xl bg-background border border-border p-3">
            <div className="text-[11px] text-muted">Duration</div>
            <div className="mt-1 text-sm font-semibold">{loading ? "—" : formatDuration(ride?.duration_minutes)}</div>
          </div>
          <div className="rounded-2xl bg-background border border-border p-3">
            <div className="text-[11px] text-muted">Estimated Fare</div>
            <div className="mt-1 text-sm font-semibold">{loading ? "—" : formatFare(ride?.fare_amount, ride?.fare_currency)}</div>
          </div>
        </div>
      </section>

      <section className="mt-4 rounded-3xl border border-border bg-card/40 p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-text">Map</div>
            <div className="text-[11px] text-muted">TODO: Google Maps integration</div>
          </div>
        </div>

        <div className="mt-3 rounded-2xl border border-border bg-background/30 p-3">
          <div className="h-64 w-full overflow-hidden rounded-xl border border-border bg-background/20">
            {/* Map container */}
            <MapPlaceholder />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-muted">
            <div className="rounded-2xl border border-border bg-background/20 p-3">Driver marker placeholder</div>
            <div className="rounded-2xl border border-border bg-background/20 p-3">Passenger marker placeholder</div>
          </div>

          <div className="mt-2 rounded-2xl border border-border bg-background/20 p-3 text-[11px] text-muted">
            Route placeholder (no fake route). TODO: render polyline once backend provides route geometry.
          </div>
        </div>
      </section>

      <section className="mt-4 rounded-3xl border border-border bg-card/40 p-4">
        <div className="grid grid-cols-2 gap-3">
          <Button className="rounded-2xl" disabled={!!actionLoading} onClick={() => void startRide()}>
            {actionLoading === "start" ? "Starting…" : "Start Ride"}
          </Button>
          <Button variant="outline" className="rounded-2xl" disabled={!!actionLoading} onClick={() => void endRide()}>
            {actionLoading === "end" ? "Ending…" : "End Ride"}
          </Button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <Button variant="outline" className="rounded-2xl" disabled={!!actionLoading} onClick={() => void callPassenger()}>
            Call Passenger
          </Button>
          <Button variant="outline" className="rounded-2xl" disabled={!!actionLoading} onClick={() => void shareTrip()}>
            Share Trip
          </Button>
        </div>

        <div className="mt-3 text-[11px] text-muted">
          TODO: add backend endpoints for driver ride lifecycle + communication.
        </div>
      </section>

      {error ? (
        <div className="mt-4 rounded-3xl border border-danger bg-card/40 p-3 text-sm text-danger">{error}</div>
      ) : null}

      {successMessage ? (
        <div className="mt-4 rounded-3xl border border-primary/30 bg-primary/10 p-3 text-sm text-text">{successMessage}</div>
      ) : null}

      <div className="mt-auto pb-2 pt-6">
        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-text">Emergency</div>
              <div className="text-[11px] text-muted">Hold for 3 seconds</div>
            </div>
            <div className="text-[11px] text-muted">{isHolding ? `${Math.ceil((EMERGENCY_HOLD_MS - holdMs) / 1000)}s` : ""}</div>
          </div>

          <button
            type="button"
            className="mt-3 h-14 w-full rounded-[20px] bg-danger text-white font-extrabold tracking-wide shadow-lg"
            onMouseDown={() => startHold()}
            onMouseUp={() => cancelHold()}
            onMouseLeave={() => cancelHold()}
            onTouchStart={() => startHold()}
            onTouchEnd={() => cancelHold()}
          >
            Emergency Alert
          </button>
        </div>
      </div>

      <Modal open={emergencyModalOpen} onOpenChange={setEmergencyModalOpen}>
        <div className="p-1">
          <div className="text-base font-semibold">Confirm emergency alert</div>
          <div className="mt-2 text-[13px] text-muted">
            This will notify the safety team and emergency contacts. (TODO: backend SOS integration)
          </div>

          {error ? <div className="mt-3 text-[12px] text-danger">{error}</div> : null}

          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button variant="outline" className="rounded-2xl" onClick={() => setEmergencyModalOpen(false)}>
              Cancel
            </Button>
            <Button className="rounded-2xl" disabled={actionLoading === "emergency"} onClick={() => void emergencyConfirm()}>
              {actionLoading === "emergency" ? "Sending…" : "Confirm"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

