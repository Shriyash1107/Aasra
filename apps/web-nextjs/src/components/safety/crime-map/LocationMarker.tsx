"use client";

type GeoPoint = { lat: number; lng: number };

type Props = {
  geo: GeoPoint | null;
  geoLoading: boolean;
  geoError: string | null;
};

export function LocationMarker({ geo, geoLoading, geoError }: Props) {
  // Marker is visual-only placeholder; it is rendered only when real geolocation state exists.
  const markerLabel = geoLoading
    ? "Locating…"
    : geoError
      ? "Location unavailable"
      : geo
        ? "You are here"
        : "No location";

  const showMarker = Boolean(geo) && !geoLoading && !geoError;

  return (
    <div className="relative h-full w-full">
      {showMarker ? (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="grid h-10 w-10 place-items-center rounded-full border border-primary/40 bg-primary/10 shadow-sm">
            <span className="text-lg">📍</span>
          </div>
          <div className="mt-1 text-center text-[11px] font-semibold text-text">You are here</div>
        </div>
      ) : (
        <div className="absolute bottom-3 left-3 right-3 rounded-2xl border border-border bg-background/70 px-3 py-2">
          <div className="text-[11px] font-semibold text-text">Current location</div>
          <div className="mt-0.5 text-[11px] text-muted">{markerLabel}</div>
          {/* TODO: When integrating real map, render marker at geo coordinates using provider APIs */}
        </div>
      )}
    </div>
  );
}

