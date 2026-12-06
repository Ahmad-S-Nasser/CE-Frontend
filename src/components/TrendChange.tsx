// Direction of change: arrow + sign + colour, never colour alone. Arrows never mirror in RTL.
// onDark is kept for call sites on navy surfaces. compact: smaller pill, used in the price strip.
export default function TrendChange({ value, onDark = false, compact = false }: { value: number | null; onDark?: boolean; compact?: boolean }) {
  if (value === null || value === undefined) return <span className="text-ink-muted">—</span>;
  if (value === 0) return <span className={`num ${onDark ? "text-brand-300" : "text-ink-muted"}`}>– 0</span>;
  const up = value > 0;
  // Tinted pill with dark coloured text works on light and navy surfaces alike (trend-up is green, trend-down is red: owner decision, see design/tokens.json), so the change is coloured everywhere, also in the top price strip.
  const cls = up ? "bg-trend-up-tint text-trend-up" : "bg-trend-down-tint text-trend-down";
  return (
    <span className={`num inline-flex items-center gap-1 font-semibold ${compact ? "rounded-pill px-1.5 text-xs" : "rounded-pill px-2 text-sm"} ${cls}`}>
      <span aria-hidden>{up ? "▲" : "▼"}</span>
      {up ? "+" : "−"}{Math.abs(value)}
    </span>
  );
}
