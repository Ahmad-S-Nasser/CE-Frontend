import type { Lang } from "./i18n";

// Server-side base (SSR); falls back to local dev API.
const API = process.env.CE_API_URL ?? "http://localhost:6016";

export type PriceRow = {
  tradeNameId: string; company: string; companySlug: string; product: string; productSlug: string;
  tradeName: string; governorate: string; governorateSlug: string;
  min: number | null; max: number | null; avg: number | null; prev: number | null;
  updatedAt: string | null; stale: boolean;
};
export type Board = { updated: string | null; items: { name: string; slug: string; avg: number; change: number | null }[] };
export type Named = { slug: string; name: string; logoUrl?: string | null };

async function get<T>(path: string, fallback: T): Promise<T> {
  try {
    const r = await fetch(`${API}/api/public${path}`, { next: { revalidate: 60 } });
    return r.ok ? ((await r.json()) as T) : fallback;
  } catch {
    return fallback; // API down: render the page shell, never crash the public site
  }
}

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

