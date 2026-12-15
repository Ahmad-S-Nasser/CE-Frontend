import type { Metadata } from "next";
import MapExplorer from "@/components/map/MapExplorer";

export const metadata: Metadata = { title: "خريطة المصنعين" };

export default function MapAdmin() {
  return <div className="grid gap-4"><h1 className="text-2xl font-bold">خريطة المصنعين</h1><MapExplorer base="/admin/api/map" lang="ar" /></div>;
}
