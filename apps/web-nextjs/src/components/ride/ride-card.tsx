"use client";

import { Button } from "@/components/ui/button";


export type RideCardModel = {
  id?: string;
  createdAt?: string | number;
  status?: string;
  pickup_address?: string;
  drop_address?: string;
  vehicle_type?: string;
  driver?: {
    name?: string;
  };
  fare_amount?: number;
  fare_currency?: string;
};

function formatDate(createdAt?: string | number) {
  if (!createdAt) return "—";
  const d = typeof createdAt === "number" ? new Date(createdAt) : new Date(createdAt);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString();
}

export function RideCard({
  ride,
  onViewDetails,
}: {
  ride: RideCardModel;
  onViewDetails: (ride: RideCardModel) => void;
}) {
  return (
    <div className="rounded-3xl border border-border bg-card/40 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[11px] text-muted">Ride ID</div>
          <div className="mt-1 text-sm font-semibold break-all">{ride.id ?? "—"}</div>
        </div>
        <div className="text-right">
          <div className="text-[11px] text-muted">Date</div>
          <div className="mt-1 text-sm font-semibold">{formatDate(ride.createdAt)}</div>
        </div>
      </div>

      <div className="mt-3 grid gap-2">
        <div className="rounded-2xl border border-border bg-background p-3">
          <div className="text-[11px] text-muted">Route</div>
          <div className="mt-1 text-sm font-semibold break-words">{ride.pickup_address ?? "—"}</div>
          <div className="mt-1 text-[12px] text-muted">→ {ride.drop_address ?? "—"}</div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-2xl border border-border bg-background p-3">
            <div className="text-[11px] text-muted">Vehicle</div>
            <div className="mt-1 text-sm font-semibold">{ride.vehicle_type ?? "—"}</div>
          </div>
          <div className="rounded-2xl border border-border bg-background p-3">
            <div className="text-[11px] text-muted">Driver</div>
            <div className="mt-1 text-sm font-semibold">{ride.driver?.name ?? "—"}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-2xl border border-border bg-background p-3">
            <div className="text-[11px] text-muted">Fare</div>
            <div className="mt-1 text-sm font-semibold">
              {ride.fare_amount == null ? "—" : `${ride.fare_currency ?? "INR"} ${Number(ride.fare_amount).toFixed(0)}`}
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-background p-3">
            <div className="text-[11px] text-muted">Status</div>
            <div className="mt-1 text-sm font-semibold">{ride.status ?? "—"}</div>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <Button className="w-full rounded-2xl" variant="outline" onClick={() => onViewDetails(ride)}>
          View Details
        </Button>
      </div>
    </div>
  );
}

