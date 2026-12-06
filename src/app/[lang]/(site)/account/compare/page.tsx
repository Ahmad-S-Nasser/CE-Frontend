import { notFound } from "next/navigation";
import HistoryExplorer from "@/components/member/HistoryExplorer";
import NeedSub from "@/components/member/NeedSub";
import { cm } from "@/lib/copyMember";
import { isLang } from "@/lib/i18n";
import { memberGet, type Lk } from "@/lib/member";

export const instant = false;
export default async function ComparePage({ params }: PageProps<"/[lang]/account/compare">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const lk = await memberGet<Lk>(lang, "/lookups");
  if (!lk.data) return <NeedSub lang={lang} />;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
  return <div className="grid gap-4"><h2 className="text-2xl font-bold">{cm[lang].compare}</h2><HistoryExplorer lang={lang} lookups={lk.data} today={today} multi /></div>;
}
