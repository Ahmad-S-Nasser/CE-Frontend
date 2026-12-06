"use client";
import { useEffect, useRef } from "react";

// Native <dialog>: focus trap, Esc to close and inert background come for free.
export default function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} onCancel={onClose} className={`m-auto max-h-[90vh] w-full ${wide ? "max-w-4xl" : "max-w-xl"} overflow-auto rounded-md p-0 shadow-pop backdrop:bg-ink/40`}>
      {open && (
        <div className="p-6">
          <div className="mb-4 flex items-start justify-between gap-4"><h2 className="text-xl font-bold">{title}</h2><button type="button" onClick={onClose} aria-label="إغلاق" className="size-8 rounded-sm hover:bg-neutral-100">✕</button></div>
          {children}
        </div>
      )}
    </dialog>
  );
}
