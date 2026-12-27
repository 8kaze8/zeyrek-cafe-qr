import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import clsx from "clsx";
import { X } from "lucide-react";

interface SheetProps {
  label: string;
  closeLabel: string;
  onClose: () => void;
  className?: string;
  children: ReactNode;
}

/** Telefonda alttan açılan, geniş ekranda ortalanan pencere. Odak hapsi, Escape
 *  ve odağın geri dönmesi tarayıcının <dialog> öğesinden gelir. */
export function Sheet({
  label,
  closeLabel,
  onClose,
  className,
  children,
}: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const root = document.documentElement;
    dialog.showModal();
    dialog
      .querySelector<HTMLElement>("[data-kapat]")
      ?.focus({ preventScroll: true });
    dialog.scrollTop = 0;
    root.style.overflow = "hidden";
    return () => {
      dialog.close();
      // Ürün ayrıntısının üstünde açılan pencere kapanınca sayfa kilitli kalır.
      if (!document.querySelector("dialog[open]")) root.style.overflow = "";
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
      // Tarayıcı onCancel'ı atlayıp pencereyi kendi kapatırsa durum geride kalmasın.
      onClose={() => {
        if (ref.current) onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={clsx("sheet", className)}
    >
      <div className="relative">
        {children}
        <button
          type="button"
          onClick={onClose}
          data-kapat
          aria-label={closeLabel}
          className="absolute end-4 top-4 flex h-11 w-11 items-center justify-center rounded-md border border-reed bg-surface text-ink"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </dialog>
  );
}
