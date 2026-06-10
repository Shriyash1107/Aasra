"use client";

import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiFetch, ApiError } from "@/lib/api";

type DriverVerificationStatus = "pending" | "under_review" | "approved" | "rejected";

type DriverVerificationStatusApi = {
  // TODO: Align fields with backend response shape.
  status?: DriverVerificationStatus;
  // TODO: include rejection reason fields when backend defines them
  // rejection_reason?: string;
};

export default function DriverVerificationStatusPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [status, setStatus] = useState<DriverVerificationStatus | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);

    try {
      // Requirement: GET /api/driver-verification/my-status
      const res = await apiFetch<DriverVerificationStatusApi>("/driver-verification/my-status");

      const s = res.status ?? null;
      setStatus(s);

      // TODO: backend shape for rejection reason not provided.
      setRejectionReason(null);
    } catch (e: unknown) {
      const msg =
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? e.message
            : "Failed to load status";

      setError(msg);
      setStatus(null);
      setRejectionReason(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const badge =
    loading || status === null ? (
      <Badge variant="outline" className="rounded-full">Loading…</Badge>
    ) : status === "pending" ? (
      <Badge variant="outline" className="rounded-full border-amber-500/30 text-amber-800 bg-amber-500/10">Pending</Badge>
    ) : status === "under_review" ? (
      <Badge variant="outline" className="rounded-full">Under Review</Badge>
    ) : status === "approved" ? (
      <Badge variant="outline" className="rounded-full border-emerald-500/30 text-emerald-700 bg-emerald-500/10">Approved</Badge>
    ) : (
      <Badge variant="outline" className="rounded-full border-danger/40 text-danger bg-danger/10">Rejected</Badge>
    );

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-10 pt-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl border border-primary/20 bg-primary/10">✅</div>
            <div>
              <h1 className="text-base font-bold text-text">Driver Verification Status</h1>
              <div className="mt-0.5 text-[12px] text-muted">Track progress of your submitted documents</div>
            </div>
          </div>
        </div>
        {badge}
      </header>

      {error ? (
        <div className="mt-4 rounded-3xl border border-danger bg-card/40 p-3 text-sm text-danger">
          {error}
          <div className="mt-2">
            <Button variant="outline" className="w-full rounded-2xl" onClick={() => void load()}>
              Retry
            </Button>
          </div>
        </div>
      ) : null}

      {loading ? (
        <div className="mt-4 rounded-3xl border border-border bg-card/40 p-4">
          <div className="h-5 w-36 animate-pulse rounded bg-muted" />
          <div className="mt-3 grid gap-2">
            <div className="h-4 w-full animate-pulse rounded bg-muted/60" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-muted/60" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-muted/60" />
          </div>
        </div>
      ) : null}

      {!loading ? (
        <div className="mt-4 grid gap-3">
          <section className="rounded-3xl border border-border bg-card/40 p-4">
            <div className="text-sm font-semibold text-text">Current State</div>
            <div className="mt-2 text-[12px] text-muted">
              {status === null
                ? "No status available"
                : status === "pending"
                  ? "Your documents are waiting for review."
                  : status === "under_review"
                    ? "Your submission is under review."
                    : status === "approved"
                      ? "Your driver account has been approved."
                      : "Your submission was rejected."}
            </div>
          </section>

          {status === "rejected" ? (
            <section className="rounded-3xl border border-danger/40 bg-danger/10 p-4">
              <div className="text-sm font-semibold text-danger">Rejected</div>
              <div className="mt-2 text-[12px] text-muted">
                {rejectionReason ? rejectionReason : "Rejection reason not provided."}
              </div>
              <div className="mt-3 text-[11px] text-muted">
                TODO: show backend-provided rejection reason and allow re-upload.
              </div>
            </section>
          ) : null}

          <section className="rounded-3xl border border-border bg-card/30 p-4">
            <div className="text-sm font-semibold text-text">Update Documents</div>
            <div className="mt-1 text-[12px] text-muted">Resubmit when backend allows changes.</div>
            <Button
              variant="outline"
              className="mt-3 w-full rounded-2xl"
              onClick={() => {
                window.location.href = "/driver/verification";
              }}
            >
              Go to Verification
            </Button>
          </section>

          <section className="rounded-3xl border border-border bg-card/40 p-4">
            <div className="text-sm font-semibold text-text">API</div>
            <div className="mt-2 text-[12px] text-muted">
              Uses: <span className="font-semibold text-text">GET /api/driver-verification/my-status</span>
            </div>
          </section>
        </div>
      ) : null}

      {!loading && !error && status !== null ? (
        <div className="mt-4 rounded-3xl border border-border bg-background/30 p-4 text-[11px] text-muted">
          TODO: Add last-updated timestamp and document summary when backend provides it.
        </div>
      ) : null}
    </div>
  );
}

