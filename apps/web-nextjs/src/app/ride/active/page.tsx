"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { ApiError } from "@/lib/api";
import CurrentLocationMap from "@/components/maps/CurrentLocationMap";
import RouteMap from "@/components/maps/RouteMap";
import type { LatLngLiteral, MapMarker, DistanceEtaResult } from "@/lib/maps";

import { ProgressPill } from "@/components/ride/progress-pill";
import { DriverCard } from "@/components/ride/driver-card";
import { useSafetyActions } from "@/hooks/useSafetyActions";
import { useSOS } from "@/hooks/useSOS";

type RideStatusTone = "default" | "outline";


type ActiveRideState = {
  ride_id?: string;
  status?: string;
  driver?: {
    name?: string;
    photo_url?: string;
    vehicle_type?: string;
    vehicle_number?: string;
    rating?: number;
  };
  pickup_address?: string;
  drop_address?: string;
  fare_amount?: number;
  fare_currency?: string;
  eta_minutes?: number | null;
};

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export default function RideActivePage() {
  const [ride, setRide] = useState<ActiveRideState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const rideIdFromQuery = useMemo(() => {
    if (typeof window === "undefined") return "";
    const qp = new URLSearchParams(window.location.search);
    return qp.get("ride_id") ?? "";
  }, []);

  const {
    notifyEmergencyContacts,
    notifySafetyTeam,
    shareLiveLocation,
  } = useSafetyActions();

  const {
    isArmed,
    countdown,
    isModalOpen,
    armForSOS,
    cancelSOS,
    confirmSOS,
    closeModal,
  } = useSOS({
    onConfirmed: async () => {
      // TODO: wire to backend SOS endpoint once available.
      // These calls are UI hooks; backend endpoints may not exist yet.
      try {
        await Promise.allSettled([
          shareLiveLocation(),
          notifyEmergencyContacts(),
          notifySafetyTeam(),
        ]);
      } catch {
        // ignore
      }

      // Optional: TODO call backend with ride_id after endpoint exists.
      // await apiFetch('/rides/sos', { method: 'POST', body: JSON.stringify({ ride_id: ... }) })
    },
  });

  const cancelTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        if (!rideIdFromQuery) {
          // TODO: add a GET /api/rides/active or /api/rides/status endpoint.
          // Without a ride-id/status endpoint, we cannot fetch live ride data.
          if (!mounted) return;
          setRide({ status: "active", eta_minutes: null });
          return;
        }

        // TODO: backend endpoint does not exist in provided API list.
        // Attempting will break if not present; keep UI working without it.
        // Uncomment once endpoint exists:
        // const data = await apiFetch<ActiveRideState>(`/rides/active?ride_id=${encodeURIComponent(rideIdFromQuery)}`);
        // if (!mounted) return;
        // setRide(data);

        await sleep(250);
        if (!mounted) return;
        setRide({ ride_id: rideIdFromQuery, status: "requested", eta_minutes: null });
      } catch (e) {
        if (!mounted) return;
        const msg = e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Failed to load active ride";
        setError(msg);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void load();

    return () => {
      mounted = false;
      if (cancelTimerRef.current) window.clearTimeout(cancelTimerRef.current);
    };
  }, [rideIdFromQuery]);

  const statusBadge = useMemo(() => {
    const s = ride?.status ?? "requested";
    const norm = s.toLowerCase();
    if (norm.includes("accepted") || norm.includes("driver")) return { label: "Driver accepted", tone: "primary" };
    if (norm.includes("arriving") || norm.includes("pickup")) return { label: "Arriving", tone: "primary" };
    if (norm.includes("requested")) return { label: "Searching driver", tone: "outline" };
    return { label: s, tone: "outline" };
  }, [ride?.status]);

  const progress = useMemo(() => {
    const s = ride?.status?.toLowerCase() ?? "";
    if (s.includes("accepted") || s.includes("arriving") || s.includes("pickup")) return 60;
    if (s.includes("requested") || s.includes("search")) return 25;
    if (s.includes("ongoing") || s.includes("in_progress")) return 80;
    return 20;
  }, [ride?.status]);

  const etaLabel = useMemo(() => {
    const eta = ride?.eta_minutes;
    if (eta == null) return "—";
    if (eta <= 0) return "Arriving";
    return `${eta} min`;
  }, [ride?.eta_minutes]);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 pb-8 pt-5">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/15 border border-primary/25">🚕</div>
          <div>
            <div className="text-sm font-semibold text-text">Active ride</div>
            <div className="text-[11px] text-muted">Live progress & safety</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={statusBadge.tone === "primary" ? "default" : "outline"}>{statusBadge.label}</Badge>
        </div>
      </header>

      <section className="mt-4 rounded-3xl border border-border bg-card/40 p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] text-muted">Estimated arrival</div>
            <div className="text-base font-semibold">{loading ? "Loading…" : etaLabel}</div>
          </div>
          <ProgressPill value={progress} />
        </div>

        <div className="mt-3">
          <div className="text-[11px] text-muted">Ride progress</div>
          <div className="mt-2 w-full rounded-full bg-border/60 h-2 overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-muted">
            <span>Pickup</span>
            <span>On the way</span>
            <span>Complete</span>
          </div>
        </div>
      </section>

      <section className="mt-4">
        <DriverCard loading={loading} ride={ride} />
      </section>

      <section className="mt-4 rounded-3xl border border-border bg-card/40 p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-muted">Ride information</div>
            <div className="text-[11px] text-muted">Pickup → Destination</div>
          </div>
        </div>

        <div className="mt-3 grid gap-2">
          <div className="rounded-2xl bg-background border border-border p-3">
            <div className="text-[11px] text-muted">Pickup</div>
            <div className="text-sm font-semibold break-words">{loading ? "Loading…" : ride?.pickup_address ?? "—"}</div>
          </div>
          <div className="rounded-2xl bg-background border border-border p-3">
            <div className="text-[11px] text-muted">Destination</div>
            <div className="text-sm font-semibold break-words">{loading ? "Loading…" : ride?.drop_address ?? "—"}</div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-background border border-border p-3">
              <div className="text-[11px] text-muted">Fare</div>
              <div className="text-sm font-semibold">
                {loading
                  ? "Loading…"
                  : ride?.fare_amount == null
                    ? "—"
                    : `${ride?.fare_currency ?? "INR"} ${Number(ride.fare_amount).toFixed(0)}`}
              </div>
            </div>
            <div className="rounded-2xl bg-background border border-border p-3">
              <div className="text-[11px] text-muted">Ride ID</div>
              <div className="text-sm font-semibold break-all">{loading ? "—" : ride?.ride_id ?? "—"}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-4">
        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-muted">Map</div>
              <div className="text-[11px] text-muted">Live tracking (placeholder)</div>
            </div>
            <Button
              variant="outline"
              className="rounded-full px-3 py-2 text-[12px]"
              onClick={() => {
                // TODO: open full-screen map view once backend supports route polyline.
                // window.location.href = '/ride/map'
              }}
            >
              Expand
            </Button>
          </div>

          <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-background/30">
            <div className="h-64 w-full overflow-hidden relative">
              <RouteMap
                className="h-full w-full"
                zoom={13}
                origin={undefined}
                destination={undefined}
                markers={[] as MapMarker[]}
                request={{ travelMode: "DRIVING" }}
                onDistanceEta={(result: DistanceEtaResult) => {
                  // Hook point for backend-driven ETA overrides.
                  // TODO: integrate backend-driven ETA overrides using ride_id + streaming.
                  void result;
                }}
              />

              {/* Current location / live tracking */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="h-full w-full">
                  <CurrentLocationMap
                    className="h-full w-full"
                    zoom={15}
                    markers={[] as MapMarker[]}
                    onLocation={(loc: LatLngLiteral) => {
                      // Hook point for streaming current location to backend.
                      // TODO: stream driver/passenger current location to backend via ride_id.
                      void loc;
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-border bg-background/20 p-3">
              <div className="text-[11px] text-muted">Live tracking</div>
              <div className="mt-1 text-[12px] text-text">
                TODO: hook backend ETA + risk zones overlay + marker updates (no fake coordinates/routes).
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-4">
        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant="outline"
              className="rounded-3xl"
              onClick={() => {
                // TODO: backend endpoint to call driver.
              }}
            >
              Call Driver
            </Button>
            <Button
              variant="outline"
              className="rounded-3xl"
              onClick={() => {
                // TODO: open share sheet with live trip link.
                void shareLiveLocation();
              }}
            >
              Share Trip
            </Button>
            <Button
              variant="destructive"
              className="rounded-3xl"
              onClick={() => {
                // TODO: backend endpoint to cancel ride.
                // await apiFetch('/rides/cancel', ...)
              }}
            >
              Cancel
            </Button>
          </div>

          <div className="mt-3">
            <Button
              variant="outline"
              className="w-full rounded-3xl"
              onClick={() => {
                window.location.href = "/safety";
              }}
            >
              Safety Center
            </Button>
          </div>
        </div>
      </section>

      {error ? (
        <div className="mt-4 rounded-2xl border border-danger bg-card/40 p-3 text-sm text-danger">{error}</div>
      ) : null}

      <Modal open={isModalOpen} onOpenChange={closeModal}>
        <div className="p-1">
          <div className="text-base font-semibold">Emergency alert triggered</div>
          <div className="mt-2 text-[13px] text-muted">
            SOS has been activated. We&apos;re notifying your emergency contacts and safety team.
          </div>
        </div>
      </Modal>

      <div className="fixed bottom-6 left-0 right-0 mx-auto w-full max-w-md px-4">
        <div className="relative">
          {isArmed ? (
            <div className="mb-3 rounded-3xl border border-danger bg-danger/10 p-3 text-center">
              <div className="text-[11px] text-danger">Hold to cancel</div>
              <div className="text-xl font-extrabold text-danger">{countdown || "3"}…</div>
            </div>
          ) : null}

          <button
            type="button"
            className="h-14 w-full rounded-[20px] bg-danger text-white font-extrabold tracking-wide shadow-lg"
            onMouseDown={() => armForSOS()}
            onMouseUp={() => cancelSOS()}
            onMouseLeave={() => cancelSOS()}
            onTouchStart={() => armForSOS()}
            onTouchEnd={() => cancelSOS()}
          >
            SOS
          </button>
        </div>
      </div>
    </div>
  );
}

