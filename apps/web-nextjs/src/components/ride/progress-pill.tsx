export function ProgressPill({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="rounded-full border border-primary/30 bg-primary/10 px-3 py-2">
      <div className="text-[11px] text-muted">Progress</div>
      <div className="text-sm font-semibold">{clamped}%</div>
    </div>
  );
}

