import React from 'react';
import {ArrowRight, Check, Edit3, Plus} from 'lucide-react';
import {FavoritePackage, formatRupiah} from '../data/cateringData';
import {ResilientImage} from './ResilientImage';

interface PackagesSectionProps {
  packages: FavoritePackage[];
  onSelectPackage: (pkg: FavoritePackage) => void;
  canEdit?: boolean;
  onAddPackage?: () => void;
  onEditPackage?: (id: string) => void;
}

export const PackagesSection: React.FC<PackagesSectionProps> = ({
  packages,
  onSelectPackage,
  canEdit = false,
  onAddPackage,
  onEditPackage,
}) => {
  return (
    <section
      id="paket"
      className="py-14 sm:py-20 bg-white dark:bg-[#131914] border-y border-neutral-200/70 dark:border-neutral-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold text-[#2E7D32] dark:text-[#66BB6A]">
              Paket Unggulan Dapur Faizah
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#212121] dark:text-[#F4F7F4] text-balance">
              Paket Favorit untuk Setiap Kebutuhan
            </h2>
            <p className="mt-3 text-sm sm:text-base text-neutral-600 dark:text-neutral-300">
              Pilihan paket paling diminati pelanggan kantor, sekolah, pengajian, hingga acara
              keluarga. Lauk dapat disesuaikan kebutuhan Anda.
            </p>
          </div>

          {canEdit && onAddPackage && (
            <button
              type="button"
              onClick={onAddPackage}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-[#FFB300] text-[#212121] text-xs font-bold shadow-sm hover:brightness-95 transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Paket</span>
            </button>
          )}
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {packages.map((pkg) => (
            <article
              key={pkg.id}
              className={`relative flex flex-col rounded-2xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 ${
                pkg.featured
                  ? 'bg-[#FAFAFA] dark:bg-[#1A241C] border-2 border-[#2E7D32] dark:border-[#66BB6A] shadow-sm'
                  : 'bg-[#FAFAFA] dark:bg-[#171F19] border border-neutral-200/90 dark:border-neutral-800 shadow-sm'
              }`}
            >
              {canEdit && onEditPackage && (
                <button
                  type="button"
                  onClick={() => onEditPackage(pkg.id)}
                  className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFB300] text-[#212121] text-xs font-bold shadow-md hover:brightness-95 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
              )}

              <div className="aspect-[4/3] w-full overflow-hidden">
                <ResilientImage
                  src={pkg.image}
                  alt={pkg.name}
                  containerClassName="w-full h-full"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 p-5 sm:p-6 flex flex-col">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-[#212121] dark:text-[#F4F7F4]">
                    {pkg.name}
                  </h3>
                  {pkg.featured && (
                    <span className="text-xs font-semibold text-[#B27B00] dark:text-[#FFB300] whitespace-nowrap">
                      Terlaris
                    </span>
                  )}
                </div>

                <p className="mt-1 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
                  {pkg.subtitle}
                </p>

                <div className="mt-4 pb-4 border-b border-neutral-200/80 dark:border-neutral-800 flex items-baseline gap-1.5">
                  <span className="font-display text-2xl font-bold text-[#2E7D32] dark:text-[#66BB6A] tabular-nums">
                    {formatRupiah(pkg.price)}
                  </span>
                  <span className="text-xs text-neutral-500 dark:text-neutral-400">
                    / {pkg.unit} · Min. {pkg.minOrder}
                  </span>
                </div>

                <ul className="mt-4 space-y-2 flex-1">
                  {pkg.items.map((item, idx) => (
                    <li
                      key={`${item}-${idx}`}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300"
                    >
                      <Check className="w-4 h-4 text-[#2E7D32] dark:text-[#66BB6A] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => onSelectPackage(pkg)}
                  className={`mt-6 w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    pkg.featured
                      ? 'bg-[#2E7D32] hover:bg-[#1B5E20] text-white'
                      : 'bg-white dark:bg-[#212C23] border border-neutral-300 dark:border-neutral-700 text-[#212121] dark:text-[#F4F7F4] hover:border-[#2E7D32] hover:text-[#2E7D32] dark:hover:text-[#66BB6A]'
                  }`}
                >
                  <span>Pesan Paket</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
