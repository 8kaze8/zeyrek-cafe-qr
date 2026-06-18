import React, { useEffect } from "react";
import type { Product, Language } from "../types/menu";
import translations from "../../translations.json";
import { formatPrice } from "../lib/format";
import {
  optimizedImage,
  imageSrcSet,
  onImageError,
  PLACEHOLDER_IMAGE,
} from "../lib/image";
import clsx from "clsx";

interface ProductDetailModalProps {
  product: Product;
  selectedLanguage: Language;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  selectedLanguage,
  onClose,
}) => {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEsc);

    return () => {
      document.body.style.overflow = "auto";
      window.removeEventListener("keydown", handleEsc);
    };
  }, [onClose]);

  const isRTL = selectedLanguage === "ar";
  // Seçili dilde isim yoksa Türkçe isme düş (boş başlık görünmesin).
  const name = product[`name_${selectedLanguage}`] || product.name_tr || "";
  const description = product[`description_${selectedLanguage}`];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn"
      onClick={onClose}
      dir={isRTL ? "rtl" : "ltr"}
      role="dialog"
      aria-modal="true"
      aria-label={name}
    >
      {/* Backdrop with blur */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Modal Container */}
      <div
        className="relative w-full max-w-lg transform transition-all duration-300 ease-out scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className={clsx(
            "absolute -top-2 z-50 w-8 h-8 bg-gray-900/90 hover:bg-gray-800 text-white/80 hover:text-white rounded-full flex items-center justify-center transition-all duration-200 shadow-lg hover:shadow-xl backdrop-blur-sm border border-white/10",
            isRTL ? "-left-2" : "-right-2"
          )}
          aria-label={translations.close_button[selectedLanguage]}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            className="pointer-events-none"
          >
            <path
              d="M4 4L12 12M12 4L4 12"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {/* Modal Content */}
        <div className="relative bg-gray-900/95 rounded-2xl overflow-hidden shadow-2xl border border-white/10 backdrop-blur-sm">
          {/* Image Container */}
          <div className="relative aspect-[4/3] overflow-hidden bg-black/20">
            <div className="absolute inset-0 bg-gradient-to-br from-black/40 via-transparent to-black/40" />
            <img
              src={optimizedImage(product.image_url, { width: 900 })}
              srcSet={imageSrcSet(product.image_url, [500, 900])}
              sizes="(max-width: 640px) 100vw, 512px"
              data-original={product.image_url || PLACEHOLDER_IMAGE}
              onError={onImageError}
              alt={name}
              decoding="async"
              className="w-full h-full object-contain transform transition-transform duration-700 hover:scale-110"
            />
          </div>

          {/* Content */}
          <div className="relative p-6">
            {/* Price Tag */}
            <div
              className={clsx("absolute -top-12", isRTL ? "right-6" : "left-6")}
            >
              <div className="relative">
                <div className="absolute inset-0 bg-accent blur-md opacity-20" />
                <div className="relative bg-gradient-to-br from-accent to-brand px-6 py-2 rounded-xl shadow-lg">
                  <span className="text-white text-xl font-bold tracking-wider block w-full">
                    {formatPrice(product.price, selectedLanguage)}
                  </span>
                </div>
              </div>
            </div>

            {/* Title */}
            <h3
              className={clsx(
                "text-2xl sm:text-3xl font-bold text-white mb-4 mt-2",
                isRTL && "text-right"
              )}
            >
              {name}
            </h3>

            {/* Description */}
            {description && (
              <div className="bg-white/5 rounded-xl p-4 backdrop-blur-sm border border-white/5">
                <p
                  className={clsx(
                    "text-gray-200 text-base sm:text-lg leading-relaxed",
                    isRTL && "text-right"
                  )}
                >
                  {description}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
