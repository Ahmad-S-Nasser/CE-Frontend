// Direction of change: arrow + sign + colour, never colour alone. Arrows never mirror in RTL.
// onDark: for navy surfaces. compact: plain coloured text (no pill), used in the price strip.
export default function TrendChange({ value, onDark = false, compact = false }: { value: number | null; onDark?: boolean; compact?: boolean }) {
  if (value === null || value === undefined) return <span className="text-ink-muted">—</span>;
  if (value === 0) return <span className={`num ${onDark ? "text-brand-300" : "text-ink-muted"}`}>– 0</span>;
  const up = value > 0;
  const cls = onDark
    ? compact ? (up ? "text-trend-up-tint" : "text-trend-down-tint") : "bg-on-dark/15 text-on-dark"
    : up ? "bg-trend-up-tint text-trend-up" : "bg-trend-down-tint text-trend-down";
  return (
    <span className={`num inline-flex items-center gap-1 text-sm font-semibold ${compact ? "" : "rounded-pill px-2"} ${cls}`}>
      <span aria-hidden>{up ? "▲" : "▼"}</span>
      {up ? "+" : "−"}{Math.abs(value)}
    </span>
  );
}
