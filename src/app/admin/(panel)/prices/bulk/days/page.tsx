import type { Metadata } from "next";
import Link from "next/link";
import BulkDays from "@/components/admin/BulkDays";
import { adminGet, type Lookups } from "@/lib/admin";

export const metadata: Metadata = { title: "تسعير جماعي — أيام × مدن" };

export default async function BulkDaysPage() {
  const lookups = await adminGet<Lookups>("/lookups");
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
  return (
    <div className="grid gap-4">
      <div><h1 className="text-2xl font-bold">تسعير جماعي — أيام × مدن</h1><p className="text-sm text-ink-muted">اسم تجاري واحد بسعر مختلف لكل يوم ومدينة. الأيام التي لها سعر سيُستبدل سعرها وتبقى القيم القديمة في سجل التعديلات. <Link href="/admin/prices/bulk" className="text-brand-700 underline">العودة للتسعير الجماعي</Link></p></div>
      <BulkDays lookups={lookups} today={today} />
    </div>
  );
}
