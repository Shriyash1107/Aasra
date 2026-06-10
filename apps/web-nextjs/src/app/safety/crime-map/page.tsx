"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";

import { CrimeHeatmapMap } from "@/components/safety/crime-map/CrimeHeatmapMap";
import { LocationMarker } from "@/components/safety/crime-map/LocationMarker";
import { SafetyLevelBadge } from "@/components/safety/crime-map/SafetyLevelBadge";
import { SafetyStatCard, type SafetyStatCardState } from "@/components/safety/crime-map/SafetyStatCard";
import { RoutesSuggestionPanel } from "@/components/safety/crime-map/RoutesSuggestionPanel";
import { SafetyResourceCard, type SafetyResourceType } from "@/components/safety/crime-map/SafetyResourceCard";

type GeoPoint = { lat: number; lng: number };

type SafetyOverviewApi = {
  // TODO: Replace with backend shape when available
  // area_safety_score?: number;
  // safety_level?: "safe" | "moderate" | "high_risk";
};

function formatMaybeNumber(value: number | null | undefined) {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value);
}

export default function CrimeMapPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [geo, setGeo] = useState<GeoPoint | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);

  // Safety Overview
  const [areaSafetyScore, setAreaSafetyScore] = useState<number | null>(null);

  // Area Insights Cards
  const [crimeRateState, setCrimeRateState] = useState<SafetyStatCardState>({ kind: "loading" });
  const [nightSafetyState, setNightSafetyState] = useState<SafetyStatCardState>({ kind: "loading" });
  const [womenSafetyState, setWomenSafetyState] = useState<SafetyStatCardState>({ kind: "loading" });
  const [recentReportsState, setRecentReportsState] = useState<SafetyStatCardState>({ kind: "loading" });

  // Routes
  const [routesState, setRoutesState] = useState<"loading" | "unavailable" | "ready" | "error">("loading");

  // Nearby resources
  const [resourcesState, setResourcesState] = useState<"loading" | "unavailable" | "ready" | "error">("loading");

  const requestGeolocation = useCallback(async () => {
    setGeoError(null);
    setGeoLoading(true);

    if (!navigator.geolocation) {
      setGeoError("Geolocation unavailable in this browser.");
      setGeoLoading(false);
      return;
    }

    await new Promise<void>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGeo({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          resolve();
        },
        (err) => {
          setGeoError(err.message || "Failed to get location.");
          resolve();
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60_000 }
      );
    });

    setGeoLoading(false);
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);

    await requestGeolocation();

    // No geo => mark everything unavailable.
    if (!geo) {
      setCrimeRateState({ kind: "unavailable" });
      setNightSafetyState({ kind: "unavailable" });
      setWomenSafetyState({ kind: "unavailable" });
      setRecentReportsState({ kind: "unavailable" });
      setRoutesState("unavailable");
      setResourcesState("unavailable");
      setAreaSafetyScore(null);
      setLoading(false);
      return;
    }

    // TODO: Integrate real endpoints when backend is available.
    // IMPORTANT: No fake values. If endpoints fail/unavailable, show "Data unavailable".
    try {
      await apiFetch<SafetyOverviewApi>("/safety/area-safety", {
        method: "POST",
        body: JSON.stringify({ lat: geo.lat, lng: geo.lng }),
      });

      // TODO: Map response fields to UI once backend contract is known.
      setAreaSafetyScore(null);
      setCrimeRateState({ kind: "unavailable" });
      setNightSafetyState({ kind: "unavailable" });
      setWomenSafetyState({ kind: "unavailable" });
      setRecentReportsState({ kind: "unavailable" });
      setRoutesState("unavailable");
      setResourcesState("unavailable");
    } catch (err: unknown) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Failed to load safety data";

      setError(msg);
      setCrimeRateState({ kind: "unavailable" });
      setNightSafetyState({ kind: "unavailable" });
      setWomenSafetyState({ kind: "unavailable" });
      setRecentReportsState({ kind: "unavailable" });
      setRoutesState("unavailable");
      setResourcesState("unavailable");
      setAreaSafetyScore(null);
    } finally {
      setLoading(false);
    }
  }, [geo, requestGeolocation]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const safetyBadgeKind = useMemo(() => {
    if (areaSafetyScore === null) return "unavailable" as const;
    // Never used until backend provides real score.
    if (areaSafetyScore <= 33) return "safe" as const;
    if (areaSafetyScore <= 66) return "moderate" as const;
    return "high_risk" as const;
  }, [areaSafetyScore]);

  const retry = () => {
    void loadAll();
  };

  const showBannerError = error ?? geoError ?? null;

  const resources: Array<{ type: SafetyResourceType; title: string; subtitle: string }> = useMemo(
    () => [
      { type: "police", title: "Police Station", subtitle: "Find the closest station" },
      { type: "hospital", title: "Hospital", subtitle: "Nearest emergency care" },
      { type: "womens_help", title: "Women’s Help Center", subtitle: "Support & guidance" },
    ],
    []
  );

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-10 pt-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl border border-primary/20 bg-primary/10">🗺️</div>
            <div>
              <h1 className="text-base font-bold text-text">Crime Heatmap & Area Safety</h1>
              <p className="mt-0.5 text-[12px] text-muted">Realtime view needs integration — no mock data used.</p>
            </div>
          </div>
        </div>
        <Badge variant="outline" className="rounded-full">
          Safety First
        </Badge>
      </header>

      {showBannerError ? (
        <div className="mt-4 rounded-3xl border border-danger bg-card/40 p-3 text-sm text-danger">
          {showBannerError}
          <div className="mt-2">
            <Button variant="outline" className="rounded-2xl" onClick={retry}>
              Retry
            </Button>
          </div>
        </div>
      ) : null}

      {/* Section 1: Safety Overview */}
      <section className="mt-5">
        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-muted">Current Area Safety Score</div>
              <div className="mt-1 text-3xl font-extrabold text-text">
                {loading ? "…" : areaSafetyScore === null ? "—" : formatMaybeNumber(areaSafetyScore)}
              </div>
            </div>
            <div className="text-right">
              <SafetyLevelBadge kind={safetyBadgeKind} />
              <div className="mt-1 text-[11px] text-muted">Updates after provider integration</div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Crime Heatmap */}
      <section className="mt-4">
        <div className="rounded-3xl border border-border bg-background/30 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-text">Crime Heatmap</div>
              <div className="mt-1 text-[12px] text-muted">Placeholder map UI — integrate heatmap provider later (TODO only).</div>
            </div>
            <div className="text-right">
              <div className="text-[11px] font-semibold text-muted">Location</div>
              <div className="mt-1 text-[12px] text-text">{geoLoading ? "Locating…" : geo ? "Ready" : "Not set"}</div>
            </div>
          </div>

          <div className="mt-3">
            <CrimeHeatmapMap>
              {/* Heatmap overlay placeholder only (no data) */}
              {/* TODO: Integrate heatmap overlay using provider once API/tiles are available */}

              {/* Current location marker (only based on real geolocation state) */}
              <LocationMarker geo={geo} geoLoading={geoLoading} geoError={geoError} />
            </CrimeHeatmapMap>
          </div>
        </div>
      </section>

      {/* Section 3: Area Insights */}
      <section className="mt-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-text">Area Insights</div>
            <div className="mt-1 text-[12px] text-muted">Show “Data unavailable” when API is unavailable.</div>
          </div>
        </div>

        <div className="mt-3 grid gap-3">
          <SafetyStatCard title="Crime Rate" state={crimeRateState} valueLabel={crimeRateState.kind === "ready" ? crimeRateState.value : undefined} />
          <SafetyStatCard
            title="Night Safety Score"
            state={nightSafetyState}
            valueLabel={nightSafetyState.kind === "ready" ? nightSafetyState.value : undefined}
          />
          <SafetyStatCard
            title="Women Safety Score"
            state={womenSafetyState}
            valueLabel={womenSafetyState.kind === "ready" ? womenSafetyState.value : undefined}
          />
          <SafetyStatCard
            title="Recent Safety Reports"
            state={recentReportsState}
            valueLabel={recentReportsState.kind === "ready" ? recentReportsState.value : undefined}
          />
        </div>
      </section>

      {/* Section 4: Safe Route Suggestions */}
      <section className="mt-4">
        <RoutesSuggestionPanel state={routesState} />
      </section>

      {/* Section 5: Nearby Safety Resources */}
      <section className="mt-4">
        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-text">Nearby Safety Resources</div>
              <div className="mt-1 text-[12px] text-muted">Mobile-first cards + placeholder map integration.</div>
            </div>
            <div className="text-right">
              <div className="text-[11px] font-semibold text-muted">Status</div>
              <div className="mt-1 text-[12px] text-text">{loading ? "Loading…" : resourcesState === "ready" ? "Ready" : "Data unavailable"}</div>
            </div>
          </div>

          <div className="mt-3 grid gap-3">
            {resources.map((r) => (
              <SafetyResourceCard key={r.type} type={r.type} title={r.title} subtitle={r.subtitle} dataState={resourcesState} />
            ))}
          </div>

          <div className="mt-4">
            <div className="rounded-2xl border border-border bg-background/30 p-3">
              <div className="text-xs font-semibold text-text">Resources Map (Integration Placeholder)</div>
              <div className="mt-1 text-[12px] text-muted">TODO: Reuse a map component with Google Maps in production.</div>
              <div className="mt-3 overflow-hidden rounded-2xl">
                <CrimeHeatmapMap>{/* TODO: Add markers for real resources when backend/API is available */}</CrimeHeatmapMap>
              </div>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="mt-5 rounded-3xl border border-border bg-background/30 p-4 text-[12px] text-muted">
          Loading location and safety overview…
        </div>
      ) : null}
    </div>
  );
}

