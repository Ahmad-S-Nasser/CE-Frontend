import type { Metadata } from "next";
import Link from "next/link";
import MapExplorer from "@/components/map/MapExplorer";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "خريطة المصنعين" };

export default async function MapAdmin() {
  const me = await adminGet<Me>("/me");
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">خريطة المصنعين</h1>
        {can(me, "availability") && <Link href="/admin/company-products" className="inline-flex min-h-11 items-center rounded-md border-2 border-brand-700 px-5 font-semibold text-brand-700 hover:bg-brand-100">إدارة محتوى الخريطة</Link>}
      </div>
      <MapExplorer base="/admin/api/map" lang="ar" />
    </div>
  );
}
