"use client";

import { Badge } from "@/components/ui/badge";

export function RoutesSuggestionPanel({ state }: { state: "loading" | "unavailable" | "ready" | "error" }) {
  return (
    <div className="rounded-3xl border border-border bg-card/40 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-text">Safe Route Suggestions</div>
          <div className="mt-1 text-[12px] text-muted">Recommended vs alternative — TODO: integrate routing API.</div>
        </div>
        <div className="text-right">
          {state === "loading" ? (
            <Badge variant="outline" className="rounded-full">
              Loading…
            </Badge>
          ) : state === "unavailable" ? (
            <Badge variant="outline" className="rounded-full">
              Data unavailable
            </Badge>
          ) : state === "ready" ? (
            <Badge variant="outline" className="rounded-full">
              Ready
            </Badge>
          ) : (
            <Badge variant="outline" className="rounded-full" className="border-danger/40 text-danger">
              Error
            </Badge>
          )}
        </div>
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div className="rounded-3xl border border-border bg-background/30 p-4">

          <div className="text-xs font-semibold text-muted">Recommended Route</div>
          {state === "loading" ? (
            <div className="mt-3 h-6 w-36 animate-pulse rounded bg-muted" />
          ) : state === "unavailable" ? (
            <div className="mt-3 text-sm font-extrabold text-text">Data unavailable</div>
          ) : (
            <div className="mt-3 text-sm font-extrabold text-text">—</div>
          )}
          <div className="mt-2 text-[12px] text-muted">TODO: integrate route provider & real steps</div>
        </div>

        <div className="rounded-3xl border border-border bg-background/30 p-4">
          <div className="text-xs font-semibold text-muted">Alternative Route</div>
          {state === "loading" ? (
            <div className="mt-3 h-6 w-36 animate-pulse rounded bg-muted" />
          ) : state === "unavailable" ? (
            <div className="mt-3 text-sm font-extrabold text-text">Data unavailable</div>
          ) : (
            <div className="mt-3 text-sm font-extrabold text-text">—</div>
          )}
          <div className="mt-2 text-[12px] text-muted">TODO: integrate alternative route selection logic</div>
        </div>
      </div>
    </div>
  );
}

