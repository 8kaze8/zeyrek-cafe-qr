import React from "react";

export interface PromoItem {
  name: string;
  description?: string;
  price?: string;
  imageUrl?: string;
}

interface PromoModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  badge?: string;
  items: PromoItem[];
  actionLabel?: string;
  onAction?: () => void;
  isRTL?: boolean;
  closeLabel?: string;
}

export const PromoModal: React.FC<PromoModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  badge,
  items,
  actionLabel,
  onAction,
  isRTL = false,
  closeLabel = "Kapat",
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn"
      onClick={onClose}
      dir={isRTL ? "rtl" : "ltr"}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Modal Container */}
      <div
        className="relative w-full max-w-lg max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className={`absolute -top-2 z-50 w-8 h-8 bg-gray-900/90 hover:bg-gray-800 text-white/80 hover:text-white rounded-full flex items-center justify-center transition-all duration-200 shadow-lg backdrop-blur-sm border border-white/10 ${
            isRTL ? "-left-2" : "-right-2"
          }`}
          aria-label={closeLabel}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M4 4L12 12M12 4L4 12"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {/* Content */}
        <div className="relative bg-surface/95 rounded-2xl overflow-hidden shadow-2xl border border-white/10 backdrop-blur-sm flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="px-5 pt-7 pb-3 text-center shrink-0">
            {badge && (
              <span className="inline-block mb-3 rounded-full bg-accent/20 text-accent text-xs font-semibold px-3 py-1 tracking-wide">
                {badge}
              </span>
            )}
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-2 text-gray-300 text-sm sm:text-base max-w-md mx-auto">
                {subtitle}
              </p>
            )}
          </div>

          {/* Ürün kartları — mobilde yatay kaydırmalı (swipe) galeri, sm+ 2'li grid.
              Mobilde sonraki kartın ucu görünür; böylece kaydırılabilir olduğu belli olur. */}
          <div className="px-4 sm:px-5 pb-4 flex sm:grid sm:grid-cols-2 gap-3 sm:gap-4 overflow-x-auto sm:overflow-x-visible snap-x snap-mandatory scrollbar-hide">
            {items.map((item, idx) => (
              <div
                key={idx}
                className="w-[80%] shrink-0 snap-center sm:w-auto sm:shrink-0 bg-white/5 rounded-xl border border-white/10 overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/5] bg-surface-dark overflow-hidden">
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      loading="eager"
                      decoding="async"
                      draggable={false}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div
                  className={`p-3 flex flex-col gap-1.5 flex-1 ${
                    isRTL ? "text-right" : "text-left"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold text-white text-base leading-tight">
                      {item.name}
                    </h4>
                    {item.price && (
                      <span className="shrink-0 rounded-full bg-accent/15 text-accent text-sm font-bold px-2.5 py-0.5 ring-1 ring-accent/25">
                        {item.price}
                      </span>
                    )}
                  </div>
                  {item.description && (
                    <p className="text-xs sm:text-sm text-gray-300/80 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Action */}
          {actionLabel && onAction && (
            <div className="px-5 pb-6 pt-1 shrink-0">
              <button
                onClick={onAction}
                className="w-full px-6 py-3 rounded-xl bg-accent hover:bg-accent-dark text-white font-semibold text-base shadow-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface focus:ring-accent/40"
              >
                {actionLabel}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
