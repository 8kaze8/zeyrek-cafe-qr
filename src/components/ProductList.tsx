import React from "react";
import { Product } from "../types/menu";
import type { Language } from "../types/menu";
import { ProductForm } from "./ProductForm";
import { Category } from "../types/menu";
import translations from "../../translations.json";
import { ProductDetailModal } from "./ProductDetailModal";
import { formatPrice } from "../lib/format";
import {
  optimizedImage,
  imageSrcSet,
  onImageError,
  PLACEHOLDER_IMAGE,
} from "../lib/image";
import clsx from "clsx";

interface ProductListProps {
  products: Product[];
  selectedLanguage: Language;
  categories?: Category[];
  onProductEditSuccess?: () => void;
  mode?: "admin" | "user";
}

export const ProductList: React.FC<ProductListProps> = ({
  products,
  selectedLanguage,
  categories = [],
  onProductEditSuccess,
  mode = "user",
}) => {
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(
    null
  );
  const [editModalOpen, setEditModalOpen] = React.useState(false);
  const [detailModalOpen, setDetailModalOpen] = React.useState(false);

  const isRTL = selectedLanguage === "ar";

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    if (mode === "admin") {
      setEditModalOpen(true);
    } else {
      setDetailModalOpen(true);
    }
  };

  const handleEditModalClose = () => {
    setEditModalOpen(false);
    setSelectedProduct(null);
    if (onProductEditSuccess) onProductEditSuccess();
  };

  const handleDetailModalClose = () => {
    setDetailModalOpen(false);
    setSelectedProduct(null);
  };

  if (!products || products.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="bg-brand/15 backdrop-blur-sm rounded-2xl p-8 border border-accent/30">
          <p className="text-lg text-accent">
            {translations.empty_state[selectedLanguage]}
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
        dir={isRTL ? "rtl" : "ltr"}
      >
        {products.map((product, index) => {
          const isInactive = mode === "admin" && !(product.is_active ?? true);
          // Seçili dilde isim yoksa Türkçe isme düş (boş başlık görünmesin).
          const name =
            product[`name_${selectedLanguage}`] || product.name_tr || "";
          const description = product[`description_${selectedLanguage}`];

          return (
            <button
              key={product.id}
              type="button"
              onClick={() => handleProductClick(product)}
              // Sıralı (stagger) giriş; gecikme makul bir üst sınırda tutulur.
              style={{ animationDelay: `${Math.min(index, 10) * 55}ms` }}
              className={clsx(
                "group relative flex flex-col text-left rounded-2xl overflow-hidden",
                "bg-surface-light/90 backdrop-blur-sm border border-white/10",
                "shadow-lg shadow-black/20 cursor-pointer animate-fade-up",
                "transition-all duration-300 ease-out",
                "hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/40 hover:border-accent/40",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-dark",
                isInactive && "opacity-50"
              )}
            >
              {isInactive && (
                <div className="absolute top-2 right-2 z-10 bg-surface-dark/90 text-gray-300 px-2 py-1 rounded-md text-xs">
                  {translations.inactive_label[selectedLanguage]}
                </div>
              )}

              <div className="relative aspect-[4/3] overflow-hidden bg-surface-dark">
                <img
                  src={optimizedImage(product.image_url, { width: 500 })}
                  srcSet={imageSrcSet(product.image_url, [320, 500, 700])}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  data-original={product.image_url || PLACEHOLDER_IMAGE}
                  onError={onImageError}
                  alt={name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>

              <div
                className={clsx(
                  "flex flex-col gap-2 p-4 sm:p-5",
                  isRTL && "text-right"
                )}
              >
                <h3 className="text-lg font-semibold text-white leading-snug">
                  {name}
                </h3>
                {description && (
                  <p className="text-sm text-gray-300/80 line-clamp-2 leading-relaxed">
                    {description}
                  </p>
                )}
                <span className="mt-1 inline-flex items-center self-start rounded-full bg-accent/15 px-3 py-1 text-base font-bold text-accent ring-1 ring-accent/25">
                  {formatPrice(product.price, selectedLanguage)}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Admin Edit Modal */}
      {mode === "admin" && editModalOpen && selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-2"
          onClick={handleEditModalClose}
        >
          <div
            className="relative w-full max-w-md rounded-3xl bg-gray-900 shadow-2xl p-0 overflow-hidden animate-fadeIn"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={handleEditModalClose}
              className="absolute top-3 right-3 text-gray-400 hover:text-white transition-colors rounded-full w-9 h-9 flex items-center justify-center z-10"
              aria-label={translations.close_button[selectedLanguage]}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 22 22"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M6 6L16 16M16 6L6 16"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <ProductForm
              categories={categories}
              onSuccess={handleEditModalClose}
              editMode={true}
              initialData={selectedProduct}
              productId={selectedProduct.id}
            />
          </div>
        </div>
      )}

      {/* User Detail Modal */}
      {mode === "user" && detailModalOpen && selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          selectedLanguage={selectedLanguage}
          onClose={handleDetailModalClose}
        />
      )}
    </>
  );
};
