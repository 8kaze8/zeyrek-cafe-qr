import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import { X } from "lucide-react";

interface SheetProps {
  label: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}

/** Telefonda alttan açılan, geniş ekranda ortalanan pencere. Odak hapsi, Escape
 *  ve odağın geri dönmesi tarayıcının <dialog> öğesinden gelir. */
export function Sheet({ label, closeLabel, onClose, children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const root = document.documentElement;
    dialog.showModal();
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = "";
      dialog.close();
    };
  }, []);

  return (
    // Klavyeyle kapatma Escape ile (onCancel) sağlanır; tıklama yalnızca
    // pencerenin dışına dokunanlar içindir.
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="sheet"
    >
      <div className="relative">
        {children}
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="absolute end-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-sm ring-1 ring-line"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </dialog>
  );
}
