"use client";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { RideCardModel } from "./ride-card";

function TimelineRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="text-[11px] text-muted">{label}</div>
      <div className="text-[12px] text-text text-right">{value ?? "—"}</div>
    </div>
  );
}

export function RideDetailsModal({
  open,
  onOpenChange,
  ride,
  onDownloadReceipt,
  onReportIssue,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ride: RideCardModel | null;
  onDownloadReceipt: (ride: RideCardModel) => void;
  onReportIssue: (ride: RideCardModel) => void;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <div className="p-1">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-base font-semibold">Ride Details</div>
            <div className="mt-1 text-[11px] text-muted">{ride?.id ?? "—"}</div>
          </div>
          <div>
            <Button
              variant="outline"
              className="rounded-full px-4"
              onClick={() => {
                if (ride) onOpenChange(false);
              }}
            >
              Close
            </Button>
          </div>
        </div>

        {!ride ? (
          <div className="mt-4 text-[12px] text-muted">No ride selected.</div>
        ) : (
          <div className="mt-4 grid gap-3">
            <div className="rounded-3xl border border-border bg-card/40 p-4">
              <div className="text-xs font-semibold text-muted">Driver Information</div>
              <div className="mt-2 text-sm font-semibold">{ride.driver?.name ?? "—"}</div>
              <div className="mt-1 text-[12px] text-muted">TODO: add driver rating/phone when backend provides.</div>
            </div>

            <div className="rounded-3xl border border-border bg-card/40 p-4">
              <div className="text-xs font-semibold text-muted">Route Information</div>
              <div className="mt-2 text-sm font-semibold break-words">{ride.pickup_address ?? "—"}</div>
              <div className="mt-1 text-[12px] text-muted">→ {ride.drop_address ?? "—"}</div>
              <div className="mt-3 rounded-2xl bg-background border border-border p-3">
                <div className="text-[11px] text-muted">Vehicle</div>
                <div className="mt-1 text-sm font-semibold">{ride.vehicle_type ?? "—"}</div>
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-card/40 p-4">
              <div className="text-xs font-semibold text-muted">Fare Breakdown</div>
              <div className="mt-2 text-sm font-semibold">
                {ride.fare_amount == null ? "—" : `${ride.fare_currency ?? "INR"} ${Number(ride.fare_amount).toFixed(0)}`}
              </div>
              <div className="mt-1 text-[12px] text-muted">TODO: add tax/discount components when backend provides.</div>
            </div>

            <div className="rounded-3xl border border-border bg-card/40 p-4">
              <div className="text-xs font-semibold text-muted">Ride Timeline</div>
              <div className="mt-3 grid gap-2">
                <TimelineRow label="Requested" value={"TODO"} />
                <TimelineRow label="Driver accepted" value={"TODO"} />
                <TimelineRow label="Pickup" value={"TODO"} />
                <TimelineRow label="Completed" value={"TODO"} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                className="w-full rounded-2xl"
                onClick={() => {
                  if (ride) onDownloadReceipt(ride);
                }}
              >
                Download Receipt
              </Button>
              <Button
                variant="destructive"
                className="w-full rounded-2xl"
                onClick={() => {
                  if (ride) onReportIssue(ride);
                }}
              >
                Report Issue
              </Button>
            </div>

            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-3">
              <div className="text-[11px] text-muted">TODO</div>
              <div className="mt-1 text-[12px] text-text">
                Receipt download and reporting will be wired when corresponding ride-history endpoints exist.
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

