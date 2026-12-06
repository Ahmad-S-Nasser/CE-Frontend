/** Renders admin-written long text. The API stores cleaned HTML only (server-side allow-list sanitizer), so it is safe to inject here.
 *  Old plain-text content (no tags) still renders: blank lines become paragraphs. */
export default function RichText({ html, className = "text-lg leading-8" }: { html: string; className?: string }) {
  const safe = html.includes("<") ? html : html.split(/\n{2,}/).filter(Boolean).map((p) => `<p>${p.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br>")}</p>`).join("");
  return <div className={`rich ${className}`} dangerouslySetInnerHTML={{ __html: safe }} />;
}
