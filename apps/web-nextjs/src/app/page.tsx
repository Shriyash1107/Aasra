"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

import { apiFetch } from "@/lib/api";

// UI-only page; backend endpoints may require DTO fields we have not fully aligned yet.


type Vehicle = {
  key: "bike" | "scooter" | "auto" | "cab";
  title: string;
  subtitle: string;
  priceHint: string;
};

type DestinationSuggestion = {
  id?: string;
  description?: string;
  address?: string;
  name?: string;
};

const VEHICLES: Vehicle[] = [
  { key: "bike", title: "Bike", subtitle: "Swift & affordable", priceHint: "from ₹" },
  { key: "scooter", title: "Scooter", subtitle: "Quick urban rides", priceHint: "from ₹" },
  { key: "auto", title: "Auto", subtitle: "Comfort for 2", priceHint: "from ₹" },
  { key: "cab", title: "Cab", subtitle: "Most spacious", priceHint: "from ₹" },
];

function CrimeHeatmapPreview() {
  return (
    <div className="rounded-2xl border border-border bg-card/60 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold">Crime Heatmap</div>
          <div className="mt-1 text-xs text-muted">Preview only (UI). Connect when backend is available.</div>
        </div>
        <Badge variant="outline">Preview</Badge>
      </div>
      <div className="mt-4 rounded-xl bg-background p-3">
        <div className="grid h-32 grid-cols-8 gap-1">
          {Array.from({ length: 64 }).map((_, i) => {
            const v = (i * 37) % 100;
            const opacity = v > 78 ? 0.95 : v > 55 ? 0.6 : v > 35 ? 0.28 : 0.12;
            const color = v > 78 ? "bg-danger" : v > 55 ? "bg-[#ff8a5c]" : v > 35 ? "bg-primary" : "bg-muted";
            return <div key={i} className={`${color} rounded-sm`} style={{ opacity }} />;
          })}
        </div>
      </div>
      <div className="mt-3 text-[11px] leading-relaxed text-muted">
        TODO: integrate real crime/unsafe zones data when the backend endpoint exists.
      </div>
    </div>
  );
}

function DestinationChip({ text, onClick }: { text: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-full border border-border bg-background px-4 py-2 text-left text-xs text-text transition hover:bg-card/60"
    >
      {text}
    </button>
  );
}

