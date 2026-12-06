import type { MetadataRoute } from "next";
import { getGovernorates, getNews, getProducers, getProducts } from "@/lib/api";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://cementegypt.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [govs, products, producers, news] = await Promise.all([getGovernorates("ar"), getProducts("ar"), getProducers("ar"), getNews("ar", undefined, 50)]);
  const paths = [
    "", "/prices", "/news", "/producers", "/partners", "/jobs", "/quote", "/plans", "/about", "/vision", "/disclaimer",
    ...govs.map((g) => `/governorates/${g.slug}`),
    ...products.map((p) => `/products/${p.slug}`),
    ...producers.map((p) => `/producers/${p.slug}`),
    ...news.map((n) => `/news/${n.slug}`),
  ];
  return paths.flatMap((p) =>
    (["ar", "en"] as const).map((l) => ({
      url: `${SITE}/${l}${p}`,
      alternates: { languages: { ar: `${SITE}/ar${p}`, en: `${SITE}/en${p}` } },
    })),
  );
}
