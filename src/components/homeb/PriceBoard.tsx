"use client";
import { useState } from "react";
import PriceTable from "@/components/PriceTable";
import type { PriceRow } from "@/lib/api";
import type { Lang } from "@/lib/i18n";

// Tabs filter the table by product. All rows are in the server-rendered HTML (indexable); the tabs only hide rows.
export default function PriceBoard({ rows, products, lang, updated, labels }: {
  rows: PriceRow[]; products: { slug: string; name: string }[]; lang: Lang; updated: string | null;
  labels: { all: string; lastUpdated: string; unit: string; empty: string };
}) {
  const [tab, setTab] = useState("all");
  const shown = tab === "all" ? rows : rows.filter((r) => r.productSlug === tab);
  const tabs = [{ slug: "all", name: labels.all }, ...products];
  return (
    <div>
      <div role="tablist" className="mb-4 flex flex-wrap gap-2">
        {tabs.map((p) => (
          <button key={p.slug} type="button" role="tab" aria-selected={tab === p.slug} onClick={() => setTab(p.slug)}
            className={`min-h-11 rounded-pill px-5 text-sm font-semibold ${tab === p.slug ? "bg-brand-700 text-on-dark" : "bg-brand-100 hover:bg-brand-300"}`}>{p.name}</button>
        ))}
      </div>
      {updated && <p className="mb-2 flex flex-wrap items-center gap-2 text-sm"><span className="rounded-pill bg-brand-100 px-3 py-0.5">{labels.lastUpdated}</span><span className="num">{updated}</span><span className="text-ink-muted">· {labels.unit}</span></p>}
      {shown.length ? <PriceTable rows={shown} lang={lang} /> : <p className="rounded-md bg-neutral-100 p-4 text-ink-muted">{labels.empty}</p>}
    </div>
  );
}
