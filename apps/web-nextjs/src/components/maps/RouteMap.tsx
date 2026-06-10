"use client";

import React, { useEffect, useMemo, useState } from "react";

import MapProvider from "./MapProvider";
import GoogleMap from "./GoogleMap";
import type { DistanceEtaResult, LatLngLiteral, MapMarker, RouteRenderRequest } from "../../lib/maps";



type RouteMapProps = {
  className?: string;
  zoom?: number;
  origin?: LatLngLiteral;
  destination?: LatLngLiteral;
  waypoints?: LatLngLiteral[];
  markers?: MapMarker[];
  request?: Omit<RouteRenderRequest, "origin" | "destination" | "waypoints">;
  onDistanceEta?: (result: DistanceEtaResult) => void;
};

function toLatLngLiteral(value?: LatLngLiteral): LatLngLiteral | null {
  if (!value) return null;
  if (typeof value.lat !== "number" || typeof value.lng !== "number") return null;
  if (Number.isNaN(value.lat) || Number.isNaN(value.lng)) return null;
  return value;
}

export default function RouteMap({
  className,
  zoom = 13,
  origin,
  destination,
  waypoints,
  markers,
  request,
  onDistanceEta,
}: RouteMapProps) {
  const [encodedPolyline, setEncodedPolyline] = useState<string | undefined>(undefined);
  const [distanceEta, setDistanceEta] = useState<DistanceEtaResult>({});
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  const center = useMemo(() => {
    // If origin exists, center on origin; otherwise center on destination.
    return (origin ?? destination) ?? { lat: 0, lng: 0 };
  }, [origin, destination]);

  useEffect(() => {
    let cancelled = false;

    async function renderRoute() {
      setRouteError(null);
      setRouteLoading(false);

      const o = toLatLngLiteral(origin);
      const d = toLatLngLiteral(destination);
      if (!o || !d) {
        setEncodedPolyline(undefined);
        setDistanceEta({});
        onDistanceEta?.({});
        return;
      }

      setRouteLoading(true);

      try {
        // Requires the "geometry" library if we want to decode/handle polylines.
        // TODO: if geometry isn't enabled in MapProvider loader libraries, we can still rely on DirectionsService.overview_polyline.
        const directionsService = new google.maps.DirectionsService();
        const wp = (waypoints ?? []).map((w) => ({ location: w, stopover: false }));

        const travelMode = (request?.travelMode ?? "DRIVING") as google.maps.TravelMode | string;

        const result = await new Promise<google.maps.DirectionsResult>((resolve, reject) => {
          directionsService.route(
            {
              origin: o,
              destination: d,
              waypoints: wp.length ? wp : undefined,
              travelMode: travelMode as google.maps.TravelMode,
              optimizeWaypoints: false,
            },
            (res: google.maps.DirectionsResult | null, status: google.maps.DirectionsStatus) => {
              if (status === "OK" && res) return resolve(res);
              reject(new Error(`Directions request failed: ${status}`));
            }
          );
        });


        if (cancelled) return;

        const route = result.routes[0];
        const leg = route?.legs?.[0];

        const overviewPolyline = route?.overview_polyline?.points;
        setEncodedPolyline(overviewPolyline);

        const nextEta: DistanceEtaResult = {
          distanceMeters: leg?.distance?.value,
          distanceText: leg?.distance?.text,
          durationSeconds: leg?.duration?.value,
          durationText: leg?.duration?.text,
        };

        setDistanceEta(nextEta);
        onDistanceEta?.(nextEta);
      } catch (e: unknown) {
        if (cancelled) return;
        const msg = e instanceof Error ? e.message : "Failed to load route";
        setRouteError(msg);
        setEncodedPolyline(undefined);
        setDistanceEta({});
        onDistanceEta?.({});
      } finally {
        if (cancelled) return;
        setRouteLoading(false);
      }
    }

    void renderRoute();
    return () => {
      cancelled = true;
    };
  }, [destination, origin, waypoints, request?.travelMode, onDistanceEta]);

  return (
    <MapProvider>
      <div className={className} style={{ minHeight: 240 }}>
        {routeError ? (
          <div className="rounded-3xl border border-danger bg-card/40 p-4 text-sm text-danger">
            {routeError}
          </div>
        ) : null}

        <div className="h-full w-full">
          <GoogleMap center={center} zoom={zoom} markers={markers} routePolylineEncoded={encodedPolyline} />
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] text-muted">
          <div className="rounded-2xl border border-border bg-background/20 p-2">
            Distance: <span className="font-semibold text-text">{distanceEta.distanceText ?? "—"}</span>
          </div>
          <div className="rounded-2xl border border-border bg-background/20 p-2">
            ETA: <span className="font-semibold text-text">{distanceEta.durationText ?? "—"}</span>
          </div>
        </div>

        {routeLoading ? <div className="mt-1 text-[11px] text-muted">Rendering route…</div> : null}

        {/* TODO: existing screens should pass origin/destination/waypoints from real ride state and allow marker selection UI. */}
      </div>
    </MapProvider>
  );
}

