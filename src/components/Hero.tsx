"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Chevron from "./Chevron";
import TrendChange from "./TrendChange";
import type { Board } from "@/lib/api";

export type Slide = { eyebrow: string; title: string; text: string; cta: string; href: string; facts: { value: string; label: string }[]; image: string };

export default function Hero({ slides, board, lang, updatedLabel, prev, next }: {
  slides: Slide[]; board: Board; lang: "ar" | "en"; updatedLabel: string; prev: string; next: string;
}) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const rtl = lang === "ar";
  const n = slides.length;
  const go = (d: number) => setI((x) => (x + d + n) % n);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((x) => (x + 1) % n), 6000);
    return () => clearInterval(id);
  }, [paused, n]);

  const s = slides[i];
  return (
    <section
      aria-roledescription="carousel"
      className="relative flex min-h-[640px] items-center overflow-hidden bg-brand-900 text-on-dark"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => { setPaused(true); touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - (touchX.current ?? 0);
        // swipe follows reading direction: in RTL, swiping right shows the next slide
        if (Math.abs(dx) > 40) go((dx > 0) === rtl ? 1 : -1);
        touchX.current = null; setPaused(false);
      }}
    >
      {slides.map((sl, k) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={k} src={sl.image} alt="" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${k === i ? "opacity-100" : "opacity-0"}`} />
      ))}
      <div className="absolute inset-0 bg-brand-900/55" />
      <div className="relative mx-auto w-full max-w-page px-6 pb-14 pt-6">
        <span className="rounded-pill bg-accent px-3 py-1 text-sm font-semibold text-ink">{s.eyebrow}</span>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold">{s.title}</h1>
        <p className="mt-3 max-w-2xl">{s.text}</p>
        <Link href={s.href} className="mt-6 inline-flex min-h-11 items-center rounded-md bg-accent px-6 font-semibold text-ink hover:bg-accent-hover">{s.cta}</Link>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {i === 0
            ? board.items.map((p) => (
                <div key={p.slug} className="rounded-md border border-on-dark/20 bg-brand-900/80 p-4 backdrop-blur-sm">
                  <div className="text-sm">{p.name}</div>
                  <div className="num text-3xl font-bold">{p.avg.toLocaleString("en-US")}</div>
                  <TrendChange value={p.change} onDark />
                </div>
              ))
            : s.facts.map((f) => (
                <div key={f.value} className="rounded-md border border-on-dark/20 bg-brand-900/80 p-4 backdrop-blur-sm">
                  <div className="text-xl font-bold">{f.value}</div>
                  <div className="text-sm">{f.label}</div>
                </div>
              ))}
        </div>
        {i === 0 && board.updated && (
          <p className="mt-4 text-sm"><span className="rounded-pill bg-accent-tint px-3 py-1 text-ink">● {updatedLabel} <span className="num">{board.updated}</span></span></p>
        )}
      </div>
      <button type="button" aria-label={prev} onClick={() => go(-1)} className="absolute start-6 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-pill bg-on-dark/90 text-ink hover:bg-on-dark"><Chevron dir="prev" /></button>
      <button type="button" aria-label={next} onClick={() => go(1)} className="absolute end-6 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-pill bg-on-dark/90 text-ink hover:bg-on-dark"><Chevron dir="next" /></button>
      <div className="absolute inset-x-0 bottom-5 flex justify-center gap-2">
        {slides.map((_, k) => (
          <button key={k} type="button" aria-label={`${k + 1}/${n}`} aria-current={k === i} onClick={() => setI(k)}
            className={`h-3 rounded-pill transition-all ${k === i ? "w-7 bg-accent" : "w-3 bg-on-dark/55"}`} />
        ))}
      </div>
    </section>
  );
}
