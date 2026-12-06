// Direction of change: arrow + sign + colour, never colour alone. Arrows never mirror in RTL.
export default function TrendChange({ value, onDark = false }: { value: number | null; onDark?: boolean }) {
  if (value === null || value === undefined) return <span className="text-ink-muted">—</span>;
  if (value === 0) return <span className={`num ${onDark ? "" : "text-ink-muted"}`}>0</span>;
  const up = value > 0;
  const cls = onDark
    ? "bg-on-dark/15 text-on-dark"
    : up ? "bg-trend-up-tint text-trend-up" : "bg-trend-down-tint text-trend-down";
  return (
    <span className={`num inline-flex items-center gap-1 rounded-pill px-2 text-sm font-semibold ${cls}`}>
      <span aria-hidden>{up ? "▲" : "▼"}</span>
      {up ? "+" : "−"}{Math.abs(value)}
    </span>
  );
}
