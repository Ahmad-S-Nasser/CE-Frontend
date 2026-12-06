import type { Metadata } from "next";
import { Alexandria } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { dir, isLang, locales, t } from "@/lib/i18n";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";

const alexandria = Alexandria({ variable: "--font-alexandria", subsets: ["arabic", "latin"], weight: ["400", "600", "700"] });
const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://cementegypt.com";

export const generateStaticParams = () => locales.map((lang) => ({ lang }));

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  return {
    metadataBase: new URL(SITE),
    title: { default: "Cement Egypt", template: "%s — Cement Egypt" },
    description: lang === "ar" ? t.ar.footerTag : t.en.footerTag,
    alternates: { canonical: `/${lang}`, languages: { ar: "/ar", en: "/en", "x-default": "/ar" } },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} dir={dir(lang)} className={alexandria.variable}>
      <body className="min-h-screen bg-surface text-ink">
        <NavBar lang={lang} />
        <main>{children}</main>
        <Footer lang={lang} />
      </body>
    </html>
  );
}
