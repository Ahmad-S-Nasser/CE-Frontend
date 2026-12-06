import type { Metadata } from "next";
import AnalyticsBoard from "@/components/admin/AnalyticsBoard";
import { adminGet, type Lookups } from "@/lib/admin";

export const metadata: Metadata = { title: "التحليلات" };

export default async function AnalyticsPage() {
  const lookups = await adminGet<Lookups>("/lookups");
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
  return (
    <div className="grid gap-4"><div><h1 className="text-2xl font-bold">التحليلات</h1><p className="text-sm text-ink-muted">اتجاه الأسعار والتقلب والتوقع الإحصائي ومقارنة المحافظات والشركات والارتباط وجودة البيانات.</p></div>
      <AnalyticsBoard lookups={lookups} today={today} /></div>
  );
}
