import Link from "next/link";
import { t, type Lang } from "@/lib/i18n";

const COLS = {
  ar: {
    site: ["الموقع", [["", "الصفحة الرئيسية"], ["about", "عن أسمنت مصر"], ["vision", "رؤيتنا"], ["disclaimer", "اخلاء المسئولية"]]],
    news: ["الأخبار", [["news?category=cement-news", "أخبار الأسمنت"], ["news?category=general", "أخبار عامة"], ["news?category=world", "أخبار الأسمنت حول العالم"]]],
    prices: ["أسعار المواد", [["prices", "أسمنت"]]],
    contact: "تواصل معنا", number: "رقم التواصل", wa: "تواصل معنا عبر واتساب",
  },
  en: {
    site: ["Site", [["", "Home"], ["about", "About Cement Egypt"], ["vision", "Our vision"], ["disclaimer", "Disclaimer"]]],
    news: ["News", [["news?category=cement-news", "Cement news"], ["news?category=general", "General news"], ["news?category=world", "Cement news worldwide"]]],
    prices: ["Material prices", [["prices", "Cement"]]],
    contact: "Contact", number: "Phone", wa: "Chat on WhatsApp",
  },
} as const;

// Steel and gypsum price pages arrive with later categories, so they are not linked yet.
export default function Footer({ lang }: { lang: Lang }) {
  const d = t[lang], c = COLS[lang];
  const group = (g: readonly [string, readonly (readonly [string, string])[]]) => (
    <div className="grid content-start gap-1 text-sm">
      <div className="font-semibold">{g[0]}</div>
      {g[1].map(([s, l]) => <Link key={s} href={`/${lang}${s ? `/${s}` : ""}`} className="hover:underline">{l}</Link>)}
    </div>
  );
  return (
    <footer className="mt-16 bg-brand-900 py-12 text-on-dark">
      <div className="mx-auto flex max-w-page flex-wrap justify-between gap-8 px-6">
        <div className="max-w-xs"><div className="text-xl font-bold">{d.brand}</div><p className="mt-2 text-sm">{d.footerTag}</p></div>
        {group(c.site)}{group(c.news)}{group(c.prices)}
        <div className="grid content-start gap-1 text-sm">
          <div className="font-semibold">{c.contact}</div>
          <div dir="ltr" className="text-start">Support@cementegypt.com</div>
          <div dir="ltr" className="text-start">Info@cementegypt.com</div>
          <div>{c.number}: <span className="num">01110007733</span></div>
          <a href="https://wa.me/201110007733" rel="noopener noreferrer" target="_blank" className="hover:underline">{c.wa}</a>
        </div>
      </div>
    </footer>
  );
}
