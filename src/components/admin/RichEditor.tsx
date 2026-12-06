"use client";
import Image from "@tiptap/extension-image";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useState } from "react";
import { msg } from "./api";

function B({ on, active, title, children }: { on: () => void; active?: boolean; title: string; children: React.ReactNode }) {
  return (
    <button type="button" title={title} aria-label={title} aria-pressed={!!active} onClick={on}
      className={`grid size-9 place-items-center rounded-sm text-sm font-semibold hover:bg-brand-100 ${active ? "bg-brand-100 text-brand-900" : ""}`}>{children}</button>
  );
}

type Props = { value: string; onChange: (html: string) => void; dir: "rtl" | "ltr"; label: string };

/** Rich-text (HTML) editor for long texts. The server cleans the HTML again on save, so this is a convenience, not the security boundary. */
export default function RichEditor({ value, onChange, dir, label }: Props) {
  const [err, setErr] = useState("");
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] }, codeBlock: false, code: false, strike: false, link: { openOnClick: false, autolink: false, protocols: ["https", "mailto", "tel"] } }),
      Image.configure({ HTMLAttributes: { loading: "lazy" } }),
    ],
    content: value,
    editorProps: { attributes: { dir, "aria-label": label, role: "textbox", "aria-multiline": "true", class: "rich min-h-48 max-h-[28rem] overflow-y-auto rounded-b-sm border-2 border-t-0 border-border-strong bg-surface p-3 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500" } },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML()),
  });
  const st = useEditorState({
    editor,
    selector: ({ editor: e }) => e ? ({ b: e.isActive("bold"), i: e.isActive("italic"), u: e.isActive("underline"), h2: e.isActive("heading", { level: 2 }), h3: e.isActive("heading", { level: 3 }), ul: e.isActive("bulletList"), ol: e.isActive("orderedList"), q: e.isActive("blockquote"), a: e.isActive("link") }) : null,
  });
  if (!editor) return <div className="min-h-48 rounded-sm border-2 border-border-strong" />;

  function link() {
    const cur = editor!.getAttributes("link").href as string | undefined;
    const url = window.prompt("الرابط (https://…)", cur ?? "https://");
    if (url === null) return;
    if (url.trim() === "") return void editor!.chain().focus().unsetLink().run();
    if (!/^(https:\/\/|mailto:|tel:)/i.test(url.trim())) return setErr("الرابط يجب أن يبدأ بـ https://");
    setErr(""); editor!.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  }
  async function image(file: File | undefined) {
    if (!file) return;
    setErr("");
    const fd = new FormData(); fd.append("file", file);
    const r = await fetch("/admin/api/upload", { method: "POST", headers: { "x-requested-with": "ce-admin" }, body: fd });
    const j = (await r.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!r.ok || !j.url) return setErr(j.error === "file_type" ? "صيغة غير مدعومة (JPG أو PNG أو WebP)" : j.error === "file_size" ? "الحجم الأقصى 5 ميجابايت" : msg(j.error));
    editor!.chain().focus().setImage({ src: j.url, alt: "" }).run();
  }

  const c = () => editor.chain().focus();
  return (
    <div>
      <div role="toolbar" aria-label={`أدوات تنسيق: ${label}`} className="flex flex-wrap items-center gap-0.5 rounded-t-sm border-2 border-border-strong bg-neutral-100 p-1">
        <B title="عريض" active={st?.b} on={() => c().toggleBold().run()}><b>B</b></B>
        <B title="مائل" active={st?.i} on={() => c().toggleItalic().run()}><i>I</i></B>
        <B title="تسطير" active={st?.u} on={() => c().toggleUnderline().run()}><u>U</u></B>
        <span aria-hidden className="mx-1 h-5 w-px bg-border-strong" />
        <B title="عنوان رئيسي" active={st?.h2} on={() => c().toggleHeading({ level: 2 }).run()}>H2</B>
        <B title="عنوان فرعي" active={st?.h3} on={() => c().toggleHeading({ level: 3 }).run()}>H3</B>
        <span aria-hidden className="mx-1 h-5 w-px bg-border-strong" />
        <B title="قائمة نقطية" active={st?.ul} on={() => c().toggleBulletList().run()}>•≡</B>
        <B title="قائمة مرقمة" active={st?.ol} on={() => c().toggleOrderedList().run()}>1.</B>
        <B title="اقتباس" active={st?.q} on={() => c().toggleBlockquote().run()}>❝</B>
        <span aria-hidden className="mx-1 h-5 w-px bg-border-strong" />
        <B title="رابط" active={st?.a} on={link}>🔗</B>
        <label title="إدراج صورة" className="grid size-9 cursor-pointer place-items-center rounded-sm text-sm hover:bg-brand-100">🖼<span className="sr-only">إدراج صورة</span><input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { void image(e.target.files?.[0]); e.target.value = ""; }} /></label>
        <span aria-hidden className="mx-1 h-5 w-px bg-border-strong" />
        <B title="تراجع" on={() => c().undo().run()}>↶</B>
        <B title="إعادة" on={() => c().redo().run()}>↷</B>
      </div>
      <EditorContent editor={editor} />
      {err && <p role="alert" className="mt-1 text-sm text-danger">{err}</p>}
    </div>
  );
}
