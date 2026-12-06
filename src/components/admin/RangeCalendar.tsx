"use client";
import { useState } from "react";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const AR_M = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
// week starts on Saturday (Egypt): س ح ن ث ر خ ج
const DOW = ["س", "ح", "ن", "ث", "ر", "خ", "ج"];

export function eachDay(from: string, to: string) {
  const out: string[] = [];
  for (let d = new Date(from + "T00:00:00"); iso(d) <= to; d.setDate(d.getDate() + 1)) out.push(iso(d));
  return out;
}

function Month({ y, m, from, to, dots, today, onPick }: { y: number; m: number; from: string; to: string; dots: Set<string>; today: string; onPick: (d: string) => void }) {
  const first = new Date(y, m, 1);
  const lead = (first.getDay() + 1) % 7; // Saturday = 0
  const n = new Date(y, m + 1, 0).getDate();
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: n }, (_, i) => iso(new Date(y, m, i + 1)))];
  return (
    <div>
      <div className="mb-1 text-center font-semibold">{AR_M[m]} {y}</div>
      <div className="grid grid-cols-7 gap-0.5 text-center text-sm">
        {DOW.map((d) => <div key={d} className="text-xs text-ink-muted">{d}</div>)}
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const future = d > today, inRange = d >= from && d <= (to || from), edge = d === from || d === to;
          return (
            <button key={d} type="button" disabled={future} onClick={() => onPick(d)} aria-pressed={inRange}
              className={`num relative h-9 rounded-sm ${future ? "text-ink-muted/40" : "hover:bg-brand-100"} ${inRange ? "bg-brand-100" : ""} ${edge ? "!bg-brand-700 text-on-dark" : ""}`}>
              {Number(d.slice(8))}
              {dots.has(d) && <span aria-hidden className="absolute bottom-0.5 start-1/2 size-1 -translate-x-1/2 rounded-full bg-accent" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Two-month range calendar. Dots mark days that already have a price. Future days are disabled. */
export default function RangeCalendar({ from, to, onChange, dots, today }: { from: string; to: string; onChange: (from: string, to: string) => void; dots: Set<string>; today: string }) {
  const t = new Date(today + "T00:00:00");
  const [offset, setOffset] = useState(0);
  const base = new Date(t.getFullYear(), t.getMonth() - 1 + offset, 1);
  const next = new Date(base.getFullYear(), base.getMonth() + 1, 1);
  const pick = (d: string) => (!from || (from && to && to !== from) || d < from ? onChange(d, d) : onChange(from, d));
  return (
    <div>
      <div className="mb-2 flex justify-between"><button type="button" onClick={() => setOffset(offset - 1)} className="rounded-sm px-2 hover:bg-neutral-100" aria-label="الشهر السابق">›</button><button type="button" disabled={offset >= 0} onClick={() => setOffset(offset + 1)} className="rounded-sm px-2 hover:bg-neutral-100 disabled:opacity-30" aria-label="الشهر التالي">‹</button></div>
      <div className="grid gap-6 sm:grid-cols-2">
        <Month y={base.getFullYear()} m={base.getMonth()} from={from} to={to} dots={dots} today={today} onPick={pick} />
        <Month y={next.getFullYear()} m={next.getMonth()} from={from} to={to} dots={dots} today={today} onPick={pick} />
      </div>
      <p className="mt-2 text-xs text-ink-muted">● يوم له سعر مسجّل · لا يمكن اختيار أيام قادمة</p>
    </div>
  );
}
