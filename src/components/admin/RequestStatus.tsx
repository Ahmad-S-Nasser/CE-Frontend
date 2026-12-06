"use client";
import { useRouter } from "next/navigation";
import { call, msg } from "./api";

export const REQ_STATUS: Record<string, string> = { new: "جديد", handled: "تمت المعالجة", rejected: "مرفوض" };
export default function RequestStatus({ id, status, canEdit }: { id: string; status: string; canEdit: boolean }) {
  const router = useRouter();
  if (!canEdit) return <>{REQ_STATUS[status] ?? status}</>;
  return (
    <select aria-label="حالة الطلب" value={status} className="min-h-9 rounded-sm border border-border-strong bg-surface px-2"
      onChange={async (e) => { const r = await call("PUT", `/subscription-requests/${id}/status`, { status: e.target.value }); if (!r.ok) alert(msg(r.data.error)); router.refresh(); }}>
      {Object.entries(REQ_STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
}
