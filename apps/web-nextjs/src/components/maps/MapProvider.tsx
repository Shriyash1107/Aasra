"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Loader } from "@googlemaps/js-api-loader";

type MapProviderProps = {
  children: React.ReactNode;
};

function getGoogleMapsApiKey() {
  // NOTE: Must be set in Next.js env: NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
  return process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
}

export default function MapProvider({ children }: MapProviderProps) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apiKey = useMemo(() => getGoogleMapsApiKey(), []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoaded(false);
      setError(null);

      if (!apiKey) {
        setError("Missing NEXT_PUBLIC_GOOGLE_MAPS_API_KEY. Google Maps cannot be loaded.");
        return;
      }

      try {
        const loader = new Loader({
          apiKey,
          version: "weekly",
          libraries: ["places"],
        });

        await loader.load();
        if (cancelled) return;
        setLoaded(true);
      } catch (e: unknown) {
        if (cancelled) return;
        const msg = e instanceof Error ? e.message : "Failed to load Google Maps";
        setError(msg);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [apiKey]);

  if (error) {
    return (
      <div className="rounded-3xl border border-danger bg-card/40 p-4 text-sm text-danger">
        {error}
        <div className="mt-2 text-[11px] text-muted">TODO: decide whether to fallback to an offline map or hide maps for non-configured environments.</div>
      </div>
    );
  }

  if (!loaded) {
    return (
      <div className="rounded-3xl border border-border bg-card/40 p-4">
        <div className="text-sm font-semibold text-text">Loading map…</div>
        <div className="mt-1 text-[11px] text-muted">Fetching Google Maps libraries.</div>
      </div>
    );
  }

  return <>{children}</>;
}

