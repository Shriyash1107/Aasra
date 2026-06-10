"use client";

import React, { useEffect, useMemo, useState } from "react";

import GoogleMap from "./GoogleMap";
import type { LatLngLiteral, MapMarker } from "@/lib/maps";
import MapProvider from "./MapProvider";

type CurrentLocationMapProps = {
  className?: string;
  zoom?: number;
  markers?: MapMarker[];
  onLocation?: (loc: LatLngLiteral) => void;
};

export default function CurrentLocationMap({ className, zoom = 15, markers, onLocation }: CurrentLocationMapProps) {
  const [loc, setLoc] = useState<LatLngLiteral | null>(null);
  const [locError, setLocError] = useState<string | null>(null);
  const [tracking, setTracking] = useState(false);

  useEffect(() => {
    setLocError(null);

    if (!navigator.geolocation) {
      setLocError("Geolocation is not supported in this browser.");
      return;
    }

    const geo = navigator.geolocation;

    setTracking(true);
    const watchId = geo.watchPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLoc(next);
        onLocation?.(next);
      },
      (err) => {
        setLocError(err.message || "Failed to read current location");
        setTracking(false);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 10_000,
        timeout: 15_000,
      }
    );

    return () => {
      setTracking(false);
      geo.clearWatch(watchId);
    };
  }, [onLocation]);

  const center = useMemo(() => loc ?? { lat: 0, lng: 0 }, [loc]);

  return (
    <MapProvider>
      <div className={className} style={{ minHeight: 240 }}>
        {locError ? (
          <div className="rounded-3xl border border-danger bg-card/40 p-4 text-sm text-danger">
            {locError}
            <div className="mt-2 text-[11px] text-muted">TODO: decide whether to allow manual pickup/destination entry when location is blocked.</div>
          </div>
        ) : null}

        {!loc && !locError ? (
          <div className="rounded-3xl border border-border bg-card/40 p-4 animate-pulse">
            <div className="h-4 w-52 rounded bg-muted" />
            <div className="mt-3 h-4 w-full rounded bg-muted/60" />
          </div>
        ) : null}

        {loc ? <GoogleMap center={center} zoom={zoom} markers={markers} /> : null}

        {tracking ? <div className="mt-2 text-[11px] text-muted">Live location updating…</div> : null}
      </div>
    </MapProvider>
  );
}

