import type { Metadata } from "next";
import { adminGet, type Lookups } from "@/lib/admin";

export const metadata: Metadata = { title: "التقارير" };
const sel = "box-border min-h-11 w-full rounded-sm border-2 border-border-strong bg-surface px-3 text-sm";
const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

function Card({ title, action, children, button }: { title: string; action: string; button: string; children: React.ReactNode }) {
  // plain GET form: the browser downloads the file through the authenticated admin proxy
  return (
    <form method="get" action={action} className="grid content-start gap-3 rounded-md bg-surface p-5 shadow-card">
      <h2 className="text-lg font-bold">{title}</h2>{children}
      <button className="mt-1 min-h-11 rounded-md bg-cta px-5 font-semibold text-ink hover:bg-cta-hover">{button}</button>
    </form>
  );
}
const F = ({ label, children }: { label: string; children: React.ReactNode }) => <label className="grid gap-1 text-sm font-semibold">{label}{children}</label>;

export default async function ReportsPage() {
  const l = await adminGet<Lookups>("/lookups");
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
  const year = Number(today.slice(0, 4));
  const tag = (active: boolean) => (active ? "" : " (متوقف)"); // stopped items stay selectable in reports
  const products = <>{<option value="">كل المنتجات</option>}{l.products.map((p) => <option key={p.id} value={p.id}>{p.name.ar}{tag(p.active)}</option>)}</>;
  const govs = <><option value="">كل المحافظات</option>{l.governorates.map((g) => <option key={g.id} value={g.id}>{g.name.ar}{tag(g.active)}</option>)}</>;
  return (
    <div className="grid gap-4">
      <div><h1 className="text-2xl font-bold">التقارير</h1><p className="text-sm text-ink-muted">المنتجات المتوقفة تظهر بوسم «متوقف» وتُحسب أيامها السابقة كما هي.</p></div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="تقرير الأسعار اليومية — PDF" action="/admin/api/reports/daily.pdf" button="توليد التقرير">
          <F label="التاريخ"><input type="date" name="date" max={today} defaultValue={today} required className={sel} /></F>
          <F label="المحافظة"><select name="governorate" className={sel}>{govs}</select></F>
          <F label="الشركة"><select name="producer" className={sel}><option value="">كل الشركات</option>{l.producers.map((p) => <option key={p.id} value={p.id}>{p.name.ar}{tag(p.active)}</option>)}</select></F>
          <F label="المنتج"><select name="product" className={sel}>{products}</select></F>
        </Card>
        <Card title="تقرير الأسعار اليومية — Excel" action="/admin/api/reports/daily.xlsx" button="توليد وتحميل ملف Excel">
          <F label="التاريخ"><input type="date" name="date" max={today} defaultValue={today} required className={sel} /></F>
          <F label="المنتج"><select name="product" className={sel}>{products}</select></F>
          <F label="المحافظة"><select name="governorate" className={sel}>{govs}</select></F>
        </Card>
        <Card title="تقرير الأسعار الزمني (نطاق) — Excel" action="/admin/api/reports/range.xlsx" button="توليد وتحميل ملف Excel">
          <div className="grid grid-cols-2 gap-3"><F label="من"><input type="date" name="from" max={today} required className={sel} /></F><F label="إلى"><input type="date" name="to" max={today} defaultValue={today} required className={sel} /></F></div>
          <F label="المنتج"><select name="product" className={sel}>{products}</select></F>
          <F label="المحافظة"><select name="governorate" className={sel}>{govs}</select></F>
        </Card>
        <Card title="تقرير متوسط الأسعار — Excel" action="/admin/api/reports/average.xlsx" button="توليد وتحميل ملف Excel">
          <F label="السنة"><select name="year" defaultValue={year} className={sel}>{[year, year - 1, year - 2, year - 3].map((y) => <option key={y}>{y}</option>)}</select></F>
          <F label="المنتج"><select name="product" className={sel}>{products}</select></F>
          <F label="الشهر"><select name="month" className={sel}><option value="">كل الأشهر</option>{MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select></F>
        </Card>
        <Card title="أكبر التغيرات السعرية — Excel" action="/admin/api/reports/movers.xlsx" button="توليد وتحميل ملف Excel">
          <div className="grid grid-cols-2 gap-3"><F label="من"><input type="date" name="from" max={today} required className={sel} /></F><F label="إلى"><input type="date" name="to" max={today} defaultValue={today} required className={sel} /></F></div>
          <F label="المنتج"><select name="product" className={sel}>{products}</select></F>
          <F label="المحافظة"><select name="governorate" className={sel}>{govs}</select></F>
        </Card>
        <Card title="مقارنة الشركات والمحافظات — Excel" action="/admin/api/reports/comparison.xlsx" button="توليد وتحميل ملف Excel">
          <div className="grid grid-cols-2 gap-3"><F label="من"><input type="date" name="from" max={today} required className={sel} /></F><F label="إلى"><input type="date" name="to" max={today} defaultValue={today} required className={sel} /></F></div>
          <F label="المنتج"><select name="product" className={sel}>{products}</select></F>
        </Card>
        <Card title="تغطية البيانات والأسماء بلا تحديث — Excel" action="/admin/api/reports/coverage.xlsx" button="توليد وتحميل ملف Excel">
          <div className="grid grid-cols-2 gap-3"><F label="من"><input type="date" name="from" max={today} required className={sel} /></F><F label="إلى"><input type="date" name="to" max={today} defaultValue={today} required className={sel} /></F></div>
          <p className="text-xs text-ink-muted">ورقة بعدد الأسعار في كل يوم (الأيام الفارغة بلون أحمر) وورقة بالأسماء التجارية الفعّالة مرتبة حسب أقدم آخر سعر.</p>
        </Card>
      </div>
    </div>
  );
}
