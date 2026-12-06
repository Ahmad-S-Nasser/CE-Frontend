import { isLang } from "@/lib/i18n";
import { notFound } from "next/navigation";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";

export default async function SiteLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <>
      <NavBar lang={lang} />
      <main>{children}</main>
      <Footer lang={lang} />
    </>
  );
}