export default function HomePage() {
  const [mounted, setMounted] = useState(false);
  const [locationStatus, setLocationStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locationText, setLocationText] = useState<string>("Tap to get current location");

  const [destinationQuery, setDestinationQuery] = useState("");
  const [suggestions, setSuggestions] = useState<DestinationSuggestion[]>([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [destinationText, setDestinationText] = useState<string>("");

  const [vehicle, setVehicle] = useState<Vehicle["key"]>("cab");
  const [fareEstimate, setFareEstimate] = useState<any>(null);
  const [fareLoading, setFareLoading] = useState(false);

  const [rideConfirmOpen, setRideConfirmOpen] = useState(false);
  const [rideCreateLoading, setRideCreateLoading] = useState(false);
  const [rideCreated, setRideCreated] = useState<any>(null);

  const [toast, setToast] = useState<{ kind: "error" | "success"; message: string } | null>(null);
  const toastTimer = useRef<number | null>(null);

  const selectedVehicle = useMemo(() => VEHICLES.find((v) => v.key === vehicle)!, [vehicle]);

  function showToast(kind: "error" | "success", message: string) {
    setToast({ kind, message });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }

  useEffect(() => {
    setMounted(true);

    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  async function onPickLocation() {
    if (locationStatus === "loading") return;

    setLocationStatus("loading");
    setCoords(null);

    try {
      if (!navigator.geolocation) throw new Error("Geolocation is not supported");

      await new Promise<void>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            resolve();
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            setCoords({ lat, lng });
            setLocationText(`Lat ${lat.toFixed(5)}, Lng ${lng.toFixed(5)}`);
            setLocationStatus("ready");
          },
          (err) => reject(err)
        );
      });
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to get location";
      setLocationStatus("error");
      showToast("error", message);
      setLocationText("Unable to fetch location");
    }
  }

  async function onDestinationSearch(query: string) {
    const q = query.trim();
    if (!q) {
      setSuggestions([]);
      return;
    }

    setSuggestionsLoading(true);
    try {
      // DTO shape is controlled by backend; we pass typical { query } payload.
      const data = await apiFetch<{ results?: DestinationSuggestion[] }>("/rides/search-destination", {
        method: "POST",
        body: JSON.stringify({ query: q }),
      });

      const list = (data?.results ?? []) as DestinationSuggestion[];
      setSuggestions(list);
    } catch (e: any) {
      setSuggestions([]);
      // Don't toast on every keystroke; keep quiet.
    } finally {
      setSuggestionsLoading(false);
    }
  }

  // Debounce destination search
  useEffect(() => {
    if (!mounted) return;
    const t = window.setTimeout(() => {
      void onDestinationSearch(destinationQuery);
    }, 420);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destinationQuery, mounted]);

  async function onEstimateFare() {
    if (!coords || !destinationText.trim()) {
      showToast("error", "Select pickup location and destination");
      return;
    }

    setFareLoading(true);
    setFareEstimate(null);
    try {
      // Backend DTO expects fields; we pass what we can from UI.
      // TODO: align with backend SearchDestination/FareEstimate DTO fields.
      const data = await apiFetch<any>("/rides/fare-estimate", {
        method: "POST",
        body: JSON.stringify({
          pickup_address: locationText,
          drop_address: destinationText,
          vehicle_type: vehicle,
          currency: "INR",
          pickup_lat: coords.lat,
          pickup_lng: coords.lng,
        }),
      });

      setFareEstimate(data);
    } catch (e: any) {
      showToast("error", e?.message ?? "Fare estimation failed");
      setFareEstimate(null);
    } finally {
      setFareLoading(false);
    }
  }

  async function onCreateRide() {
    if (!coords || !destinationText.trim()) {
      showToast("error", "Select pickup location and destination");
      return;
    }

    setRideCreateLoading(true);
    try {
      const data = await apiFetch<any>("/rides/create", {
        method: "POST",
        body: JSON.stringify({
          pickup_address: locationText,
          drop_address: destinationText,
          vehicle_type: vehicle,
          // TODO: align with CreateRideDto required fields
          pickup_lat: coords.lat,
          pickup_lng: coords.lng,
        }),
      });

      setRideCreated(data);
      showToast("success", "Ride requested");

      // If backend includes ride id/status, we can proceed later.
      setRideConfirmOpen(false);

      // MVP navigation: keep same page (no ride screen routing change here).
      // TODO: implement /ride/active when required.
    } catch (e: any) {
      showToast("error", e?.message ?? "Failed to confirm booking");
    } finally {
      setRideCreateLoading(false);
    }
  }

  async function onEmergencySOS() {
    showToast("success", "SOS triggered (UI). Connect backend when available");
    // TODO: implement SOS backend endpoint and connect here.
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="px-4 pb-28 pt-4">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-border bg-card/40 p-5 shadow-soft">
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/20 blur-2xl" />
          <div className="absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-danger/15 blur-2xl" />

          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-primary/15 grid place-items-center border border-primary/25">
                <div className="h-2.5 w-2.5 rounded-full bg-primary" />
              </div>
              <div>
                <div className="text-xs font-semibold text-muted">Aasra Safe Rides</div>
                <div className="text-xl font-extrabold tracking-tight">Ride smarter. Stay safer.</div>
              </div>
            </div>

            <div className="mt-3 text-sm text-muted">
              Quick booking with safety-first UX: crime preview, trusted safety cues, and SOS.
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Badge>Verified drivers</Badge>
              <Badge variant="outline">Emergency SOS</Badge>
              <Badge variant="outline">Safety Center</Badge>
            </div>
          </div>
        </section>

        {/* Current Location */}
        <section className="mt-4 rounded-3xl border border-border bg-card/40 p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold">Current Location</div>
              <div className="mt-1 text-xs text-muted">Used as pickup point</div>
            </div>
            <Button variant="outline" size="sm" onClick={onPickLocation} disabled={locationStatus === "loading"}>
              {locationStatus === "loading" ? "Locating..." : "Use my location"}
            </Button>
          </div>

          <div className="mt-3 rounded-2xl bg-background border border-border p-3">
            <div className="text-xs text-muted">Pickup</div>
            <div className="mt-1 text-sm font-semibold">{locationText}</div>
            {coords ? (
              <div className="mt-2 flex items-center gap-2 text-[11px] text-muted">
                <span className="inline-block h-2 w-2 rounded-full bg-primary" />
                Ready for search
              </div>
            ) : null}
          </div>
        </section>

        {/* Destination search */}
        <section className="mt-4 rounded-3xl border border-border bg-card/40 p-4">
          <div className="text-sm font-semibold">Destination Search</div>
          <div className="mt-1 text-xs text-muted">Type a place, pick a suggestion</div>

          <div className="mt-3 relative">
            <Input
              value={destinationQuery}
              onChange={(e) => {
                setDestinationQuery(e.target.value);
              }}
              placeholder="Where to?"
            />

            {suggestionsLoading ? (
              <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-muted">
                Searching...
              </div>
            ) : null}

            {suggestions.length ? (
              <div className="absolute left-0 right-0 z-10 mt-2 overflow-hidden rounded-2xl border border-border bg-background shadow-soft">
                <div className="max-h-56 overflow-auto p-2">
                  <div className="grid gap-2">
                    {suggestions.slice(0, 6).map((s, idx) => {
                      const label =
                        s.description ?? s.address ?? s.name ?? (typeof (s as any).id === "string" ? String((s as any).id) : `Option ${idx + 1}`);
                      return (
                        <DestinationChip
                          key={idx}
                          text={label}
                          onClick={() => {
                            setDestinationText(label);
                            setDestinationQuery(label);
                            setSuggestions([]);
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {destinationText.trim() ? (
            <div className="mt-3 rounded-2xl bg-background border border-border p-3">
              <div className="text-xs text-muted">Selected</div>
              <div className="mt-1 text-sm font-semibold">{destinationText}</div>
            </div>
          ) : null}
        </section>

        {/* Vehicles */}
        <section className="mt-4 rounded-3xl border border-border bg-card/40 p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold">Vehicle Type</div>
              <div className="mt-1 text-xs text-muted">Choose what fits your ride</div>
            </div>
            <button
              type="button"
              className="text-xs font-semibold text-primary hover:text-primary/90"
              onClick={() => void onEstimateFare()}
            >
              {fareLoading ? "Estimating..." : "Estimate"}
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            {VEHICLES.map((v) => {
              const active = v.key === vehicle;
              return (
                <button
                  key={v.key}
                  type="button"
                  onClick={() => setVehicle(v.key)}
                  className={
                    active
                      ? "rounded-2xl border border-primary bg-primary/10 p-3 text-left shadow-soft"
                      : "rounded-2xl border border-border bg-background/40 p-3 text-left hover:bg-background"
                  }
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-sm font-extrabold">{v.title}</div>
                      <div className="mt-1 text-[11px] text-muted">{v.subtitle}</div>
                    </div>
                    <div className={active ? "h-2.5 w-2.5 rounded-full bg-primary" : "h-2.5 w-2.5 rounded-full bg-border"} />
                  </div>
                </button>
              );
            })}
          </div>

          {fareEstimate ? (
            <div className="mt-4 rounded-2xl border border-border bg-background p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-muted">Estimated Fare</div>
                  <div className="mt-1 text-lg font-extrabold">
                    {(fareEstimate?.ride_pricing?.fare_estimate_amount ?? fareEstimate?.fare_estimate_amount ?? 0).toString()} {fareEstimate?.ride_pricing?.currency ?? "INR"}
                  </div>
                </div>
                <Badge variant="outline">{selectedVehicle.title}</Badge>
              </div>
              <div className="mt-2 text-xs text-muted">
                ETA: {fareEstimate?.eta_minutes ? `${fareEstimate.eta_minutes} min` : "To be confirmed"}
              </div>
            </div>
          ) : fareLoading ? (
            <div className="mt-4 text-sm text-muted">Estimating fare...</div>
          ) : null}
        </section>

        {/* Safety Features + Crime preview */}
        <section className="mt-4 grid gap-4">
          <div className="rounded-3xl border border-border bg-card/40 p-4">
            <div className="text-sm font-semibold">Safety Features</div>
            <div className="mt-1 text-xs text-muted">Built-in cues for safer rides</div>

            <div className="mt-4 grid gap-3">
              <div className="rounded-2xl border border-border bg-background p-3">
                <div className="text-xs font-semibold">Verified Female Drivers</div>
                <div className="mt-1 text-xs text-muted">Backend gating expected. MVP shows UI only.</div>
              </div>
              <div className="rounded-2xl border border-border bg-background p-3">
                <div className="text-xs font-semibold">Trusted Safety Center</div>
                <div className="mt-1 text-xs text-muted">Open SOS + trusted circle UX from the tab bar.</div>
              </div>
              <div className="rounded-2xl border border-border bg-background p-3">
                <div className="text-xs font-semibold">Emergency SOS</div>
                <div className="mt-1 text-xs text-muted">Always available during rides.</div>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => (window.location.href = "/safety")}>
                Safety Center
              </Button>
              <Button className="flex-1" onClick={() => setRideConfirmOpen(true)}>
                Book Ride
              </Button>
            </div>
          </div>

          <CrimeHeatmapPreview />
        </section>

        {/* Ride confirm modal (simple) */}
        {rideConfirmOpen ? (
          <div className="fixed inset-0 z-50 bg-black/60 p-4" role="dialog" aria-modal="true">
            <div className="mx-auto max-w-md rounded-3xl border border-border bg-background p-4 shadow-soft">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-base font-extrabold">Confirm Booking</div>
                  <div className="mt-1 text-xs text-muted">Review details and request your ride</div>
                </div>
                <button
                  className="text-muted hover:text-text text-sm font-bold"
                  type="button"
                  onClick={() => setRideConfirmOpen(false)}
                >
                  ✕
                </button>
              </div>

              <div className="mt-4 grid gap-3 rounded-2xl border border-border bg-card/40 p-3">
                <div>
                  <div className="text-xs text-muted">Pickup</div>
                  <div className="mt-1 text-sm font-semibold">{locationText}</div>
                </div>
                <div>
                  <div className="text-xs text-muted">Destination</div>
                  <div className="mt-1 text-sm font-semibold">{destinationText || "—"}</div>
                </div>
                <div>
                  <div className="text-xs text-muted">Vehicle</div>
                  <div className="mt-1 text-sm font-semibold">{selectedVehicle.title}</div>
                </div>

                <div>
                  <div className="text-xs text-muted">Fare Estimate</div>
                  <div className="mt-1 text-sm font-semibold">
                    {fareEstimate
                      ? `${(fareEstimate?.ride_pricing?.fare_estimate_amount ?? 0).toString()} ${fareEstimate?.ride_pricing?.currency ?? "INR"}`
                      : "Estimate when ready"}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setRideConfirmOpen(false)}>
                  Edit
                </Button>
                <Button
                  className="flex-1"
                  disabled={rideCreateLoading}
                  onClick={() => void onCreateRide()}
                >
                  {rideCreateLoading ? "Requesting..." : "Confirm & Request"}
                </Button>
              </div>

              {rideCreated ? (
                <div className="mt-3 rounded-2xl border border-border bg-background p-3 text-xs text-muted">
                  Ride response received. TODO: navigate to Active Ride screen when available.
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Toast */}
        {toast ? (
          <div
            className={
              toast.kind === "error"
                ? "fixed left-1/2 top-20 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-danger bg-background p-3 text-sm"
                : "fixed left-1/2 top-20 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-primary bg-background p-3 text-sm"
            }
          >
            <div className={toast.kind === "error" ? "text-danger font-semibold" : "text-primary font-semibold"}>
              {toast.kind === "error" ? "Error" : "Success"}
            </div>
            <div className="mt-1 text-muted">{toast.message}</div>
          </div>
        ) : null}
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 mx-auto w-full max-w-md border-t border-border bg-background/85 backdrop-blur">
        <div className="flex items-center justify-around px-2 py-2">
          <button type="button" className="flex flex-col items-center gap-1 text-xs font-semibold text-primary">
            <span className="text-lg">🏠</span>
            Home
          </button>
          <button type="button" className="flex flex-col items-center gap-1 text-xs font-semibold text-muted" onClick={() => (window.location.href = "/profile")}>
            <span className="text-lg">👤</span>
            Profile
          </button>
          <button type="button" className="flex flex-col items-center gap-1 text-xs font-semibold text-muted" onClick={() => (window.location.href = "/safety")}>
            <span className="text-lg">🛡️</span>
            Safety
          </button>
          <button type="button" className="flex flex-col items-center gap-1 text-xs font-semibold text-muted" onClick={() => (window.location.href = "/dashboard")}>
            <span className="text-lg">🚗</span>
            Rides
          </button>
        </div>
      </nav>

      {/* Floating SOS Button */}
      <button
        type="button"
        onClick={() => void onEmergencySOS()}
        className="fixed bottom-24 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-3xl bg-danger text-white shadow-soft"
        aria-label="Emergency SOS"
      >
        <span className="text-2xl">☎</span>
      </button>
    </div>
  );
}

