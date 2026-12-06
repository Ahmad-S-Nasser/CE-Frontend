import type { Metadata } from "next";
import { Alexandria } from "next/font/google";
import "../globals.css";

const alexandria = Alexandria({ variable: "--font-alexandria", subsets: ["arabic", "latin"], weight: ["400", "600", "700"] });
export const metadata: Metadata = { title: { default: "لوحة التحكم — أسمنت مصر", template: "%s — لوحة التحكم" }, robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={alexandria.variable}>
      <body className="min-h-screen bg-neutral-100 text-ink">{children}</body>
    </html>
  );
}
