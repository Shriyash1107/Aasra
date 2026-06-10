"use client";

import { Badge } from "@/components/ui/badge";

export type SafetyStatCardState =
  | { kind: "loading" }
  | { kind: "unavailable" }
  | { kind: "error"; message: string }
  | { kind: "ready"; value: number | null };

export function SafetyStatCard({
  title,
  state,
  valueLabel,
}: {
  title: string;
  state: SafetyStatCardState;
  valueLabel?: number | null;
}) {
  if (state.kind === "loading") {
    return (
      <div className="rounded-3xl border border-border bg-background/30 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm font-semibold text-text">{title}</div>
          <Badge variant="outline" className="rounded-full">
            Loading…
          </Badge>
        </div>
        <div className="mt-3 h-7 w-24 animate-pulse rounded-lg bg-muted" />
        <div className="mt-2 h-4 w-32 animate-pulse rounded bg-muted/60" />
      </div>
    );
  }

  if (state.kind === "unavailable") {
    return (
      <div className="rounded-3xl border border-border bg-background/30 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm font-semibold text-text">{title}</div>
          <Badge variant="outline" className="rounded-full">
            Unavailable
          </Badge>
        </div>
        <div className="mt-3 text-2xl font-extrabold text-text">Data unavailable</div>
        <div className="mt-2 text-[12px] text-muted">
          TODO: integrate real insights provider endpoint
        </div>
      </div>
    );
  }

  if (state.kind === "error") {
    return (
      <div className="rounded-3xl border border-danger/40 bg-danger/10 p-4">
        <div className="text-sm font-semibold text-danger">{title}</div>
        <div className="mt-2 text-[12px] text-danger">{state.message}</div>
        <div className="mt-2 text-[12px] text-muted">TODO: surface backend error retry support</div>
      </div>
    );
  }

  // ready
  return (
    <div className="rounded-3xl border border-border bg-background/30 p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="text-sm font-semibold text-text">{title}</div>
        <Badge variant="outline" className="rounded-full">
          Ready
        </Badge>
      </div>
      <div className="mt-3 text-2xl font-extrabold text-text">{valueLabel ?? "—"}</div>
      <div className="mt-2 text-[12px] text-muted">TODO: unit/formatting from backend contract</div>
    </div>
  );
}

