import type { Lang } from "./i18n";

// Copy for the pages beyond the home/prices slice. Arabic wording is from design/screens; English mirrors it.
export const c = {
  ar: {
    news: "أهم الأخبار", allNews: "كل الأخبار", allCategories: "كل الأخبار", published: "تاريخ النشر", back: "رجوع",
    viewProfile: "عرض ملف الشركة", aboutCompany: "نبذة عن الشركة", companyProducts: "منتجات الشركة", availableIn: "تتوفر منتجاتها في", viewPrices: "عرض أسعار الشركة", noAbout: "لم تُضف نبذة عن الشركة بعد.", producers: "المنتجين", producersSub: "شركات الأسمنت على المنصة", producerPrices: "أسعار الشركة اليوم", noPrices: "لا توجد أسعار منشورة لهذه الشركة اليوم.",
    partners: "شركاء الصناعة", partnersSub: "وكلاء وموزعون شركاء الصناعة من وكلاء وموزعين.",
    jobs: "وظائف أسمنت مصر", noJobs: "لا توجد وظائف متاحة حاليًا.", apply: "التقديم", send: "إرسال",
    name: "الاسم", phone: "رقم الهاتف", email: "البريد الإلكتروني", company: "الشركة", message: "رسالة", notes: "ملاحظات",
    product: "المنتج", governorate: "المحافظة", quantity: "الكمية (طن)",
    quote: "طلب عرض سعر", quoteSub: "المتجر قادم قريبًا. أرسل طلبك الآن وسيتواصل معك فريقنا.", sendQuote: "إرسال الطلب",
    orDirect: "أو تواصل مباشرة", whatsapp: "تواصل عبر واتساب", sent: "تم الإرسال. سنتواصل معك قريبًا.", failed: "تعذّر الإرسال. حاول مرة أخرى.", required: "هذا الحقل مطلوب",
    plans: "الاشتراكات", plansSub: "التاريخ والمقارنات والتصدير والتنبيهات والتقارير الشهرية.", priceTbd: "السعر يُحدَّد عند الطلب", days: "يوم",
    features: ["تاريخ الأسعار", "المقارنة والرسوم البيانية", "تصدير Excel وPDF", "تنبيهات الأسعار", "التقارير الشهرية"], requestPlan: "اطلب الاشتراك",
    howPay: "كيف يتم الدفع؟", howPayText: "اطلب الاشتراك من هنا أو تواصل معنا عبر واتساب. يرسل لك فريقنا طريقة الدفع. الدفع كله خارج الموقع. بعد تأكيد الاستلام يفعّل المسؤول اشتراكك لمدة الخطة.",
    login: "تسجيل الدخول", password: "كلمة المرور", signIn: "دخول", forgot: "نسيت كلمة المرور؟", newAccount: "حساب جديد", newAccountText: "أنشئ حسابًا مجانيًا. تفعيل الاشتراك المدفوع يتم من خلال فريقنا بعد التواصل والدفع.", createAccount: "إنشاء حساب",
    loginSoon: "تسجيل الدخول للأعضاء قيد التجهيز.",
    notFound: "الصفحة غير موجودة", notFoundText: "الرابط الذي طلبته غير موجود أو تم نقله.", goHome: "العودة للرئيسية",
    sponsorsTitle: "شركاؤنا المعلنين", storeBadge: "قريبًا · حاليًا الطلب يصل كطلب عرض سعر", storeSub: "أنواع الأسمنت",
    memberCta: "تاريخ الأسعار والمقارنات والتقارير الشهرية", memberCtaText: "اشترك لتصل إلى الرسوم البيانية وتصدير Excel وتنبيهات الأسعار.", seePlans: "اعرف الاشتراكات",
    pricesOf: "أسعار", todayIn: "أسعار اليوم في", avgToday: "متوسط اليوم",
  },
  en: {
    news: "Top news", allNews: "All news", allCategories: "All news", published: "Published", back: "Back",
    viewProfile: "View company profile", aboutCompany: "About the company", companyProducts: "Company products", availableIn: "Products available in", viewPrices: "View company prices", noAbout: "No company profile has been added yet.", producers: "Producers", producersSub: "Cement companies on the platform", producerPrices: "Company prices today", noPrices: "No published prices for this company today.",
    partners: "Industry partners", partnersSub: "Agents and distributors partnering with the industry.",
    jobs: "Cement Egypt jobs", noJobs: "No open positions right now.", apply: "Apply", send: "Send",
    name: "Name", phone: "Phone", email: "Email", company: "Company", message: "Message", notes: "Notes",
    product: "Product", governorate: "Governorate", quantity: "Quantity (tons)",
    quote: "Request a quote", quoteSub: "The store is coming soon. Send your request now and our team will contact you.", sendQuote: "Send request",
    orDirect: "Or contact us directly", whatsapp: "Chat on WhatsApp", sent: "Sent. We will contact you soon.", failed: "Could not send. Please try again.", required: "This field is required",
    plans: "Plans", plansSub: "History, comparison, export, alerts and monthly reports.", priceTbd: "Price on request", days: "days",
    features: ["Price history", "Comparison and charts", "Excel and PDF export", "Price alerts", "Monthly reports"], requestPlan: "Request this plan",
    howPay: "How do I pay?", howPayText: "Request a plan here or contact us on WhatsApp. Our team sends you the payment method. Payment happens outside the site. After we confirm receipt, an admin activates your subscription for the plan period.",
    login: "Sign in", password: "Password", signIn: "Sign in", forgot: "Forgot your password?", newAccount: "New account", newAccountText: "Create a free account. Paid subscriptions are activated by our team after contact and payment.", createAccount: "Create account",
    loginSoon: "Member sign-in is being prepared.",
    notFound: "Page not found", notFoundText: "The link you followed does not exist or has moved.", goHome: "Back to home",
    sponsorsTitle: "Our advertising partners", storeBadge: "Coming soon · for now orders arrive as quote requests", storeSub: "Cement types",
    memberCta: "Price history, comparisons and monthly reports", memberCtaText: "Subscribe for charts, Excel export and price alerts.", seePlans: "See plans",
    pricesOf: "Prices of", todayIn: "Today's prices in", avgToday: "Average today",
  },
} satisfies Record<Lang, Record<string, unknown>>;
export const WHATSAPP = "201110007733";
