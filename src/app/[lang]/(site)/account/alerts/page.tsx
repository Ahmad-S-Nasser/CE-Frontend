import { notFound } from "next/navigation";
import AlertsManager, { type AlertRow } from "@/components/member/AlertsManager";
import NeedSub from "@/components/member/NeedSub";
import { isLang } from "@/lib/i18n";
import { memberGet, type Lk } from "@/lib/member";

export const instant = false;
export default async function AlertsPage({ params }: PageProps<"/[lang]/account/alerts">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const [lk, al] = await Promise.all([memberGet<Lk>(lang, "/lookups"), memberGet<AlertRow[]>(lang, "/alerts")]);
  if (!lk.data || !al.data) return <NeedSub lang={lang} />;
  return <AlertsManager lang={lang} lookups={lk.data} alerts={al.data} />;
}
