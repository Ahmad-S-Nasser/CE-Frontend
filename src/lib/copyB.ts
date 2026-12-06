import type { Lang } from "./i18n";

// Strings for Home B. Arabic is from export/homeb/index.html; English mirrors it.
export const b = {
  ar: {
    live: "محدّث", whatsapp: "واتساب", login: "دخول", plansCta: "اعرف الاشتراكات",
    advertisers: ["شركاؤنا", "المعلنون"], sponsoredSection: "إعلانات ممولة", sponsored: "إعلان",
    pricesTitle: ["أسعار اليوم", "حسب المحافظة"], allPrices: "كل الأسعار ←", lastUpdated: "آخر تحديث",
    allProducts: "كل المنتجات", noRows: "لا توجد أسعار لهذا المنتج اليوم.",
    sponsors: "الرعاة", numbers: ["أسمنت مصر", "بالأرقام"],
    nums: [["12", "شركة أسمنت على المنصة"], ["27", "محافظة تغطيها الأسعار"], ["10+", "سنوات من بيانات الأسعار"], ["365", "تحديث في السنة"]],
    numsNote: "أرقام توضيحية — تُستبدل بأرقام العميل الفعلية.",
    newsTitle: ["أهم", "الأخبار"], allNews: "كل الأخبار ←", readMore: "اقرأ المزيد ←",
    companies: "الشركات", allProducers: "كل المنتجين ←",
    store: "المتجر", storeSub: "أنواع الأسمنت", soon: "قريبًا · حاليًا الطلب يصل كطلب عرض سعر", product: "المنتج", requestDeal: "طلب صفقة",
    quote: "[اقتباس من عميل أو منتج عن قيمة الأسعار اليومية — يُستبدل باقتباس حقيقي بموافقة صاحبه.]", quoteWho: ["[الاسم]", "[المنصب — الشركة]"],
    nlTitle: ["ابقَ على اطلاع", "بسوق الأسمنت"], nlText: "نشرة أسبوعية بتغيّرات الأسعار وأهم الأخبار. وللرسوم البيانية وتصدير Excel والتنبيهات، اطّلع على الاشتراكات.",
    requestQuote: "طلب عرض سعر", name: "الاسم", email: "البريد الإلكتروني", subscribe: "اشترك في النشرة",
    topics: [["prices", "أسعار الأسمنت"], ["cement-news", "أخبار الأسمنت"], ["general", "أخبار عامة"]], nlOk: "تم الاشتراك. شكرًا لك.", nlFail: "تعذّر الاشتراك. حاول مرة أخرى.", nlRequired: "البريد الإلكتروني مطلوب",
    unit: "ج.م / طن", noChange: "– بدون تغيير",
  },
  en: {
    live: "Updated", whatsapp: "WhatsApp", login: "Sign in", plansCta: "See plans",
    advertisers: ["Our advertising", "partners"], sponsoredSection: "Sponsored", sponsored: "Sponsored",
    pricesTitle: ["Today's prices", "by governorate"], allPrices: "All prices →", lastUpdated: "Last updated",
    allProducts: "All products", noRows: "No prices for this product today.",
    sponsors: "Sponsors", numbers: ["Cement Egypt", "in numbers"],
    nums: [["12", "cement companies on the platform"], ["27", "governorates covered by prices"], ["10+", "years of price data"], ["365", "updates a year"]],
    numsNote: "Illustrative figures — replaced with the client's real numbers.",
    newsTitle: ["Top", "news"], allNews: "All news →", readMore: "Read more →",
    companies: "Companies", allProducers: "All producers →",
    store: "Store", storeSub: "Cement types", soon: "Coming soon · for now orders arrive as quote requests", product: "Product", requestDeal: "Request a deal",
    quote: "[A quote from a customer or producer on the value of daily prices — replaced with a real quote, with the speaker's consent.]", quoteWho: ["[Name]", "[Title — Company]"],
    nlTitle: ["Stay informed on", "the cement market"], nlText: "A weekly bulletin of price changes and top news. For charts, Excel export and alerts, see the plans.",
    requestQuote: "Request a quote", name: "Name", email: "Email", subscribe: "Subscribe to the bulletin",
    topics: [["prices", "Cement prices"], ["cement-news", "Cement news"], ["general", "General news"]], nlOk: "You are subscribed. Thank you.", nlFail: "Could not subscribe. Please try again.", nlRequired: "Email is required",
    unit: "EGP / ton", noChange: "– No change",
  },
} satisfies Record<Lang, Record<string, unknown>>;
