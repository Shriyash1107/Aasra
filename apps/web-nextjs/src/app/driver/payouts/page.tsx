"use client";

import { useEffect, useMemo, useState } from "react";

import { ApiError } from "../../../lib/api";
import { apiFetch } from "../../../lib/api";

import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";

type PayoutStatus = "pending" | "processing" | "completed" | "failed" | "unknown";

type PayoutSummary = {
  available?: number;
  pending?: number;
  total_withdrawn?: number;
};

type PayoutBankDetails = {
  account_holder_name?: string;
  bank_name?: string;
  account_number_masked?: string;
  ifsc_code?: string;
};

type PayoutHistoryItem = {
  payout_id?: string;
  date?: string;
  amount?: number;
  currency?: string;
  status?: PayoutStatus;
};

type PayoutsResponse = {
  summary?: PayoutSummary;
  bank?: PayoutBankDetails;
  payouts?: PayoutHistoryItem[];
};

function formatCurrency(amount: number | undefined | null, currency?: string | null): string {
  if (typeof amount !== "number" || Number.isNaN(amount)) return "—";
  const cur = currency ?? "INR";
  return `${cur} ${amount.toFixed(0)}`;
}

function formatDate(value?: string): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString();
}

function StatusBadge({ status }: { status?: PayoutStatus }) {
  const s: PayoutStatus = status ?? "unknown";
  if (s === "pending") {
    return <Badge variant="outline" className="rounded-full border-yellow-500/30 text-yellow-800 bg-yellow-500/10">Pending</Badge>;
  }
  if (s === "processing") {
    return <Badge variant="outline" className="rounded-full border-blue-500/30 text-blue-800 bg-blue-500/10">Processing</Badge>;
  }
  if (s === "completed") {
    return <Badge variant="outline" className="rounded-full border-emerald-500/30 text-emerald-800 bg-emerald-500/10">Completed</Badge>;
  }
  if (s === "failed") {
    return <Badge variant="outline" className="rounded-full border-red-500/30 text-red-800 bg-red-500/10">Failed</Badge>;
  }
  return <Badge variant="outline" className="rounded-full">{s}</Badge>;
}

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-3xl border border-border bg-card/40 p-4">
      <div className="text-[12px] text-muted">{label}</div>
      <div className="mt-2 text-2xl font-extrabold text-text">{value}</div>
      {sub ? <div className="mt-1 text-[11px] text-muted">{sub}</div> : null}
    </div>
  );
}

function EmptyState({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="rounded-3xl border border-border bg-card/40 p-4 text-center">
      <div className="text-sm font-extrabold text-text">{title}</div>
      {subtitle ? <div className="mt-1 text-[12px] text-muted">{subtitle}</div> : null}
    </div>
  );
}

