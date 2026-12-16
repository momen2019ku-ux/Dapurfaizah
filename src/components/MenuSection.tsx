import React, {useEffect, useMemo, useState} from 'react';
import {motion} from 'motion/react';
import {Edit3, Plus, Search, ShoppingBag, X} from 'lucide-react';
import {
  MENU_CATEGORIES,
  MenuCategory,
  MenuItem,
  formatRupiah,
} from '../data/cateringData';
import {ResilientImage} from './ResilientImage';

interface MenuSectionProps {
  menuItems: MenuItem[];
  onOrderItem: (item: MenuItem) => void;
  onAddToCart: (item: MenuItem) => void;
  canEdit?: boolean;
  onAddMenu?: () => void;
  onEditMenu?: (id: string) => void;
}

export const MenuSection: React.FC<MenuSectionProps> = ({
  menuItems,
  onOrderItem,
  onAddToCart,
  canEdit = false,
  onAddMenu,
  onEditMenu,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFiltering, setIsFiltering] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);

  const handleCategoryChange = (category: MenuCategory) => {
    if (category === selectedCategory) return;
    setSelectedCategory(category);
    setIsFiltering(true);
  };

  useEffect(() => {
    if (!isFiltering) return;
    const timer = window.setTimeout(() => setIsFiltering(false), 180);
    return () => window.clearTimeout(timer);
  }, [isFiltering]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCategory =
        selectedCategory === 'Semua' || item.category === selectedCategory;
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  const handleQuickAdd = (item: MenuItem) => {
    onAddToCart(item);
    setAddedId(item.id);
    window.setTimeout(() => {
      setAddedId((curr) => (curr === item.id ? null : curr));
    }, 900);
  };

  return (
    <section id="menu" className="py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold text-[#2E7D32] dark:text-[#66BB6A]">
              Katalog Hidangan Rumahan
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#212121] dark:text-[#F4F7F4] text-balance">
              Menu Katering Dapur Faizah
            </h2>
            <p className="mt-3 text-sm sm:text-base text-neutral-600 dark:text-neutral-300">
              Pilih hidangan sesuai kebutuhan acara atau konsumsi harian. Semua dimasak segar setiap
              hari tanpa pengawet.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {canEdit && onAddMenu && (
              <button
                type="button"
                onClick={onAddMenu}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#FFB300] text-[#212121] text-xs font-bold shadow-sm hover:brightness-95 transition whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Menu</span>
              </button>
            )}

            {/* Search Input */}
            <div className="w-full sm:w-72 lg:w-80">
              <label htmlFor="menu-search" className="sr-only">
                Cari menu katering
              </label>
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 pointer-events-none" />
                <input
                  id="menu-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari menu, lauk, atau tumpeng..."
                  className="w-full min-h-[44px] pl-10 pr-10 py-2.5 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-800 text-sm text-[#212121] dark:text-[#F4F7F4] placeholder:text-neutral-400 focus:outline-none focus:border-[#2E7D32] dark:focus:border-[#66BB6A] transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Hapus pencarian"
                    className="absolute right-2 p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter kategori menu"
          className="mt-8 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar"
        >
          {MENU_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => handleCategoryChange(category)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2E7D32] text-white shadow-sm'
                    : 'bg-white dark:bg-[#171F19] text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-800 hover:border-[#2E7D32]/60 dark:hover:border-[#66BB6A]/60'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Skeleton Loading or Menu Grid */}
        {isFiltering ? (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="rounded-2xl bg-white dark:bg-[#171F19] border border-neutral-200/80 dark:border-neutral-800 overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-neutral-200 dark:bg-neutral-800" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-24 bg-neutral-200 dark:bg-neutral-800 rounded" />
                  <div className="h-5 w-3/4 bg-neutral-200 dark:bg-neutral-800 rounded" />
                  <div className="h-4 w-full bg-neutral-200 dark:bg-neutral-800 rounded" />
                  <div className="h-10 w-full bg-neutral-200 dark:bg-neutral-800 rounded-xl mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="mt-10 rounded-2xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-800 p-10 text-center">
            <p className="font-display text-lg font-semibold text-[#212121] dark:text-[#F4F7F4]">
              Menu tidak ditemukan
            </p>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
              Tidak ada hidangan yang sesuai dengan pencarian &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('Semua');
              }}
              className="mt-5 min-h-[44px] px-5 py-2 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold hover:bg-[#1B5E20] transition-colors cursor-pointer"
            >
              Tampilkan Semua Menu
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <motion.article
                key={item.id}
                layout="position"
                initial={{opacity: 0, y: 10}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.25}}
                className="relative group flex flex-col rounded-2xl bg-white dark:bg-[#171F19] border border-neutral-200/80 dark:border-neutral-800 shadow-sm overflow-hidden hover:-translate-y-0.5 transition-transform duration-200"
              >
                {canEdit && onEditMenu && (
                  <button
                    type="button"
                    onClick={() => onEditMenu(item.id)}
                    className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFB300] text-[#212121] text-xs font-bold shadow-md hover:brightness-95 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                )}

                <div className="aspect-[4/3] w-full overflow-hidden">
                  <ResilientImage
                    src={item.image}
                    alt={item.name}
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>

                <div className="flex-1 p-5 flex flex-col">
                  {/* Unboxed clean text metadata */}
                  <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                    <span className="font-medium text-[#2E7D32] dark:text-[#66BB6A]">
                      {item.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Min. {item.minOrder} {item.unit}
                    </span>
                    {item.popular && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#B27B00] dark:text-[#FFB300]">
                          Favorit
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-lg font-bold text-[#212121] dark:text-[#F4F7F4] leading-snug">
                    {item.name}
                  </h3>

                  <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-300 line-clamp-2 flex-1">
                    {item.description}
                  </p>

                  <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between gap-3">
                    <div>
                      <span className="font-display text-lg font-bold text-[#212121] dark:text-[#F4F7F4] tabular-nums">
                        {formatRupiah(item.price)}
                      </span>
                      <span className="text-xs text-neutral-500 dark:text-neutral-400 ml-1">
                        / {item.unit}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(item)}
                        aria-label={`Tambah ${item.name} ke daftar pesanan`}
                        title="Tambah ke keranjang pesanan"
                        className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] px-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:border-[#2E7D32] hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span className="sr-only sm:not-sr-only sm:ml-1 text-xs font-medium">
                          {addedId === item.id ? 'Ditambah' : 'Pilih'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOrderItem(item)}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Pesan</span>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
