// Every paid placement carries this label. Never render inside price tables or rankings.
export default function Sponsored({ label, className = "" }: { label: string; className?: string }) {
  return <span className={`inline-flex items-center rounded-pill bg-neutral-100 px-3 py-0.5 text-xs font-semibold text-ink-muted ${className}`}>{label}</span>;
}
