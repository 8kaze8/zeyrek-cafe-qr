import React from "react";
import { Category } from "../types/menu";
import clsx from "clsx";
import type { Language } from "../types/menu";
import { deleteCategory } from "../lib/firebase-admin";
import toast from "react-hot-toast";
import { ConfirmDeleteModal } from "./ConfirmDeleteModal";
import { optimizedImage, onImageError } from "../lib/image";

interface CategoryListProps {
  categories: Category[];
  selectedCategory: string | null;
  onSelectCategory: (categoryId: string) => void;
  selectedLanguage: Language;
  showEditLabel?: boolean;
  showDeleteButton?: boolean;
}

export const CategoryList: React.FC<CategoryListProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  selectedLanguage,
  showEditLabel = true,
  showDeleteButton = false,
}) => {
  const [deleteModalOpen, setDeleteModalOpen] = React.useState(false);
  const [categoryToDelete, setCategoryToDelete] = React.useState<string | null>(
    null
  );

  const handleDelete = async (categoryId: string) => {
    setDeleteModalOpen(true);
    setCategoryToDelete(categoryId);
  };

  const confirmDelete = async () => {
    if (!categoryToDelete) return;
    try {
      await deleteCategory(categoryToDelete);
      toast.success("Kategori silindi");
      window.dispatchEvent(new CustomEvent("categoryDeleted"));
    } catch {
      toast.error("Kategori silinirken bir hata oluştu");
    } finally {
      setDeleteModalOpen(false);
      setCategoryToDelete(null);
    }
  };

  const cancelDelete = () => {
    setDeleteModalOpen(false);
    setCategoryToDelete(null);
  };

  return (
    <>
      <div className="flex flex-col gap-4">
        {categories.map((category) => (
          <div
            key={category.id}
            onClick={() => onSelectCategory(category.id)}
            className={clsx(
              "group flex items-center gap-4 p-4 rounded-2xl bg-[#23283b] border border-[#2a4c7d]/30 shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer relative overflow-hidden",
              selectedCategory === category.id && "ring-2 ring-[#4fa3e3]"
            )}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ")
                onSelectCategory(category.id);
            }}
          >
            {category.image_url ? (
              <img
                src={optimizedImage(category.image_url, { width: 128 })}
                data-original={category.image_url}
                onError={onImageError}
                alt={category[`name_${selectedLanguage}`]}
                loading="lazy"
                decoding="async"
                className="w-16 h-16 object-cover rounded-xl border border-[#2a4c7d]/40 bg-[#2a4c7d]/10"
              />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-[#2a4c7d]/10 flex items-center justify-center text-[#4fa3e3] text-2xl font-bold border border-[#2a4c7d]/20">
                {category[`name_${selectedLanguage}`]?.[0] || "?"}
              </div>
            )}
            <div className="flex-1 text-left">
              <div className="text-lg font-semibold text-white mb-1 group-hover:text-[#4fa3e3] transition-colors">
                {category[`name_${selectedLanguage}`]}
              </div>
              <div className="text-sm text-[#4fa3e3] opacity-80">
                Sıra: {category.order}
              </div>
            </div>
            <div className="flex items-center gap-2 ml-2">
              {showEditLabel && (
                <button
                  type="button"
                  className="text-xs text-[#4fa3e3] bg-[#2a4c7d]/20 px-2 py-1 rounded-lg"
                  tabIndex={-1}
                >
                  Düzenle
                </button>
              )}
              {showDeleteButton && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(category.id);
                  }}
                  className="text-xs text-red-400 bg-[#2a4c7d]/20 px-2 py-1 rounded-lg hover:bg-red-600 hover:text-white transition-colors"
                  aria-label="Sil"
                  tabIndex={-1}
                >
                  Sil
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      <ConfirmDeleteModal
        open={deleteModalOpen}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
        title="Kategoriyi Sil"
        description="Bu kategoriyi silmek istediğinize emin misiniz? Bu işlem geri alınamaz."
      />
    </>
  );
};
