import { t, type Lang } from "@/lib/i18n";
import type { PriceRow } from "@/lib/api";
import TrendChange from "./TrendChange";

const fmt = (n: number | null, na: string) =>
  n === null ? <span className="text-ink-muted">{na}</span> : <span className="num">{n.toLocaleString("en-US")}</span>;

// Server-rendered so the public tier is indexable. One row per company/product/governorate, each with its own stamp.
export default function PriceTable({ rows, lang }: { rows: PriceRow[]; lang: Lang }) {
  const d = t[lang];
  return (
    <div className="overflow-x-auto rounded-md border border-border shadow-card">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{d.pricesTitle} ({d.unit})</caption>
        <thead>
          <tr>
            {d.cols.map((c) => (
              <th key={c} scope="col" className="whitespace-nowrap bg-neutral-100 p-3 text-start font-semibold text-ink-muted">{c}</th>
            ))}
            <th scope="col" className="whitespace-nowrap bg-neutral-100 p-3 text-start font-semibold text-ink-muted">{d.updated}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const change = r.avg !== null && r.prev !== null ? r.avg - r.prev : null;
            const spread = r.min !== null && r.max !== null ? r.max - r.min : null;
            return (
              <tr key={`${r.tradeNameId}-${r.governorateSlug}`} className="border-t border-border">
                <td className="p-3">{r.company}</td>
                <td className="p-3">{r.tradeName}</td>
                <td className="p-3">{r.governorate}</td>
                <td className="p-3 text-end">{fmt(r.min, d.na)}</td>
                <td className="p-3 text-end">{fmt(r.max, d.na)}</td>
                <td className="p-3 text-end font-semibold">{fmt(r.avg, d.na)}</td>
                <td className="p-3 text-end">{fmt(r.prev, d.na)}</td>
                <td className="p-3 text-end"><TrendChange value={change} /></td>
                <td className="p-3 text-end">{fmt(spread, d.na)}</td>
                <td className="whitespace-nowrap p-3">
                  <span className="num text-ink-muted">{r.updatedAt}</span>
                  {r.stale && <span className="ms-2 rounded-pill bg-warning-tint px-2 text-warning">{d.notToday}</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
