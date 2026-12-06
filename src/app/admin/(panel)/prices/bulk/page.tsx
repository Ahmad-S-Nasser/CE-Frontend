import type { Metadata } from "next";
import BulkGrid from "@/components/admin/BulkGrid";
import { adminGet, type Lookups } from "@/lib/admin";

export const metadata: Metadata = { title: "تسعير جماعي" };

export default async function BulkPage() {
  const lookups = await adminGet<Lookups>("/lookups");
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
  return (
    <div className="grid gap-4">
      <div><h1 className="text-2xl font-bold">تسعير جماعي</h1><p className="text-sm text-ink-muted">حدّث أسعار عدة أسماء تجارية في عدة مدن دفعة واحدة، ثم راجع التغييرات قبل الحفظ.</p></div>
      <BulkGrid lookups={lookups} today={today} />
    </div>
  );
}
