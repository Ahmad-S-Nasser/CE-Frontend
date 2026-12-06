export type Series = { label: string; points: { date: string; value: number }[] };
const STYLE = [
  { cls: "text-brand-700", dash: undefined }, { cls: "text-warning", dash: "6 4" }, { cls: "text-brand-500", dash: "2 3" }, { cls: "text-ink-muted", dash: "10 4 2 4" },
];

/** Dependency-free SVG line chart. Series are distinguished by colour AND dash pattern; the data is also available as a table. Numbers stay LTR. */
export default function LineChart({ series, unit, emptyText, tableLabel, dateLabel }: { series: Series[]; unit: string; emptyText: string; tableLabel: string; dateLabel: string }) {
  const all = series.flatMap((s) => s.points);
  if (all.length === 0) return <p className="rounded-md bg-neutral-100 p-6 text-center text-ink-muted">{emptyText}</p>;
  const W = 760, H = 280, L = 56, R = 12, T = 12, B = 28;
  const days = (d: string) => Date.parse(d + "T00:00:00Z") / 864e5;
  const x0 = Math.min(...all.map((p) => days(p.date))), x1 = Math.max(...all.map((p) => days(p.date)));
  const lo = Math.min(...all.map((p) => p.value)), hi = Math.max(...all.map((p) => p.value));
  const pad = Math.max((hi - lo) * 0.1, 10), y0 = lo - pad, y1 = hi + pad;
  const X = (d: string) => L + (x1 === x0 ? (W - L - R) / 2 : ((days(d) - x0) / (x1 - x0)) * (W - L - R));
  const Y = (v: number) => T + (1 - (v - y0) / (y1 - y0)) * (H - T - B);
  const ticks = [0, 1, 2, 3, 4].map((i) => y0 + ((y1 - y0) * i) / 4);
  const dates = [...new Set(all.map((p) => p.date))].sort();
  const xl = [dates[0], dates[Math.floor(dates.length / 2)], dates[dates.length - 1]];
  return (
    <figure className="grid gap-2" dir="ltr">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={series.map((s) => s.label).join(" / ")} className="w-full">
        {ticks.map((t) => <g key={t}><line x1={L} x2={W - R} y1={Y(t)} y2={Y(t)} stroke="var(--color-border)" strokeWidth="1" /><text x={L - 6} y={Y(t) + 4} textAnchor="end" fontSize="11" fill="var(--color-ink-muted)">{Math.round(t).toLocaleString("en-US")}</text></g>)}
        {[...new Set(xl)].map((d, i, a) => <text key={d} x={X(d)} y={H - 8} fontSize="11" fill="var(--color-ink-muted)" textAnchor={i === 0 && a.length > 1 ? "start" : i === a.length - 1 && a.length > 1 ? "end" : "middle"}>{d}</text>)}
        {series.map((s, i) => {
          const st = STYLE[i % STYLE.length];
          const d = s.points.map((p, j) => `${j ? "L" : "M"}${X(p.date).toFixed(1)} ${Y(p.value).toFixed(1)}`).join(" ");
          return (
            <g key={s.label + i} className={st.cls}>
              <path d={d} fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray={st.dash} strokeLinejoin="round" strokeLinecap="round" />
              {s.points.length <= 40 && s.points.map((p) => <circle key={p.date} cx={X(p.date)} cy={Y(p.value)} r="3" fill="currentColor"><title>{`${s.label} · ${p.date} · ${p.value.toLocaleString("en-US")} ${unit}`}</title></circle>)}
            </g>);
        })}
      </svg>
      <figcaption className="flex flex-wrap gap-4 text-sm" dir="auto">
        {series.map((s, i) => <span key={s.label + i} className={`flex items-center gap-2 ${STYLE[i % STYLE.length].cls}`}><svg width="28" height="8" aria-hidden><line x1="0" x2="28" y1="4" y2="4" stroke="currentColor" strokeWidth="2.5" strokeDasharray={STYLE[i % STYLE.length].dash} /></svg><span className="text-ink">{s.label}</span></span>)}
      </figcaption>
      <details className="text-sm" dir="auto"><summary className="cursor-pointer text-brand-700 underline">{tableLabel}</summary>
        <div className="mt-2 max-h-64 overflow-auto"><table className="w-full"><thead><tr className="bg-neutral-100"><th className="p-2 text-start">{dateLabel}</th>{series.map((s) => <th key={s.label} className="p-2 text-start">{s.label}</th>)}</tr></thead>
          <tbody>{[...dates].reverse().map((d) => <tr key={d} className="border-t border-border"><td className="num p-2">{d}</td>{series.map((s) => <td key={s.label} className="num p-2">{s.points.find((p) => p.date === d)?.value.toLocaleString("en-US") ?? "—"}</td>)}</tr>)}</tbody></table></div>
      </details>
    </figure>
  );
}
