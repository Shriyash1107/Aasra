"use client";

import { PropsWithChildren } from "react";

export function CrimeHeatmapMap({ children }: PropsWithChildren) {
  return (
    <div className="relative w-full overflow-hidden rounded-3xl border border-border bg-background/30">
      {/* Map container placeholder */}
      <div className="relative aspect-[16/10] w-full bg-background/50">
        <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          <div className="text-sm font-semibold text-text">Interactive Map</div>
          <div className="mt-1 text-[12px] text-muted">Placeholder only — integrate Google Maps + heatmap provider later.</div>
          <div className="mt-2 text-[11px] text-muted">
            TODO: heatmap overlay placeholder (no crime data)
          </div>
        </div>

        {/* TODO: Replace this placeholder div with a real map implementation */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-transparent" />

        {/* Marker / overlays slot */}
        <div className="absolute inset-0">{children}</div>
      </div>

      {/* Map footer */}
      <div className="border-t border-border bg-background/30 p-3">
        <div className="text-[11px] text-muted">
          TODO: show map controls and loading states from provider
        </div>
      </div>
    </div>
  );
}

