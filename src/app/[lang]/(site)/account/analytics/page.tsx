import { notFound } from "next/navigation";
import MemberAnalytics from "@/components/member/MemberAnalytics";
import NeedSub from "@/components/member/NeedSub";
import { isLang } from "@/lib/i18n";
import { memberGet, type Lk } from "@/lib/member";

export const instant = false;
export default async function AnalyticsPage({ params }: PageProps<"/[lang]/account/analytics">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const lk = await memberGet<Lk>(lang, "/lookups");
  if (!lk.data) return <NeedSub lang={lang} />;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
  return <MemberAnalytics lang={lang} lookups={lk.data} today={today} />;
}
