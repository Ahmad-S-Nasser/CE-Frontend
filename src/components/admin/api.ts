"use client";

// Browser-side call to the admin API through the same-origin proxy (cookie auth, CSRF header).
export async function call<T = unknown>(method: "GET" | "POST" | "PUT" | "DELETE", path: string, body?: unknown): Promise<{ ok: boolean; status: number; data: T & { error?: string } }> {
  const r = await fetch(`/admin/api${path}`, {
    method, cache: "no-store",
    headers: { "x-requested-with": "ce-admin", ...(body !== undefined ? { "content-type": "application/json" } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (r.status === 401) { window.location.href = "/admin/login"; }
  let data: unknown = {};
  try { data = await r.json(); } catch { /* empty body */ }
  return { ok: r.ok, status: r.status, data: data as T & { error?: string } };
}

export const ERR: Record<string, string> = {
  price_positive: "السعر يجب أن يكون أكبر من صفر", low_gt_high: "الحد الأدنى يجب ألا يتجاوز الحد الأعلى", source_required: "اختر مصدرًا واحدًا على الأقل", source_unknown: "مصدر غير معروف",
  future_date: "لا يمكن إدخال أسعار لأيام قادمة", bad_date: "تاريخ غير صالح", range_order: "تاريخ النهاية قبل البداية", range_too_long: "النطاق أطول من 365 يومًا", on_conflict: "اختر استبدال أو تخطي",
  stopped: "هذا الاسم التجاري متوقف", forbidden: "ليس لديك صلاحية لهذا الإجراء", name_required: "الاسم بالعربية والإنجليزية مطلوب", city_required: "أضف مدينة واحدة على الأقل",
  product_invalid: "منتج غير صالح", producer_invalid: "شركة غير صالحة", empty: "لا توجد صفوف", bad_range: "نطاق غير صالح", role_in_use: "الدور مستخدم", weak_password: "كلمة المرور 12 حرفًا على الأقل ولا تكون سهلة التخمين",
  email_taken: "البريد مستخدم", invalid: "بيانات غير صالحة", title_required: "العنوان مطلوب بالعربية والإنجليزية", href_invalid: "الرابط يجب أن يبدأ بـ /", system_role: "دور نظام لا يمكن تعديله",
  required: "حقل مطلوب غير مكتمل", too_long: "نص أطول من المسموح", bad_url: "رابط غير صالح (يجب أن يبدأ بـ / أو https://)", placement: "موضع غير صالح",
  file_size: "الحجم الأقصى 5 ميجابايت", file_type: "صيغة غير مدعومة (JPG أو PNG أو WebP)",
  cannot_deactivate_self: "لا يمكنك إيقاف حسابك", role_invalid: "دور غير صالح",
};
export const msg = (e?: string) => (e && ERR[e]) || "تعذّر تنفيذ الطلب";
