import Link from "next/link";

// Bilingual (the segment's lang isn't available here), Arabic first.
export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-6 py-24 text-center">
      <p className="num text-6xl font-bold text-brand-500">404</p>
      <h1 className="mt-4 text-3xl font-bold">الصفحة غير موجودة · Page not found</h1>
      <p className="mt-2 text-ink-muted">الرابط الذي طلبته غير موجود أو تم نقله. · The link you followed does not exist or has moved.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/ar" className="inline-flex min-h-11 items-center rounded-md bg-cta px-5 font-semibold text-ink hover:bg-cta-hover">العودة للرئيسية</Link>
        <Link href="/en" className="inline-flex min-h-11 items-center rounded-md bg-brand-100 px-5 font-semibold">Back to home</Link>
      </div>
    </div>
  );
}
