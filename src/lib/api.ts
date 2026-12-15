import type { Lang } from "./i18n";

// Server-side base (SSR). The browser never talks to the API directly: forms go through /api/forms/* route handlers.
export const API = process.env.CE_API_URL ?? "http://localhost:6016";

export type PriceRow = {
  tradeNameId: string; company: string; companySlug: string; product: string; productSlug: string;
  tradeName: string; governorate: string; governorateSlug: string;
  min: number | null; max: number | null; avg: number | null; prev: number | null;
  updatedAt: string | null; stale: boolean;
};
export type Board = { updated: string | null; items: { name: string; slug: string; avg: number; change: number | null }[] };
export type Named = { slug: string; name: string; logoUrl?: string | null };
export type ApiSlide = { id: string; kind: string; image: string; href: string; eyebrow: string; title: string; text: string; cta: string; facts: { value: string; label: string }[] };
export type Ad = { id: string; image: string; url?: string | null; alt: string };
export type NewsItem = { slug: string; image?: string | null; publishedAt: string; title: string; category: string; categorySlug: string };
export type Article = { slug: string; image?: string | null; publishedAt: string; title: string; body: string; category: string };
export type Partner = { slug: string; logo?: string | null; url?: string | null; name: string };
export type Job = { slug: string; location: string; postedAt: string; title: string; description: string };
export type Plan = { id: string; days: number; price: number | null; name: string };
export type SitePage = { slug: string; title: string; body: string };

async function get<T>(path: string, fallback: T): Promise<T> {
  try {
    const r = await fetch(`${API}/api/public${path}`, { next: { revalidate: 60 } });
    return r.ok ? ((await r.json()) as T) : fallback;
  } catch {
    return fallback; // API down: render the page shell, never crash the public site
  }
}
async function getOrNull<T>(path: string): Promise<T | null> { return get<T | null>(path, null); }

const q = (o: Record<string, string | undefined>) => {
  const s = new URLSearchParams(Object.entries(o).filter(([, v]) => v) as [string, string][]).toString();
  return s ? `?${s}` : "";
};

export const getPrices = (lang: Lang, f: { product?: string; governorate?: string; producer?: string } = {}) =>
  get<PriceRow[]>(`/prices${q({ lang, ...f })}`, []);
export const getBoard = (lang: Lang) => get<Board>(`/board?lang=${lang}`, { updated: null, items: [] });
export const getGovernorates = (lang: Lang) => get<Named[]>(`/governorates?lang=${lang}`, []);
export const getProducts = (lang: Lang) => get<Named[]>(`/products?lang=${lang}`, []);
export const getProducers = (lang: Lang) => get<Named[]>(`/producers?lang=${lang}`, []);
export type ProducerProfile = Named & { about: string; products: { id: string; name: string; product: string; grade?: string | null; strength?: number | null }[]; governorates: { slug: string; name: string }[] };
export const getProducer = (lang: Lang, slug: string) => getOrNull<ProducerProfile>(`/producers/${slug}?lang=${lang}`);
export const getProduct = (lang: Lang, slug: string) => getOrNull<Named>(`/products/${slug}?lang=${lang}`);
export const getSlides = (lang: Lang) => get<ApiSlide[]>(`/slides?lang=${lang}`, []);
export const getAds = (placement = "home") => get<Ad[]>(`/ads?placement=${placement}`, []);
export const getNews = (lang: Lang, category?: string, take = 20) => get<NewsItem[]>(`/news${q({ lang, category, take: String(take) })}`, []);
export const getNewsCategories = (lang: Lang) => get<{ slug: string; name: string }[]>(`/news/categories?lang=${lang}`, []);
export const getArticle = (lang: Lang, slug: string) => getOrNull<Article>(`/news/${slug}?lang=${lang}`);
export const getPartners = (lang: Lang) => get<Partner[]>(`/partners?lang=${lang}`, []);
export const getJobs = (lang: Lang) => get<Job[]>(`/jobs?lang=${lang}`, []);
export const getPlans = (lang: Lang) => get<Plan[]>(`/plans?lang=${lang}`, []);
export const getPage = (lang: Lang, slug: string) => getOrNull<SitePage>(`/pages/${slug}?lang=${lang}`);
