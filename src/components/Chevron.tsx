/** Arrow for carousels. dir="next" points to the end side of the reading direction (right in LTR, left in RTL); "prev" the opposite. */
export default function Chevron({ dir, className = "size-5" }: { dir: "next" | "prev"; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={`${className} ${dir === "prev" ? "rotate-180 rtl:rotate-0" : "rtl:rotate-180"}`}>
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}
