"use client";

export function DriverCard({
  loading,
  ride,
}: {
  loading: boolean;
  ride: {
    driver?: {
      name?: string;
      photo_url?: string;
      vehicle_type?: string;
      vehicle_number?: string;
      rating?: number;
    } | undefined;
  } | null;
}) {
  const driver = ride?.driver;

  return (
    <div className="rounded-3xl border border-border bg-card/40 p-4">
      <div className="flex items-center gap-3">
        <div className="grid h-14 w-14 place-items-center overflow-hidden rounded-3xl bg-background border border-border">
          {driver?.photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={driver.photo_url} alt={driver?.name ?? "Driver"} className="h-full w-full object-cover" />
          ) : (
            <div className="text-[11px] text-muted">Photo</div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <div className="truncate text-sm font-semibold text-text">{loading ? "Loading…" : driver?.name ?? "Driver name"}</div>
            <div className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-[11px] font-semibold text-text">
              ★ {driver?.rating ?? "4.8"}
            </div>
          </div>
          <div className="mt-1 text-[11px] text-muted">
            {loading ? "Getting driver details" : "Vehicle & identification"}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-2xl bg-background border border-border p-3">
          <div className="text-[11px] text-muted">Vehicle type</div>
          <div className="mt-1 text-sm font-semibold">{loading ? "…" : driver?.vehicle_type ?? "—"}</div>
        </div>
        <div className="rounded-2xl bg-background border border-border p-3">
          <div className="text-[11px] text-muted">Vehicle number</div>
          <div className="mt-1 text-sm font-semibold break-all">{loading ? "…" : driver?.vehicle_number ?? "—"}</div>
        </div>
      </div>

      <div className="mt-3 rounded-2xl bg-background border border-border p-3">
        <div className="text-[11px] text-muted">TODO</div>
        <div className="mt-1 text-[12px] text-text">Backend-driven driver acceptance + assigned vehicle details once endpoints exist.</div>
      </div>
    </div>
  );
}

