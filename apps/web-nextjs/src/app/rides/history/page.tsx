"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, apiFetch } from "@/lib/api";
import { RideCard, type RideCardModel } from "@/components/ride/ride-card";
import { RideDetailsModal } from "@/components/ride/ride-details-modal";

type RideStatusFilter = "all" | "completed" | "cancelled" | "active";

type RideHistoryResponse = {
  rides?: RideCardModel[];
};

function normalizeStatus(s?: string) {
  const v = (s ?? "").toLowerCase();
  if (v.includes("cancel")) return "cancelled";
  if (v.includes("complete") || v.includes("completed")) return "completed";
  if (v.includes("active") || v.includes("ongoing") || v.includes("in_progress") || v.includes("accepted")) return "active";
  return "active";
}

export default function RideHistoryPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [rides, setRides] = useState<RideCardModel[]>([]);

  const [filter, setFilter] = useState<RideStatusFilter>("all");

  const [searchRideId, setSearchRideId] = useState("");
  const [searchDestination, setSearchDestination] = useState("");

  const [searchBusy, setSearchBusy] = useState(false);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedRide, setSelectedRide] = useState<RideCardModel | null>(null);

  async function loadHistory() {
    setLoading(true);
    setError(null);
    try {
      // Try existing backend endpoints if they exist.
      // TODO: Replace with actual ride-history list endpoint when available.
      const res = await apiFetch<RideHistoryResponse>("/rides/history");
      setRides(res?.rides ?? []);
    } catch (e: unknown) {
      // No fake data; leave empty.
      const msg = e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Failed to load ride history";
      setError(msg);
      setRides([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadHistory();
  }, []);

  const filteredRides = useMemo(() => {
    if (filter === "all") return rides;
    return rides.filter((r) => normalizeStatus(r.status) === filter);
  }, [rides, filter]);

  const searchedRides = useMemo(() => {
    const idQ = searchRideId.trim().toLowerCase();
    const destQ = searchDestination.trim().toLowerCase();

    if (!idQ && !destQ) return filteredRides;

    return filteredRides.filter((r) => {
      const idMatch = idQ ? String(r.id ?? "").toLowerCase().includes(idQ) : true;
      const destMatch = destQ
        ? [r.pickup_address, r.drop_address]
            .filter(Boolean)
            .some((x) => String(x).toLowerCase().includes(destQ))
        : true;
      return idMatch && destMatch;
    });
  }, [filteredRides, searchRideId, searchDestination]);

  function onViewDetails(ride: RideCardModel) {
    setSelectedRide(ride);
    setDetailsOpen(true);
  }

  async function onDownloadReceipt(ride: RideCardModel) {
    // UI only. No endpoints specified in task.
    // TODO: Wire to backend receipt endpoint when available.
    void ride;
    alert("TODO: Receipt download not wired yet.");
  }

  async function onReportIssue(ride: RideCardModel) {
    // UI only. No endpoints specified in task.
    // TODO: Wire to backend report issue endpoint when available.
    void ride;
    alert("TODO: Report issue not wired yet.");
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 pb-10 pt-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/15 border border-primary/25">📚</div>
          <div>
            <div className="text-sm font-semibold text-text">Ride History</div>
            <div className="text-[11px] text-muted">Search, filter and view details</div>
          </div>
        </div>
        <Badge variant="outline">LIVE</Badge>
      </header>

      <div className="mt-4 grid gap-3">
        {/* Filters */}
        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="text-xs font-semibold text-muted">Filters</div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button variant={filter === "all" ? "default" : "outline"} className="rounded-2xl" onClick={() => setFilter("all")}>
              All
            </Button>
            <Button
              variant={filter === "completed" ? "default" : "outline"}
              className="rounded-2xl"
              onClick={() => setFilter("completed")}
            >
              Completed
            </Button>
            <Button
              variant={filter === "cancelled" ? "default" : "outline"}
              className="rounded-2xl"
              onClick={() => setFilter("cancelled")}
            >
              Cancelled
            </Button>
            <Button
              variant={filter === "active" ? "default" : "outline"}
              className="rounded-2xl"
              onClick={() => setFilter("active")}
            >
              Active
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="text-xs font-semibold text-muted">Search</div>
          <div className="mt-3 grid gap-3">
            <div>
              <div className="text-[11px] text-muted">Search by Ride ID</div>
              <div className="mt-2">
                <Input
                  value={searchRideId}
                  onChange={(e) => setSearchRideId(e.target.value)}
                  placeholder="e.g., ride_123"
                />
              </div>
            </div>

            <div>
              <div className="text-[11px] text-muted">Search by Destination</div>
              <div className="mt-2">
                <Input value={searchDestination} onChange={(e) => setSearchDestination(e.target.value)} placeholder="e.g., Connaught Place" />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="rounded-2xl flex-1"
                disabled={searchBusy}
                onClick={() => {
                  // Client-side filtering is already applied; UI action kept.
                  setSearchBusy(false);
                }}
              >
                Search
              </Button>
              <Button
                variant="secondary"
                className="rounded-2xl"
                onClick={() => {
                  setSearchRideId("");
                  setSearchDestination("");
                }}
              >
                Clear
              </Button>
            </div>

            <div className="text-[11px] text-muted">Showing {searchedRides.length} rides</div>
          </div>
        </div>

        {/* List */}
        <div className="grid gap-3">
          {loading ? (
            <div className="rounded-3xl border border-border bg-card/40 p-4 text-[12px] text-muted">Loading ride history…</div>
          ) : error ? (
            <div className="rounded-3xl border border-danger bg-card/40 p-4 text-[12px] text-danger">{error}</div>
          ) : searchedRides.length === 0 ? (
            <div className="rounded-3xl border border-border bg-card/40 p-4 text-[12px] text-muted">No rides found.</div>
          ) : (
            searchedRides.map((r) => <RideCard key={r.id ?? Math.random()} ride={r} onViewDetails={onViewDetails} />)
          )}
        </div>
      </div>

      <RideDetailsModal
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        ride={selectedRide}
        onDownloadReceipt={onDownloadReceipt}
        onReportIssue={onReportIssue}
      />
    </div>
  );
}

