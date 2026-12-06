import type { ReactNode } from "react";

/** Headlines may mark emphasised words with *asterisks* (edited in the admin). Home B renders them bold on a light headline. */
export function richTitle(s: string): ReactNode[] {
  return s.split("*").map((part, i) => (i % 2 === 1 ? <b key={i} className="font-bold">{part}</b> : part));
}
/** Same text without the markers, for places that don't style emphasis (the main hero, metadata). */
export const plainTitle = (s: string) => s.replaceAll("*", "");
