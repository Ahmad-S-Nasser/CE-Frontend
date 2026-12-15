/** Texts of the manufacturers map (paid members' tab and the admin dashboard use the same component). */
export const cmap = {
  ar: {
    title: "خريطة المصنعين", intro: "اختر محافظة أو منطقة إدارية على الخريطة لترى كل المصنعين المتواجدين فيها، ثم اختر مصنعًا لعرض منتجاته وأسعاره بالتفصيل.",
    all: "كل مصر", pickGov: "اختر المحافظة", metric: "تلوين الخريطة حسب", byProducers: "عدد المصنعين", byPrice: "متوسط السعر", legendLess: "أقل", legendMore: "أكثر", noData: "لا بيانات",
    zoomIn: "تكبير", zoomOut: "تصغير", reset: "إعادة الضبط", mapLabel: "خريطة مصر: المحافظات", attribution: "حدود المحافظات: geoBoundaries (CC BY 4.0)",
    producers: "مصنع", brands: "منتج", governorates: "محافظة", areas: "المناطق الإدارية", wholeGov: "كل المحافظة", filter: "ابحث باسم المصنع", none: "لا يوجد مصنعون مسجلون هنا بعد.",
    avg: "متوسط", priced: "بسعر", back: "رجوع", backToList: "كل المصنعين", scope: "نطاق الأسعار", inGov: "في", wholeEgypt: "كل مصر (متوسط المحافظات)", availableIn: "متوفر أيضًا في",
    product: "المنتج", brand: "الاسم التجاري", grade: "الدرجة والرتبة", price: "السعر (جنيه / طن)", average: "المتوسط", change: "التغير", updated: "آخر تحديث", trend: "الاتجاه", noPrice: "لا يوجد سعر بعد", stopped: "متوقف",
    loading: "جارٍ التحميل…", error: "تعذّر تحميل البيانات. حاول مرة أخرى.", needSub: "هذه الميزة تحتاج اشتراكًا فعّالًا.", priceNote: "الأسعار بالجنيه المصري للطن. تُحدَّث يوميًا وعند كل تغيير.", lastPrices: "أحدث أسعار بتاريخ",
    selected: "المحدد", unit: "جنيه",
  },
  en: {
    title: "Manufacturers map", intro: "Pick a governorate or administrative area on the map to see every manufacturer present there, then pick one to see its products and prices in detail.",
    all: "All Egypt", pickGov: "Choose a governorate", metric: "Colour the map by", byProducers: "Number of manufacturers", byPrice: "Average price", legendLess: "Fewer", legendMore: "More", noData: "No data",
    zoomIn: "Zoom in", zoomOut: "Zoom out", reset: "Reset", mapLabel: "Map of Egypt: governorates", attribution: "Governorate boundaries: geoBoundaries (CC BY 4.0)",
    producers: "manufacturers", brands: "products", governorates: "governorates", areas: "Administrative areas", wholeGov: "Whole governorate", filter: "Search by manufacturer", none: "No manufacturers registered here yet.",
    avg: "Avg", priced: "priced", back: "Back", backToList: "All manufacturers", scope: "Price scope", inGov: "In", wholeEgypt: "All Egypt (average of governorates)", availableIn: "Also available in",
    product: "Product", brand: "Trade name", grade: "Class & grade", price: "Price (EGP / ton)", average: "Average", change: "Change", updated: "Last updated", trend: "Trend", noPrice: "No price yet", stopped: "Stopped",
    loading: "Loading…", error: "Could not load the data. Try again.", needSub: "This feature needs an active subscription.", priceNote: "Prices in Egyptian pounds per ton. Updated daily and on every change.", lastPrices: "Latest prices as of",
    selected: "Selected", unit: "EGP",
  },
} as const;
export type MapCopy = (typeof cmap)["ar"] | (typeof cmap)["en"];
