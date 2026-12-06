import { isLang } from "@/lib/i18n";
import { notFound } from "next/navigation";
import NavBar from "@/components/NavBar";
import HbHeader from "@/components/homeb/HbHeader";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/Footer";

export default async function SiteLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <>
      <SiteHeader main={<NavBar lang={lang} />} inner={<HbHeader lang={lang} overlay={false} />} />
      <main>{children}</main>
      <Footer lang={lang} />
    </>
  );
}
