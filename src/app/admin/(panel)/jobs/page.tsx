import type { Metadata } from "next";
import ResourceManager from "@/components/admin/ResourceManager";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "الوظائف" };
type App = { id: string; jobId: string; name: string; email: string; phone: string; message: string; createdAt: string };

export default async function JobsAdmin() {
  const [me, items] = await Promise.all([adminGet<Me>("/me"), adminGet<Record<string, unknown>[]>("/jobs")]);
  const apps = can(me, "jobApplications") ? await adminGet<App[]>("/job-applications") : null;
  const titles = Object.fromEntries(items.map((j) => [String(j.id), (j.title as { ar: string }).ar]));
  return (
    <div className="grid gap-8"><div className="grid gap-4"><h1 className="text-2xl font-bold">الوظائف</h1>
      <ResourceManager route="jobs" noun="وظيفة" items={items} canCreate={can(me, "jobs", "manage")} canEdit={can(me, "jobs", "manage")} canDelete={can(me, "jobs", "delete")}
        columns={[{ label: "المسمى", path: "title.ar", strong: true }, { label: "الموقع", path: "location" }, { label: "تاريخ النشر", path: "postedAt", type: "date" }, { label: "مفتوحة", path: "active", type: "bool" }]}
        fields={[{ name: "title", label: "المسمى الوظيفي", type: "pair", required: true }, { name: "description", label: "الوصف", type: "pairArea" }, { name: "location", label: "الموقع", type: "text" }, { name: "active", label: "مفتوحة للتقديم", type: "bool" }]}
        blank={{ title: { ar: "", en: "" }, description: { ar: "", en: "" }, location: "", active: true }} /></div>
      {apps && <section className="grid gap-3"><h2 className="text-xl font-bold">طلبات التوظيف</h2>
        <div className="overflow-x-auto rounded-md bg-surface shadow-card"><table className="w-full text-sm">
          <thead><tr className="bg-neutral-100 text-ink-muted">{["التاريخ", "الوظيفة", "الاسم", "البريد", "الهاتف", "الرسالة"].map((h) => <th key={h} className="p-3 text-start">{h}</th>)}</tr></thead>
          <tbody>{apps.map((a) => <tr key={a.id} className="border-t border-border"><td className="num whitespace-nowrap p-3">{a.createdAt.slice(0, 10)}</td><td className="p-3">{titles[a.jobId] ?? "—"}</td><td className="p-3">{a.name}</td><td className="num p-3">{a.email}</td><td className="num p-3">{a.phone}</td><td className="p-3">{a.message}</td></tr>)}
            {apps.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-ink-muted">لا توجد طلبات</td></tr>}</tbody></table></div></section>}
    </div>
  );
}
