"use client";
import { useEffect, useRef, useState } from "react";
import geo from "@/data/egypt-map.json";
import type { MapCopy } from "@/lib/copyMap";

export type GovSummary = { id: string; iso: string | null; name: string; producers: number; brands: number; priced: number; avg: number | null };
type Box = { x: number; y: number; w: number; h: number };
type Region = { d: string; cx: number; cy: number; bbox: number[] };
const regions = geo.regions as Record<string, Region>;
const [, , VW, VH] = geo.viewBox;
const FULL: Box = { x: 0, y: 0, w: VW, h: VH };
// five shades from the brand palette (literal classes so Tailwind keeps them)
const SHADE = ["fill-brand-50", "fill-brand-100", "fill-brand-300", "fill-brand-500", "fill-brand-700"] as const;

/** Zoom box around a region, with padding and the same aspect ratio as the whole map. */
function around(iso: string): Box {
  const [x0, y0, x1, y1] = regions[iso].bbox; const pad = 0.35;
  let w = Math.max((x1 - x0) * (1 + pad * 2), 230), h = (VH / VW) * w; if (h < (y1 - y0) * (1 + pad * 2)) { h = (y1 - y0) * (1 + pad * 2); w = (VW / VH) * h; }
  return { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2, w, h };
}

/** Interactive map of Egypt's governorates. Every governorate is a keyboard-focusable button; colours come from the chosen metric. */
export default function EgyptMap({ data, selected, metric, onSelect, t }: { data: GovSummary[]; selected: string | null; metric: "producers" | "price"; onSelect: (id: string | null) => void; t: MapCopy }) {
  const [box, setBox] = useState<Box>(FULL);
  const [tip, setTip] = useState<{ x: number; y: number; g: GovSummary } | null>(null);
  const svg = useRef<SVGSVGElement>(null), wrap = useRef<HTMLDivElement>(null), raf = useRef(0), drag = useRef<{ px: number; py: number; box: Box; moved: boolean } | null>(null);
  const boxRef = useRef(box);
  useEffect(() => { boxRef.current = box; });

  const go = (to: Box) => { // short tween; none when the user prefers reduced motion
    cancelAnimationFrame(raf.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { raf.current = requestAnimationFrame(() => setBox(to)); return; }
    const from = boxRef.current, t0 = performance.now();
    const step = (now: number) => { const k = Math.min(1, (now - t0) / 260), e = 1 - Math.pow(1 - k, 3); setBox({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e, h: from.h + (to.h - from.h) * e }); if (k < 1) raf.current = requestAnimationFrame(step); };
    raf.current = requestAnimationFrame(step);
  };
  const byIso = Object.fromEntries(data.filter((g) => g.iso).map((g) => [g.iso as string, g]));
  const selIso = data.find((g) => g.id === selected)?.iso ?? null;
  useEffect(() => { go(selIso && regions[selIso] ? around(selIso) : FULL); return () => cancelAnimationFrame(raf.current); }, [selIso]);

  const vals = data.map((g) => (metric === "price" ? g.avg : g.producers)).filter((v): v is number => v !== null && v > 0);
  const lo = Math.min(...vals, Infinity), hi = Math.max(...vals, -Infinity);
  const shade = (g?: GovSummary) => { const v = g ? (metric === "price" ? g.avg : g.producers) : null; if (!v || !isFinite(lo)) return "fill-neutral-100"; return SHADE[hi === lo ? 2 : Math.min(4, Math.floor(((v - lo) / (hi - lo)) * 5))]; };

  const zoom = (f: number) => { const b = boxRef.current, w = Math.min(VW, Math.max(80, b.w * f)), h = (VH / VW) * w; go({ x: b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2, w, h }); };
  const onDown = (e: React.PointerEvent) => { drag.current = { px: e.clientX, py: e.clientY, box: boxRef.current, moved: false }; };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (d && e.buttons) {
      const r = svg.current!.getBoundingClientRect(), dx = e.clientX - d.px, dy = e.clientY - d.py;
      if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true;
      if (d.moved && d.box.w < VW - 1) { cancelAnimationFrame(raf.current); setBox({ ...d.box, x: d.box.x - (dx / r.width) * d.box.w, y: d.box.y - (dy / r.height) * d.box.h }); }
    }
  };
  const onUp = () => { setTimeout(() => (drag.current = null), 0); };

  return (
    <div ref={wrap} className="relative rounded-md bg-surface p-2 shadow-card">
      <svg ref={svg} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} role="group" aria-label={t.mapLabel} className="block h-auto w-full touch-none select-none" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={() => setTip(null)}>
        {Object.entries(regions).map(([iso, r]) => {
          const g = byIso[iso]; const on = g && g.id === selected;
          return (
            <path key={iso} d={r.d} fillRule="evenodd" vectorEffect="non-scaling-stroke" strokeLinejoin="round"
              role="button" tabIndex={g ? 0 : -1} aria-pressed={!!on} aria-label={g ? `${g.name} — ${g.producers} ${t.producers}` : iso}
              className={`cursor-pointer stroke-brand-900 outline-none transition-colors [stroke-width:1] hover:fill-brand-900 focus-visible:fill-brand-900 focus-visible:[stroke-width:3] ${on ? "fill-brand-900" : shade(g)}`}
              onClick={() => { if (drag.current?.moved || !g) return; onSelect(on ? null : g.id); }}
              onKeyDown={(e) => { if ((e.key === "Enter" || e.key === " ") && g) { e.preventDefault(); onSelect(on ? null : g.id); } }}
              onPointerMove={(e) => { if (g && !e.buttons) { const rr = wrap.current!.getBoundingClientRect(); setTip({ x: e.clientX - rr.left, y: e.clientY - rr.top, g }); } }} onPointerLeave={() => setTip(null)}
              onFocus={() => g && setTip(null)}>
              <title>{g ? `${g.name} — ${g.producers} ${t.producers}` : iso}</title>
            </path>
          );
        })}
        {selIso && regions[selIso] && <text x={regions[selIso].cx} y={regions[selIso].cy} textAnchor="middle" fontSize={Math.max(6, box.w / 38)} className="pointer-events-none fill-on-dark font-bold" style={{ paintOrder: "stroke", stroke: "var(--color-brand-900)", strokeWidth: box.w / 220 }}>{byIso[selIso]?.name}</text>}
      </svg>

      {tip && <div role="presentation" className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[130%] whitespace-nowrap rounded-sm bg-brand-900 px-3 py-1.5 text-sm text-on-dark shadow-pop" style={{ left: tip.x, top: tip.y }}><b>{tip.g.name}</b> · <span className="num">{tip.g.producers}</span> {t.producers}{tip.g.avg ? <> · <span className="num">{tip.g.avg.toLocaleString("en-US")}</span></> : null}</div>}

      <div className="absolute end-3 top-3 grid gap-1">
        <button type="button" aria-label={t.zoomIn} title={t.zoomIn} onClick={() => zoom(0.6)} className="grid size-9 place-items-center rounded-sm border border-border-strong bg-surface text-lg font-bold hover:bg-brand-100">+</button>
        <button type="button" aria-label={t.zoomOut} title={t.zoomOut} onClick={() => zoom(1 / 0.6)} className="grid size-9 place-items-center rounded-sm border border-border-strong bg-surface text-lg font-bold hover:bg-brand-100">−</button>
        <button type="button" aria-label={t.reset} title={t.reset} onClick={() => { onSelect(null); go(FULL); }} className="grid size-9 place-items-center rounded-sm border border-border-strong bg-surface text-sm hover:bg-brand-100">⟲</button>
      </div>

      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-xs text-ink-muted">
        <span>{t.legendLess}</span>
        <span className="flex overflow-hidden rounded-sm border border-border-strong" aria-hidden>{SHADE.map((c) => <i key={c} className={`block h-3 w-6 bg-current ${c.replace("fill-", "text-")}`} />)}</span>
        <span>{t.legendMore}</span>
        <span className="ms-auto">{t.attribution}</span>
      </div>
    </div>
  );
}
