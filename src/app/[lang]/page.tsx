import Link from "next/link";
import { notFound } from "next/navigation";
import Hero, { type Slide } from "@/components/Hero";
import PriceTable from "@/components/PriceTable";
import { getBoard, getPrices, getProducers } from "@/lib/api";
import { isLang, t } from "@/lib/i18n";

const img = (n: number) => `/assets/hero/hero-${n}.jpg`;

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t[lang];
  const [board, rows, producers] = await Promise.all([getBoard(lang), getPrices(lang), getProducers(lang)]);
  const ar = lang === "ar";

  // Slide 1 is always the live price board. The "لحظة بلحظة" headline is the LIVE site's wording, kept for now.
  // The design system says "أسعار الأسمنت اليوم" — flagged to the owner, not silently changed.
  const slides: Slide[] = ar ? [
    { eyebrow: "الأسعار", title: "أسعار الأسمنت لحظة بلحظة من مصادرها", text: "أسعار كل الشركات والمحافظات في مكان واحد، تُحدَّث يوميًا وعند كل تغيير.", cta: "تصفح الأسعار", href: "/ar/prices", facts: [], image: img(1) },
    { eyebrow: "التاريخ والمقارنة", title: "تابع حركة السعر وقارن بين الشركات", text: "رسوم بيانية لآخر 12 شهرًا، تصدير Excel، وتنبيهات عند تغيّر السعر.", cta: "اعرف الاشتراكات", href: "/ar/plans", facts: [{ value: "12 شهرًا", label: "من تاريخ الأسعار" }, { value: "Excel", label: "تصدير الجداول" }, { value: "تنبيهات", label: "عند تغيّر السعر" }], image: img(2) },
    { eyebrow: "المتجر", title: "اطلب أسمنتك مباشرة", text: "عادي وبوزلاني ومقاوم بعبوات الشركة. أرسل طلبك وسنتواصل معك بالسعر.", cta: "طلب عرض سعر", href: "/ar/quote", facts: [{ value: "عادي", label: "أسمنت بورتلاندي" }, { value: "بوزلاني", label: "أسمنت بورتلاندي" }, { value: "مقاوم", label: "للكبريتات" }], image: img(3) },
    { eyebrow: "المنتجون", title: "تعرّف على شركات الأسمنت في مصر", text: "ملف كل شركة: المصانع والأنواع وأسعار اليوم.", cta: "تصفح المنتجين", href: "/ar/producers", facts: [{ value: "رمادي", label: "ملفات الشركات" }, { value: "أبيض", label: "ملفات الشركات" }, { value: "أسعار اليوم", label: "لكل شركة" }], image: img(4) },
    { eyebrow: "الأخبار", title: "أخبار الصناعة أولًا بأول", text: "أخبار السوق المحلي والعالمي والقرارات التي تؤثر على الأسعار.", cta: "اقرأ الأخبار", href: "/ar/news", facts: [{ value: "أخبار الأسمنت", label: "السوق المحلي" }, { value: "أخبار عامة", label: "الاقتصاد والبناء" }, { value: "حول العالم", label: "أسمنت عالمي" }], image: img(5) },
  ] : [
    { eyebrow: "Prices", title: "Cement prices today", text: "Every company and governorate in one place, updated daily and on every change.", cta: "Browse prices", href: "/en/prices", facts: [], image: img(1) },
    { eyebrow: "History & comparison", title: "Track price moves and compare companies", text: "12-month charts, Excel export and price-change alerts.", cta: "See plans", href: "/en/plans", facts: [{ value: "12 months", label: "of price history" }, { value: "Excel", label: "table export" }, { value: "Alerts", label: "when a price changes" }], image: img(2) },
    { eyebrow: "Store", title: "Order your cement directly", text: "Ordinary, pozzolanic and resistant, in company packaging. Send a request and we reply with a price.", cta: "Request a quote", href: "/en/quote", facts: [{ value: "Ordinary", label: "Portland cement" }, { value: "Pozzolanic", label: "Portland cement" }, { value: "Resistant", label: "sulfate resistance" }], image: img(3) },
    { eyebrow: "Producers", title: "Meet Egypt's cement companies", text: "Each company's plants, types and today's prices.", cta: "Browse producers", href: "/en/producers", facts: [{ value: "Grey", label: "company profiles" }, { value: "White", label: "company profiles" }, { value: "Today's prices", label: "per company" }], image: img(4) },
    { eyebrow: "News", title: "Industry news as it happens", text: "Local and global market news and decisions that move prices.", cta: "Read the news", href: "/en/news", facts: [{ value: "Cement news", label: "local market" }, { value: "General", label: "economy & building" }, { value: "Worldwide", label: "global cement" }], image: img(5) },
  ];

  return (
    <>
      <Hero slides={slides} board={board} lang={lang} updatedLabel={d.updated} prev={d.prev} next={d.next} />
      <section className="bg-surface-tint py-12">
        <div className="mx-auto max-w-page px-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-3xl font-bold">{d.todayByGov}</h2>
            <Link href={`/${lang}/prices`} className="inline-flex min-h-11 items-center rounded-md bg-cta px-5 font-semibold text-ink hover:bg-cta-hover">{d.allPrices}</Link>
          </div>
          <p className="mb-4 text-sm text-ink-muted">{d.pricesSub} · {d.unit}</p>
          <PriceTable rows={rows.slice(0, 8)} lang={lang} />
        </div>
      </section>
      <section className="py-12">
        <div className="mx-auto max-w-page px-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-3xl font-bold">{d.producers}</h2>
            <Link href={`/${lang}/producers`} className="text-brand-700 underline">{d.allProducers}</Link>
          </div>
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-5">
            {producers.slice(0, 5).map((p) => (
              <li key={p.slug} className="rounded-md border border-border p-4 shadow-card">{p.name}</li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
