import { notFound } from "next/navigation";
import MapExplorer from "@/components/map/MapExplorer";
import NeedSub from "@/components/member/NeedSub";
import { isLang } from "@/lib/i18n";
import { memberGet, type Lk } from "@/lib/member";

export const instant = false;
export default async function MapPage({ params }: PageProps<"/[lang]/account/map">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const lk = await memberGet<Lk>(lang, "/lookups"); // 403 = no active subscription (the map API checks it again on every call)
  if (!lk.data) return <NeedSub lang={lang} />;
  return <MapExplorer base="/api/member/map" lang={lang} />;
}
