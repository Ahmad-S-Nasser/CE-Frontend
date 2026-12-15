import type { Metadata } from "next";
import AvailabilityEditor, { type Lookups } from "@/components/admin/AvailabilityEditor";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "أماكن التوفر" };

export default async function AvailabilityAdmin() {
  const [me, lookups] = await Promise.all([adminGet<Me>("/me"), adminGet<Lookups>("/availability/lookups")]);
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-bold">أماكن التوفر</h1>
        <p className="text-sm text-ink-muted">حدّد الأسماء التجارية المتوفرة في كل مدينة أو منطقة إدارية. تظهر هذه الأماكن في خريطة المصنعين حتى قبل إدخال أسعارها.</p>
      </div>
      <AvailabilityEditor lookups={lookups} canManage={can(me, "availability", "manage")} />
    </div>
  );
}
