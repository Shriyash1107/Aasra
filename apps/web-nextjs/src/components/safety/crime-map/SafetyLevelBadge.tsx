"use client";

import { Badge } from "@/components/ui/badge";

type SafetyBadgeKind = "safe" | "moderate" | "high_risk" | "unavailable";

export function SafetyLevelBadge({ kind }: { kind: SafetyBadgeKind }) {
  if (kind === "unavailable") {
    return (
      <Badge variant="outline" className="rounded-full">
        Data unavailable
      </Badge>
    );
  }

  const map = {
    safe: { label: "Safe", className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700" },
    moderate: { label: "Moderate", className: "border-amber-500/30 bg-amber-500/10 text-amber-800" },
    high_risk: { label: "High Risk", className: "border-danger/30 bg-danger/10 text-danger" },
  } as const;

  const { label, className } = map[kind];

  return (
    <Badge variant="outline" className={`rounded-full ${className}`}>
      {label}
    </Badge>
  );
}

