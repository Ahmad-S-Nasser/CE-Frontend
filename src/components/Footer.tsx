import Link from "next/link";
import { t, type Lang } from "@/lib/i18n";

export default function Footer({ lang }: { lang: Lang }) {
  const d = t[lang];
  return (
    <footer className="mt-16 bg-brand-900 py-12 text-on-dark">
      <div className="mx-auto flex max-w-page flex-wrap justify-between gap-8 px-6 text-sm">
        <div className="max-w-xs">
          <div className="text-xl font-bold">{d.brand}</div>
          <p className="mt-2">{d.footerTag}</p>
        </div>
        <div>
          <div className="font-semibold">{lang === "ar" ? "تواصل معنا" : "Contact"}</div>
          <div>Support@cementegypt.com</div>
          <div>Info@cementegypt.com</div>
          <div><span className="num">01110007733</span></div>
        </div>
        <ul>
          {d.nav.map(([s, l]) => (
            <li key={s}><Link href={`/${lang}${s ? `/${s}` : ""}`} className="hover:underline">{l}</Link></li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
