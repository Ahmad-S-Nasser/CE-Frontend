import type { Metadata } from "next";
import Link from "next/link";
import AddPrices from "@/components/admin/AddPrices";
import PriceActions, { type Row } from "@/components/admin/PriceActions";
import { adminGet, can, type Lookups, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "الأسعار" };
type Res = { total: number; page: number; pageSize: number; rows: Row[] };
const num = (n: number) => n.toLocaleString("en-US");

export default async function PricesAdmin({ searchParams }: PageProps<"/admin/prices">) {
  const sp = await searchParams;
  const s = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const qs = new URLSearchParams(Object.entries({ product: s("product"), producer: s("producer"), governorate: s("governorate"), area: s("area"), status: s("status"), q: s("q"), page: s("page") || "1" }).filter(([, v]) => v));
  const [me, lookups, data] = await Promise.all([adminGet<Me>("/me"), adminGet<Lookups>("/lookups"), adminGet<Res>(`/prices?${qs}`)]);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  const sel = "box-border min-h-11 w-full min-w-0 truncate rounded-sm border-2 border-border-strong bg-surface px-2 text-sm";
  const link = (p: number) => `/admin/prices?${new URLSearchParams({ ...Object.fromEntries(qs), page: String(p) })}`;

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold">الأسعار</h1><p className="text-sm text-ink-muted">إدارة أسعار الأسماء التجارية حسب المدينة والمنطقة</p></div>
        <div className="flex gap-3">
          {can(me, "bulkPricing") && <Link href="/admin/prices/bulk" className="inline-flex min-h-11 items-center rounded-md border-2 border-brand-700 px-5 font-semibold text-brand-700 hover:bg-brand-100">تسعير جماعي</Link>}
          {can(me, "prices", "manage") && <AddPrices lookups={lookups} />}
        </div>
      </div>

      <form className="grid grid-cols-[repeat(auto-fill,minmax(12.5rem,1fr))] items-end gap-x-4 gap-y-3 rounded-md bg-surface p-4 shadow-card">
        <label className="grid min-w-0 gap-1 text-sm font-semibold">المنتج<select name="product" defaultValue={s("product")} className={sel}><option value="">الكل</option>{lookups.products.map((p) => <option key={p.id} value={p.id}>{p.name.ar}{p.active ? "" : " (متوقف)"}</option>)}</select></label>
        <label className="grid min-w-0 gap-1 text-sm font-semibold">الشركة<select name="producer" defaultValue={s("producer")} className={sel}><option value="">الكل</option>{lookups.producers.map((p) => <option key={p.id} value={p.id}>{p.name.ar}</option>)}</select></label>
        <label className="grid min-w-0 gap-1 text-sm font-semibold">المدينة<select name="governorate" defaultValue={s("governorate")} className={sel}><option value="">الكل</option>{lookups.governorates.map((p) => <option key={p.id} value={p.id}>{p.name.ar}</option>)}</select></label>
        <label className="grid min-w-0 gap-1 text-sm font-semibold">المنطقة الإدارية<select name="area" defaultValue={s("area")} className={sel}><option value="">كل المناطق</option><option value="none">كل المدينة (بدون منطقة)</option>{lookups.areas.map((p) => <option key={p.id} value={p.id}>{p.name.ar}</option>)}</select></label>
        <label className="grid min-w-0 gap-1 text-sm font-semibold">الحالة<select name="status" defaultValue={s("status")} className={sel}><option value="">الكل</option><option value="active">نشط</option><option value="stopped">متوقف</option></select></label>
        <label className="grid min-w-0 gap-1 text-sm font-semibold">بحث<input name="q" defaultValue={s("q")} placeholder="بحث..." className={sel} /></label>
        <button className="box-border min-h-11 w-full rounded-md bg-brand-700 px-4 font-semibold text-on-dark hover:bg-brand-900">تصفية</button>
      </form>

      <div className="overflow-x-auto rounded-md bg-surface shadow-card">
        <table className="w-full text-sm">
          <thead><tr className="bg-neutral-100 text-ink-muted">{["الاسم التجاري", "الشركة", "المدينة / المنطقة", "نوع المنتج", "السعر", "آخر تحديث", "الحالة", "الإجراءات"].map((h) => <th key={h} scope="col" className="whitespace-nowrap p-3 text-start font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {data.rows.map((r) => (
              <tr key={`${r.tradeNameId}-${r.governorateId}-${r.areaId}`} className="border-t border-border">
                <td className="p-3 font-semibold">{r.name.ar}</td><td className="p-3">{r.producer?.ar}</td>
                <td className="p-3">{r.governorate?.ar}<div className="text-xs text-ink-muted">{r.area ? r.area.ar : "كل المدينة"}</div></td>
                <td className="p-3">{r.product?.ar}</td>
                <td className="num p-3 whitespace-nowrap">{num(r.low)} - {num(r.high)} جنيه</td>
                <td className="num p-3 whitespace-nowrap">{r.date}{r.date < today && r.active && <span className="ms-2 rounded-pill bg-warning-tint px-2 text-xs text-warning">لم يُحدَّث اليوم</span>}</td>
                <td className="p-3"><span className={`rounded-pill px-2 py-0.5 text-xs ${r.active ? "bg-success-tint text-success" : "bg-neutral-100 text-ink-muted"}`}>{r.active ? "نشط" : "متوقف"}</span></td>
                <td className="p-3"><PriceActions row={r} lookups={lookups} today={today} canManage={can(me, "prices", "manage")} canStop={can(me, "stopReactivate", "manage")} canEditHistory={can(me, "priceHistory", "manage")} canDeleteHistory={can(me, "priceHistory", "delete")} /></td>
              </tr>))}
            {data.rows.length === 0 && <tr><td colSpan={8} className="p-6 text-center text-ink-muted">لا توجد نتائج</td></tr>}
          </tbody>
        </table>
      </div>
      <nav aria-label="الصفحات" className="flex items-center justify-between text-sm">
        <span className="text-ink-muted">صفحة <span className="num">{data.page}</span> من <span className="num">{pages}</span> · <span className="num">{data.total}</span> سعرًا</span>
        <span className="flex gap-2">{data.page > 1 && <Link className="rounded-sm bg-surface px-3 py-1 shadow-card" href={link(data.page - 1)}>السابق</Link>}{data.page < pages && <Link className="rounded-sm bg-surface px-3 py-1 shadow-card" href={link(data.page + 1)}>التالي</Link>}</span>
      </nav>
    </div>
  );
}
