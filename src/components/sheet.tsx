"use client";

import { X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  titleId: string;
  children: ReactNode;
};

/**
 * Bottom sheet built on the native <dialog>: focus trap, Escape to close and
 * top-layer stacking come from the browser.
 */
export function Sheet({ open, onClose, title, titleId, children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.dataset.sheet = "open";
    return () => {
      delete root.dataset.sheet;
    };
  }, [open]);

  // Next.js keeps visited pages mounted but hidden; close the dialog when that happens.
  useLayoutEffect(() => {
    const dialog = ref.current;
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="sheet-scroll">
        <div className="mx-auto mt-2.5 mb-1 h-1 w-10 rounded-full bg-velvet-700" aria-hidden />
        <div className="flex items-center justify-between gap-3 pb-3">
          <h2 id={titleId} className="font-display text-xl leading-tight text-cream">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full text-mist transition-colors hover:bg-velvet-800 hover:text-cream"
            aria-label="ปิด"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
