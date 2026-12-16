import React, {useEffect, useState} from 'react';
import {ChevronLeft, ChevronRight, Edit3, Expand, Plus, X} from 'lucide-react';
import {GalleryItem} from '../data/cateringData';
import {ResilientImage} from './ResilientImage';

interface GallerySectionProps {
  galleryItems: GalleryItem[];
  canEdit?: boolean;
  onAddGallery?: () => void;
  onEditGallery?: (id: string) => void;
}

export const GallerySection: React.FC<GallerySectionProps> = ({
  galleryItems,
  canEdit = false,
  onAddGallery,
  onEditGallery,
}) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? 0 : (prev + 1) % Math.max(1, galleryItems.length),
        );
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null
            ? 0
            : (prev - 1 + galleryItems.length) % Math.max(1, galleryItems.length),
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, galleryItems.length]);

  const currentItem = activeIndex !== null ? galleryItems[activeIndex] : null;

  return (
    <section
      id="galeri"
      className="py-14 sm:py-20 bg-white dark:bg-[#131914] border-y border-neutral-200/70 dark:border-neutral-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold text-[#2E7D32] dark:text-[#66BB6A]">
              Dokumentasi Dapur &amp; Pesanan
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#212121] dark:text-[#F4F7F4] text-balance">
              Galeri Sajian &amp; Proses Produksi
            </h2>
            <p className="mt-3 text-sm sm:text-base text-neutral-600 dark:text-neutral-300">
              Intip hasil sajian nasi kotak, snack box, tumpeng, hingga proses pengemasan higienis
              sebelum dikirim ke lokasi Anda. Klik foto untuk memperbesar.
            </p>
          </div>

          {canEdit && onAddGallery && (
            <button
              type="button"
              onClick={onAddGallery}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-[#FFB300] text-[#212121] text-xs font-bold shadow-sm hover:brightness-95 transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Foto</span>
            </button>
          )}
        </div>

        {/* Masonry Layout */}
        <div className="mt-10 columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {galleryItems.map((item, idx) => (
            <div key={item.id} className="relative break-inside-avoid">
              {canEdit && onEditGallery && (
                <button
                  type="button"
                  onClick={() => onEditGallery(item.id)}
                  className="absolute top-3 right-3 z-20 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFB300] text-[#212121] text-xs font-bold shadow-md hover:brightness-95 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Perbesar foto ${item.title}`}
                className="group relative block w-full rounded-2xl overflow-hidden bg-neutral-100 dark:bg-[#171F19] border border-neutral-200/70 dark:border-neutral-800 text-left focus-visible:outline-2 focus-visible:outline-[#2E7D32] cursor-pointer"
              >
                <div className={`w-full ${item.aspectClass} overflow-hidden`}>
                  <ResilientImage
                    src={item.image}
                    alt={item.title}
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 transition-all duration-200 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#FFB300]">{item.category}</p>
                    <p className="font-display text-sm sm:text-base font-semibold leading-snug">
                      {item.title}
                    </p>
                  </div>
                  <span className="p-2 rounded-lg bg-white/15 backdrop-blur-xs shrink-0">
                    <Expand className="w-4 h-4" />
                  </span>
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {currentItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={currentItem.title}
          onClick={() => setActiveIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl rounded-2xl overflow-hidden bg-[#171F19] text-white shadow-2xl border border-white/10"
          >
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-white/10">
              <div>
                <p className="text-xs font-medium text-[#FFB300]">{currentItem.category}</p>
                <h3 className="font-display text-sm sm:text-base font-semibold">
                  {currentItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Tutup galeri"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-black flex items-center justify-center max-h-[68vh]">
              <img
                src={currentItem.image}
                alt={currentItem.title}
                referrerPolicy="no-referrer"
                className="max-h-[68vh] w-auto object-contain"
              />

              <button
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex - 1 + galleryItems.length) % galleryItems.length)
                }
                aria-label="Foto sebelumnya"
                className="absolute left-3 p-2.5 rounded-full bg-black/60 hover:bg-black/85 text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex + 1) % galleryItems.length)}
                aria-label="Foto berikutnya"
                className="absolute right-3 p-2.5 rounded-full bg-black/60 hover:bg-black/85 text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 text-xs sm:text-sm text-neutral-300">
              <p>{currentItem.caption}</p>
              <span className="tabular-nums text-neutral-400 shrink-0">
                {activeIndex + 1} / {galleryItems.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