export default function DriverPayoutsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [summary, setSummary] = useState<PayoutSummary>({});
  const [bank, setBank] = useState<PayoutBankDetails>({});
  const [payouts, setPayouts] = useState<PayoutHistoryItem[]>([]);

  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const currency = "INR";

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError(null);
      setSuccessMessage(null);

      try {
        // Backend rules: use existing APIs if available.
        // No driver payout endpoints exist in the currently listed backend modules.
        // TODO: Replace with real backend integration once endpoints are available.
        // const data = await apiFetch<PayoutsResponse>(`/driver/payouts`)
        if (!mounted) return;
        setSummary({});
        setBank({});
        setPayouts([]);
      } catch (e: unknown) {
        if (!mounted) return;
        const msg = e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Failed to load payouts";
        setError(msg);
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    }

    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const payoutSummaryCards = useMemo(() => {
    return {
      available: formatCurrency(summary.available ?? undefined, currency),
      pending: formatCurrency(summary.pending ?? undefined, currency),
      totalWithdrawn: formatCurrency(summary.total_withdrawn ?? undefined, currency),
    };
  }, [summary]);

  async function requestPayout() {
    setActionLoading("request");
    setError(null);
    setSuccessMessage(null);

    try {
      // TODO: backend endpoint to request payout.
      // await apiFetch('/driver/payouts/request', { method:'POST', body: JSON.stringify({ ... }) })
      setSuccessMessage("Payout request submitted. (TODO: backend integration)");
    } catch (e: unknown) {
      const msg = e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Failed to request payout";
      setError(msg);
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-10 pt-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-text">Payouts</div>
          <div className="mt-1 text-[11px] text-muted">Withdraw earnings to bank</div>
        </div>
        <Badge variant="outline" className="rounded-full">Driver</Badge>
      </header>

      <section className="mt-4 grid grid-cols-2 gap-3">
        <StatCard label="Available Balance" value={payoutSummaryCards.available} />
        <StatCard label="Pending Balance" value={payoutSummaryCards.pending} />
        <StatCard label="Total Withdrawn" value={payoutSummaryCards.totalWithdrawn} />
        <div className="hidden" />
      </section>

      <section className="mt-4 rounded-3xl border border-border bg-card/40 p-4">
        <div className="text-[12px] font-bold text-text">Bank Details</div>

        <div className="mt-3 grid gap-3">
          <div className="rounded-2xl bg-background border border-border p-3">
            <div className="text-[11px] text-muted">Account Holder Name</div>
            <div className="mt-1 text-sm font-semibold">{bank.account_holder_name ?? "—"}</div>
          </div>
          <div className="rounded-2xl bg-background border border-border p-3">
            <div className="text-[11px] text-muted">Bank Name</div>
            <div className="mt-1 text-sm font-semibold">{bank.bank_name ?? "—"}</div>
          </div>
          <div className="rounded-2xl bg-background border border-border p-3">
            <div className="text-[11px] text-muted">Account Number (masked)</div>
            <div className="mt-1 text-sm font-semibold">{bank.account_number_masked ?? "—"}</div>
          </div>
          <div className="rounded-2xl bg-background border border-border p-3">
            <div className="text-[11px] text-muted">IFSC Code</div>
            <div className="mt-1 text-sm font-semibold">{bank.ifsc_code ?? "—"}</div>
          </div>
        </div>

        <div className="mt-4">
          <Button className="w-full rounded-2xl" disabled={!!actionLoading} onClick={() => void requestPayout()}>
            {actionLoading === "request" ? "Requesting…" : "Request Payout"}
          </Button>
        </div>

        <div className="mt-2 text-[11px] text-muted text-center">
          TODO: bank details fetch/update APIs.
        </div>
      </section>

      <section className="mt-4 rounded-3xl border border-border bg-card/40 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[12px] font-bold text-text">Payout History</div>
            <div className="mt-1 text-[11px] text-muted">Your withdrawal requests</div>
          </div>
          <div className="w-20" />
        </div>

        <div className="mt-3">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-2xl border border-border bg-background/30 p-3 animate-pulse">
                  <div className="h-4 w-2/3 rounded bg-border/60" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-border/60" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-danger bg-card/40 p-4 text-sm text-danger">{error}</div>
          ) : payouts.length === 0 ? (
            <EmptyState title="No payout history" subtitle="Once you request a payout, it will appear here." />
          ) : (
            <div className="space-y-3">
              {payouts.map((p) => (
                <div key={p.payout_id ?? `${p.date ?? ""}-${Math.random()}`} className="rounded-2xl border border-border bg-background/30 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] text-muted">Payout ID</div>
                      <div className="mt-1 text-sm font-extrabold text-text break-all">{p.payout_id ?? "—"}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-muted">Status</div>
                      <div className="mt-1"> <StatusBadge status={p.status} /> </div>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div>
                      <div className="text-[11px] text-muted">Date</div>
                      <div className="mt-1 text-sm font-semibold">{formatDate(p.date)}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-muted">Amount</div>
                      <div className="mt-1 text-sm font-semibold">{formatCurrency(p.amount, p.currency ?? currency)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {successMessage ? (
          <div className="mt-3 rounded-3xl border border-primary/30 bg-primary/10 p-3 text-sm text-text">{successMessage}</div>
        ) : null}
      </section>

      <div className="mt-4">
        <Input type="text" placeholder="TODO: search by payout ID" disabled />
      </div>
    </div>
  );
}

