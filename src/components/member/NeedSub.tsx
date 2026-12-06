import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { cm } from "@/lib/copyMember";

export default function NeedSub({ lang }: { lang: Lang }) {
  const x = cm[lang];
  return (
    <section className="rounded-md bg-brand-50 p-6">
      <h2 className="text-2xl font-bold">{x.needSubTitle}</h2><p className="mt-2 max-w-2xl">{x.needSubText}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link href={`/${lang}/account/subscription`} className="inline-flex min-h-11 items-center rounded-md bg-cta px-5 font-semibold text-ink hover:bg-cta-hover">{x.requestSub}</Link>
        <Link href={`/${lang}/plans`} className="inline-flex min-h-11 items-center rounded-md bg-brand-100 px-5 font-semibold hover:bg-brand-300">{lang === "ar" ? "الاشتراكات" : "Plans"}</Link>
      </div>
    </section>
  );
}
