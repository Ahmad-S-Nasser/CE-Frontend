"use client";
import Link from "next/link";
import Chevron from "../Chevron";
import { useEffect, useRef, useState } from "react";
import TrendChange from "@/components/TrendChange";
import type { Board } from "@/lib/api";
import { richTitle } from "@/lib/richTitle";

export type SlideB = { eyebrow: string; title: string; text: string; cta: string; href: string; facts: { value: string; label: string }[]; image: string };

// Home B hero: centred copy over a washed-out photo under a navy overlay; 5 slides, one pager.
// Slide 1 = the live price board (white cards); 2-5 = fact cards. Autoplay 7s, paused on hover/touch/hidden tab.
export default function HeroB({ slides, board, lang, labels }: {
  slides: SlideB[]; board: Board; lang: "ar" | "en";
  labels: { prev: string; next: string; plans: string; unit: string; noChange: string };
}) {
  const [i, setI] = useState(0);
  const paused = useRef(false);
  const touchX = useRef<number | null>(null);
  const rtl = lang === "ar", n = slides.length;
  const go = (k: number) => setI((x) => (x + k + n) % n);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => { if (!paused.current && !document.hidden) setI((x) => (x + 1) % n); }, 7000);
    return () => clearInterval(id);
  }, [n]);

  const s = slides[i];
  return (
    <section
      aria-roledescription="carousel" aria-label="hero"
      className="relative min-h-[820px] overflow-hidden bg-brand-900 text-on-dark"
      onMouseEnter={() => { paused.current = true; }} onMouseLeave={() => { paused.current = false; }}
      onTouchStart={(e) => { paused.current = true; touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - (touchX.current ?? 0);
        if (Math.abs(dx) > 40) go((dx > 0) === rtl ? 1 : -1); // swipe follows reading direction
        touchX.current = null; paused.current = false;
      }}
    >
      {slides.map((sl, k) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={k} src={sl.image} alt="" className={`absolute inset-0 size-full object-cover transition-opacity duration-[600ms] ${k === i ? "opacity-100" : "opacity-0"}`} />
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-brand-900/55 to-brand-900/70" />

      <div className="relative z-[2] grid justify-items-center gap-[22px] px-6 pt-[196px] pb-[120px] text-center">
        <span className="inline-block rounded-[3px] bg-accent px-3.5 py-1 text-[13px] leading-5 font-bold text-ink">{s.eyebrow}</span>
        <h1 className="max-w-[1040px] text-4xl leading-[1.4] font-light md:text-[52px] md:leading-[72px]">{richTitle(s.title)}</h1>
        <p className="max-w-[640px] text-[19px] leading-8 text-brand-50">{s.text}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href={s.href} className="inline-flex h-[52px] items-center rounded-(--radius-btn) bg-accent px-7 font-semibold text-ink hover:bg-accent-hover">{s.cta} <span aria-hidden className="ms-2 rtl:-scale-x-100">→</span></Link>
          <Link href={`/${lang}/plans`} className="inline-flex h-[52px] items-center rounded-(--radius-btn) border border-on-dark/75 px-7 font-semibold hover:bg-on-dark/10">{labels.plans}</Link>
        </div>

        {i === 0 && board.items.length > 0 && (
          <div className="mt-3 grid w-full max-w-[1040px] gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {board.items.map((p) => (
              <div key={p.slug} className="grid gap-1 rounded-(--radius-btn) border-t-[3px] border-accent bg-surface p-4 text-start text-ink shadow-pop">
                <div className="text-[13px] leading-5">{p.name}</div>
                <div className="num text-[28px] leading-[38px] font-bold text-brand-900">{p.avg.toLocaleString("en-US")} <small className="text-xs font-normal text-ink-muted">{labels.unit}</small></div>
                {p.change === 0 ? <span className="text-sm text-ink-muted">{labels.noChange}</span> : <span><TrendChange value={p.change} /></span>}
              </div>
            ))}
          </div>
        )}
        {i !== 0 && (
          <div className="mt-3 flex flex-wrap justify-center gap-4">
            {s.facts.map((f) => (
              <div key={f.value} className="min-w-[168px] rounded-(--radius-btn) border border-on-dark/25 bg-(--night)/85 px-6 py-3 backdrop-blur-sm">
                <b className="block text-xl leading-[30px]">{f.value}</b><span className="text-[13px] leading-5 text-brand-300">{f.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <button type="button" aria-label={labels.prev} onClick={() => go(-1)} className="absolute start-6 top-1/2 z-[3] grid size-12 -translate-y-1/2 place-items-center rounded-pill border border-on-dark/60 bg-(--night)/70 hover:bg-(--night)/90"><Chevron dir="prev" className="size-6" /></button>
      <button type="button" aria-label={labels.next} onClick={() => go(1)} className="absolute end-6 top-1/2 z-[3] grid size-12 -translate-y-1/2 place-items-center rounded-pill border border-on-dark/60 bg-(--night)/70 hover:bg-(--night)/90"><Chevron dir="next" className="size-6" /></button>
      <div className="absolute inset-x-0 bottom-7 z-[3] flex justify-center gap-2">
        {slides.map((_, k) => (
          <button key={k} type="button" aria-label={`${k + 1}/${n}`} aria-current={k === i ? "true" : undefined} onClick={() => setI(k)}
            className={`h-2.5 rounded-pill transition-all ${k === i ? "w-7 bg-accent" : "w-2.5 bg-on-dark/55"}`} />
        ))}
      </div>
    </section>
  );
}
