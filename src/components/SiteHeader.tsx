"use client";
import { usePathname } from "next/navigation";

/** The main home keeps its own header (it is a candidate design); every other page uses the Home B header so navigation looks the same everywhere. */
export default function SiteHeader({ main, inner }: { main: React.ReactNode; inner: React.ReactNode }) {
  const path = usePathname() ?? "";
  return <>{/^\/(ar|en)\/?$/.test(path) ? main : inner}</>;
}
