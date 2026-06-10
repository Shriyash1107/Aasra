"use client";

import { Badge } from "@/components/ui/badge";

export type SafetyResourceType = "police" | "hospital" | "womens_help";

function iconForType(type: SafetyResourceType) {
  switch (type) {
    case "police":
      return "🚓";
    case "hospital":
      return "🏥";
    case "womens_help":
      return "💜";
  }
}

export function SafetyResourceCard({
  type,
  title,
  subtitle,
  dataState,
}: {
  type: SafetyResourceType;
  title: string;
  subtitle: string;
  dataState: "loading" | "unavailable" | "ready" | "error";
}) {
  const badge =
    dataState === "loading"
      ? "Loading…"
      : dataState === "unavailable"
        ? "Data unavailable"
        : dataState === "ready"
          ? "Ready"
          : "Error";

  return (
    <div className="rounded-3xl border border-border bg-background/30 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-2xl border border-border bg-background/30">{iconForType(type)}</div>
            <div>
              <div className="text-sm font-semibold text-text">{title}</div>
              <div className="mt-0.5 text-[12px] text-muted">{subtitle}</div>
            </div>
          </div>
        </div>
        <Badge variant="outline" className="rounded-full">
          {badge}
        </Badge>
      </div>

      <div className="mt-3 text-[12px] text-muted">
        {dataState === "unavailable" ? "TODO: Fetch nearest resources from backend/provider." : ""}
      </div>
    </div>
  );
}

