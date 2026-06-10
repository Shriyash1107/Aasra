"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";

export default function DriverActionPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  const disabled = useMemo(() => loading, [loading]);

  async function onGenerate() {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // TODO: Define real backend integration.
      // This route intentionally does not call non-existent endpoints.
      // await apiFetch("/driverAction/generate", { method: "POST", body: JSON.stringify({}) });

      setResult(
        "TODO: Implement /driverAction backend endpoint to generate README/onboarding materials." 
      );
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "DriverAction failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-6">
      <h1 className="text-2xl font-extrabold">Driver Action</h1>
      <p className="mt-2 text-sm text-muted">Generate driver onboarding materials (TODO integration).</p>

      <div className="mt-6 rounded-3xl border border-border bg-card/40 p-4">
        <Button className="w-full rounded-2xl" disabled={disabled} onClick={() => void onGenerate()}>
          {loading ? "Generating…" : "Generate"}
        </Button>

        {error ? <div className="mt-3 text-sm text-danger">{error}</div> : null}
        {result ? <div className="mt-3 text-sm text-text">{result}</div> : null}

        <div className="mt-3 text-[12px] text-muted">
          TODO: Replace with real implementation when backend endpoint exists.
        </div>
      </div>
    </div>
  );
}

