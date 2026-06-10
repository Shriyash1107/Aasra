"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function OnboardingWelcomePage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 pb-10 pt-6">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-primary/15 border border-primary/25">
            <span className="text-lg">🛡️</span>
          </div>
          <div>
            <div className="text-sm font-semibold text-text">AASRA</div>
            <div className="text-[11px] text-muted">Safe ride protection</div>
          </div>
        </div>
        <Badge variant="outline">Onboarding</Badge>
      </header>

      <div className="mt-6">
        <h1 className="text-2xl font-extrabold tracking-tight">Welcome to safer rides</h1>
        <p className="mt-2 text-sm text-muted">
          Aasra helps you request rides with women-driver preference, SOS protection, live tracking, and safety insights.
        </p>
      </div>

      <section className="mt-5 grid gap-3">
        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-sm font-semibold">Women drivers first</div>
              <div className="mt-1 text-xs text-muted">Driver selection is designed to prioritize verified women drivers.</div>
            </div>
            <div className="grid h-9 w-9 place-items-center rounded-2xl bg-primary/15 border border-primary/25">👩</div>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-sm font-semibold">SOS protection</div>
              <div className="mt-1 text-xs text-muted">Emergency SOS button available during rides (connect to backend later).</div>
            </div>
            <div className="grid h-9 w-9 place-items-center rounded-2xl bg-danger/15 border border-danger/25">☎</div>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-sm font-semibold">Live tracking</div>
              <div className="mt-1 text-xs text-muted">Share trip updates with your emergency contacts.</div>
            </div>
            <div className="grid h-9 w-9 place-items-center rounded-2xl bg-primary/15 border border-primary/25">📍</div>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-sm font-semibold">Crime heatmap preview</div>
              <div className="mt-1 text-xs text-muted">UI preview now; connect real data once backend endpoints exist.</div>
            </div>
            <div className="grid h-9 w-9 place-items-center rounded-2xl bg-muted/30 border border-border">🗺️</div>
          </div>
        </div>
      </section>

      <div className="mt-auto pb-2">
        <Button
          className="w-full rounded-2xl"
          onClick={() => {
            window.location.href = "/onboarding/profile";
          }}
        >
          Continue
        </Button>

        {!mounted ? (
          <div className="mt-2 text-[11px] text-muted">Loading…</div>
        ) : (
          <div className="mt-2 text-[11px] text-muted">You can edit this later in Profile.</div>
        )}
      </div>
    </div>
  );
}

