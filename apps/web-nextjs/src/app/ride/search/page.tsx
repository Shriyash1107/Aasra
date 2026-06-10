"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch, ApiError } from "@/lib/api";

type DestinationSuggestion = {
  id?: string;
  description?: string;
  address?: string;
  name?: string;
};

const RECENTS_KEY = "aasra_ride_recents";

type RecentSearch = {
  pickup?: string;
  destination?: string;
  query: string;
  createdAt: number;
};

function getRecents(): RecentSearch[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RECENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 10);
  } catch {
    return [];
  }
}

function setRecents(next: RecentSearch[]) {
  try {
    localStorage.setItem(RECENTS_KEY, JSON.stringify(next.slice(0, 10)));
  } catch {
    // ignore
  }
}

function formatSuggestion(s: DestinationSuggestion): string {
  return (
    s.description ||
    s.address ||
    s.name ||
    (typeof s.id === "string" ? s.id : "") ||
    ""
  ).trim();
}

export default function RideSearchPage() {
  const [currentLocation, setCurrentLocation] = useState<string>("");
  const [geoStatus, setGeoStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [geoError, setGeoError] = useState<string | null>(null);

  const [destinationQuery, setDestinationQuery] = useState<string>("");
  const [suggestions, setSuggestions] = useState<DestinationSuggestion[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [suggestionError, setSuggestionError] = useState<string | null>(null);

  const [selectedDestination, setSelectedDestination] = useState<string>("");

  const [recents, setRecentsState] = useState<RecentSearch[]>([]);

  const [loadingContinue, setLoadingContinue] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    setRecentsState(getRecents());
    // Kick off geolocation request
    if (typeof window !== "undefined" && navigator.geolocation) {
      setGeoStatus("loading");
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCurrentLocation(`${pos.coords.latitude.toFixed(6)},${pos.coords.longitude.toFixed(6)}`);
          setGeoStatus("ready");
          setGeoError(null);
        },
        (e) => {
          setGeoStatus("error");
          setGeoError(e.message || "Failed to get location");
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
      );
    } else {
      setGeoStatus("error");
      setGeoError("Geolocation not supported");
    }
  }, []);

  useEffect(() => {
    let t: number | undefined;
    if (!destinationQuery.trim()) {
      setSuggestions([]);
      setSuggestionError(null);
      return;
    }

    t = window.setTimeout(() => {
      void (async () => {
        setLoadingSuggestions(true);
        setSuggestionError(null);
        try {
          const res = await apiFetch<{ results?: DestinationSuggestion[] }>(
            "/rides/search-destination",
            {
              method: "POST",
              body: JSON.stringify({ query: destinationQuery.trim() }),
            }
          );
          setSuggestions((res?.results ?? []).slice(0, 8));
        } catch (e: unknown) {
          const msg = e instanceof ApiError ? e.message : "Failed to search destination";
          setSuggestionError(msg);
        } finally {
          setLoadingSuggestions(false);
        }
      })();
    }, 350);

    return () => {
      if (t) window.clearTimeout(t);
    };
  }, [destinationQuery]);

  const canContinue = useMemo(() => {
    return currentLocation.trim().length > 0 && selectedDestination.trim().length > 0;
  }, [currentLocation, selectedDestination]);

  async function onContinue() {
    setError(null);
    setSuccess(null);

    if (!canContinue) {
      setError("Choose pickup location and a destination.");
      return;
    }

    setLoadingContinue(true);
    try {
      const nextRecents = (() => {
        const existing = getRecents();
        const merged: RecentSearch[] = [
          {
            pickup: currentLocation,
            destination: selectedDestination,
            query: destinationQuery.trim() || selectedDestination,
            createdAt: Date.now(),
          },
          ...existing.filter((x) => x.destination !== selectedDestination).slice(0, 9),
        ];
        return merged;
      })();

      setRecents(nextRecents);
      setRecentsState(nextRecents);

      const qp = new URLSearchParams();
      qp.set("pickup", currentLocation);
      qp.set("destination", selectedDestination);
      window.location.href = `/ride/vehicle-selection?${qp.toString()}`;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to continue";
      setError(msg);
    } finally {
      setLoadingContinue(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 pb-10 pt-6">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-primary/15 border border-primary/25">🚗</div>
          <div>
            <div className="text-sm font-semibold text-text">Book a ride</div>
            <div className="text-[11px] text-muted">Search destination</div>
          </div>
        </div>
        <Badge variant="outline">Step 1/3</Badge>
      </header>

      <div className="mt-6 grid gap-4">
        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="text-xs font-semibold text-muted">Current location</div>
          <div className="mt-2 text-sm text-text">
            {geoStatus === "loading" ? "Getting location…" : geoStatus === "error" ? "Set location needed" : currentLocation || "—"}
          </div>
          {geoError ? <div className="mt-2 text-[11px] text-danger">{geoError}</div> : null}
          <div className="mt-3 rounded-2xl bg-background border border-border p-3">
            <div className="text-[11px] text-muted">Using coordinates as pickup input</div>
            <div className="text-xs text-text break-all">{currentLocation || ""}</div>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-muted">Destination</div>
              <div className="mt-1 text-[11px] text-muted">Type to search suggestions</div>
            </div>
            <Badge variant="outline">LIVE</Badge>
          </div>

          <div className="mt-4">
            <Input
              value={destinationQuery}
              onChange={(e) => setDestinationQuery(e.target.value)}
              placeholder="Search drop-off (e.g., Connaught Place)"
            />
          </div>

          {loadingSuggestions ? (
            <div className="mt-3 text-[11px] text-muted">Searching…</div>
          ) : null}
          {suggestionError ? <div className="mt-3 text-[11px] text-danger">{suggestionError}</div> : null}

          {suggestions.length > 0 ? (
            <div className="mt-3 grid gap-2">
              {suggestions.map((s, idx) => {
                const label = formatSuggestion(s);
                if (!label) return null;
                return (
                  <button
                    key={`${label}-${idx}`}
                    type="button"
                    onClick={() => {
                      setSelectedDestination(label);
                      setDestinationQuery(label);
                    }}
                    className={`text-left rounded-2xl border px-3 py-3 text-sm ${
                      selectedDestination === label
                        ? "border-primary/60 bg-primary/10"
                        : "border-border bg-background/30 hover:bg-background"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          ) : null}

          {selectedDestination ? (
            <div className="mt-4 rounded-2xl border border-primary/30 bg-primary/10 p-3">
              <div className="text-[11px] text-muted">Selected destination</div>
              <div className="text-sm font-semibold">{selectedDestination}</div>
            </div>
          ) : null}
        </div>

        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold text-muted">Recent searches</div>
            <button
              type="button"
              className="text-[11px] text-muted hover:text-text"
              onClick={() => {
                setRecents([]);
                setRecentsState([]);
              }}
            >
              Clear
            </button>
          </div>

          {recents.length === 0 ? (
            <div className="mt-3 text-[11px] text-muted">No recent searches.</div>
          ) : (
            <div className="mt-3 grid gap-2">
              {recents.slice(0, 6).map((r, idx) => (
                <button
                  key={`${r.destination ?? r.query}-${idx}`}
                  type="button"
                  onClick={() => {
                    const dest = r.destination ?? r.query;
                    if (dest) {
                      setSelectedDestination(dest);
                      setDestinationQuery(dest);
                      if (r.pickup) setCurrentLocation(r.pickup);
                    }
                  }}
                  className="text-left rounded-2xl border border-border bg-background/30 px-3 py-3 text-sm hover:bg-background"
                >
                  {r.destination ?? r.query}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {error ? <div className="mt-4 rounded-2xl border border-danger bg-card/40 p-3 text-sm text-danger">{error}</div> : null}
      {success ? <div className="mt-4 rounded-2xl border border-primary bg-card/40 p-3 text-sm text-primary">{success}</div> : null}

      <div className="mt-auto pb-2 pt-5">
        <Button className="w-full rounded-2xl" onClick={() => void onContinue()} disabled={!canContinue || loadingContinue}>
          {loadingContinue ? "Continuing…" : "Continue"}
        </Button>
      </div>
    </div>
  );
}

