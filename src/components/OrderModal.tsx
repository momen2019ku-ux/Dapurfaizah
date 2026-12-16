import React, {useEffect, useMemo, useState} from 'react';
import {Calendar, MessageCircle, Minus, Plus, Trash2, X} from 'lucide-react';
import {
  FavoritePackage,
  MenuItem,
  buildWhatsAppUrl,
  formatRupiah,
} from '../data/cateringData';

export interface OrderSelectionItem {
  id: string;
  name: string;
  price: number;
  unit: string;
  quantity: number;
  minOrder: number;
}

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  packages: FavoritePackage[];
  menuItems: MenuItem[];
  whatsappNumber: string;
  cartItems: OrderSelectionItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onSelectPresetItem: (item: OrderSelectionItem) => void;
  onClearCart: () => void;
}

function getTomorrowDateString(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().split('T')[0];
}

export const OrderModal: React.FC<OrderModalProps> = ({
  isOpen,
  onClose,
  packages,
  menuItems,
  whatsappNumber,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onSelectPresetItem,
  onClearCart,
}) => {
  const allSelectableOptions = useMemo(() => {
    const pkgOpts = packages.map((p) => ({
      id: p.id,
      name: `${p.name} (Paket Favorit)`,
      price: p.price,
      unit: p.unit,
      minOrder: p.minOrder,
    }));
    const menuOpts = menuItems.map((m) => ({
      id: m.id,
      name: m.name,
      price: m.price,
      unit: m.unit,
      minOrder: m.minOrder,
    }));
    return [...pkgOpts, ...menuOpts];
  }, [packages, menuItems]);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedMenuId, setSelectedMenuId] = useState(allSelectableOptions[0]?.id || '');
  const [singleQuantity, setSingleQuantity] = useState(allSelectableOptions[0]?.minOrder || 10);
  const [deliveryDate, setDeliveryDate] = useState(getTomorrowDateString);
  const [notes, setNotes] = useState('');
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (
      allSelectableOptions.length > 0 &&
      !allSelectableOptions.some((o) => o.id === selectedMenuId)
    ) {
      setSelectedMenuId(allSelectableOptions[0].id);
      setSingleQuantity(allSelectableOptions[0].minOrder);
    }
  }, [allSelectableOptions, selectedMenuId]);

  useEffect(() => {
    if (!isOpen) {
      setSubmittedUrl(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const activeSingleOption =
    allSelectableOptions.find((opt) => opt.id === selectedMenuId) ||
    allSelectableOptions[0] || {
      id: 'default',
      name: 'Paket Katering',
      price: 25000,
      unit: 'kotak',
      minOrder: 10,
    };

  const handleMenuDropdownChange = (id: string) => {
    setSelectedMenuId(id);
    const found = allSelectableOptions.find((opt) => opt.id === id);
    if (found) {
      setSingleQuantity(found.minOrder);
    }
  };

  const hasCart = cartItems.length > 0;
  const totalAmount = hasCart
    ? cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
    : activeSingleOption.price * singleQuantity;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) return;

    const orderLines = hasCart
      ? cartItems.map(
          (item, i) =>
            `${i + 1}. ${item.name} — ${item.quantity} ${item.unit} (${formatRupiah(
              item.price * item.quantity,
            )})`,
        )
      : [
          `1. ${activeSingleOption.name} — ${singleQuantity} ${
            activeSingleOption.unit
          } (${formatRupiah(activeSingleOption.price * singleQuantity)})`,
        ];

    const message = [
      '*PEMESANAN KATERING DAPUR FAIZAH*',
      '--------------------------------',
      `Nama Pelanggan: ${customerName.trim()}`,
      `No. WhatsApp: ${customerPhone.trim()}`,
      `Tanggal Pengiriman: ${deliveryDate}`,
      '',
      '*Detail Pesanan:*',
      ...orderLines,
      '',
      `*Estimasi Total: ${formatRupiah(totalAmount)}*`,
      notes.trim() ? `Catatan: ${notes.trim()}` : 'Catatan: -',
      '',
      'Mohon konfirmasi ketersediaan jadwal & ongkos kirim. Terima kasih.',
    ].join('\n');

    const waUrl = buildWhatsAppUrl(message, whatsappNumber);
    setSubmittedUrl(waUrl);

    const anchor = document.createElement('a');
    anchor.href = waUrl;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-800 shadow-2xl"
      >
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-neutral-300 dark:bg-neutral-700" />
        </div>

        <div className="sticky top-0 z-10 bg-white/95 dark:bg-[#171F19]/95 backdrop-blur-sm px-5 sm:px-7 py-4 border-b border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between gap-4">
          <div>
            <h2
              id="order-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-[#212121] dark:text-[#F4F7F4]"
            >
              Formulir Pemesanan Katering
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Lanjutkan pesanan langsung ke WhatsApp resmi Dapur Faizah
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal pemesanan"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-5">
          {hasCart ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Daftar Menu Dipilih ({cartItems.length})
                </span>
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs font-medium text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                >
                  Kosongkan
                </button>
              </div>

              <div className="divide-y divide-neutral-200/80 dark:divide-neutral-800 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-[#FAFAFA] dark:bg-[#0F1410]">
                {cartItems.map((item) => (
                  <div key={item.id} className="p-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-semibold text-[#212121] dark:text-[#F4F7F4] truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                        {formatRupiah(item.price)} / {item.unit}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, -1)}
                        aria-label={`Kurangi jumlah ${item.name}`}
                        className="w-8 h-8 rounded-lg border border-neutral-300 dark:border-neutral-700 flex items-center justify-center hover:border-[#2E7D32] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center text-sm font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, 1)}
                        aria-label={`Tambah jumlah ${item.name}`}
                        className="w-8 h-8 rounded-lg border border-neutral-300 dark:border-neutral-700 flex items-center justify-center hover:border-[#2E7D32] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Hapus ${item.name}`}
                        className="w-8 h-8 rounded-lg text-neutral-400 hover:text-red-600 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="order-menu-select"
                  className="block text-xs sm:text-sm font-medium text-[#212121] dark:text-neutral-200 mb-1.5"
                >
                  Pilihan Menu / Paket
                </label>
                <select
                  id="order-menu-select"
                  value={selectedMenuId}
                  onChange={(e) => handleMenuDropdownChange(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm text-[#212121] dark:text-[#F4F7F4] focus:outline-none focus:border-[#2E7D32]"
                >
                  {allSelectableOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.name} — {formatRupiah(opt.price)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="order-qty"
                  className="block text-xs sm:text-sm font-medium text-[#212121] dark:text-neutral-200 mb-1.5"
                >
                  Jumlah ({activeSingleOption.unit})
                </label>
                <input
                  id="order-qty"
                  type="number"
                  min={1}
                  required
                  value={singleQuantity}
                  onChange={(e) => setSingleQuantity(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm text-[#212121] dark:text-[#F4F7F4] tabular-nums focus:outline-none focus:border-[#2E7D32]"
                />
              </div>
            </div>
          )}

          {!hasCart && (
            <button
              type="button"
              onClick={() =>
                onSelectPresetItem({
                  id: activeSingleOption.id,
                  name: activeSingleOption.name,
                  price: activeSingleOption.price,
                  unit: activeSingleOption.unit,
                  quantity: singleQuantity,
                  minOrder: activeSingleOption.minOrder,
                })
              }
              className="text-xs font-semibold text-[#2E7D32] dark:text-[#66BB6A] hover:underline cursor-pointer"
            >
              + Tambahkan ke daftar multi-menu jika ingin memesan lebih dari satu jenis
            </button>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="order-name"
                className="block text-xs sm:text-sm font-medium text-[#212121] dark:text-neutral-200 mb-1.5"
              >
                Nama Pelanggan
              </label>
              <input
                id="order-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nama lengkap / Instansi"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm text-[#212121] dark:text-[#F4F7F4] focus:outline-none focus:border-[#2E7D32]"
              />
            </div>

            <div>
              <label
                htmlFor="order-phone"
                className="block text-xs sm:text-sm font-medium text-[#212121] dark:text-neutral-200 mb-1.5"
              >
                Nomor WhatsApp
              </label>
              <input
                id="order-phone"
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="0812-xxxx-xxxx"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm text-[#212121] dark:text-[#F4F7F4] focus:outline-none focus:border-[#2E7D32]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="order-date"
              className="block text-xs sm:text-sm font-medium text-[#212121] dark:text-neutral-200 mb-1.5"
            >
              Tanggal Pengiriman
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="order-date"
                type="date"
                required
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm text-[#212121] dark:text-[#F4F7F4] focus:outline-none focus:border-[#2E7D32]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="order-notes"
              className="block text-xs sm:text-sm font-medium text-[#212121] dark:text-neutral-200 mb-1.5"
            >
              Catatan Pesanan (Opsional)
            </label>
            <textarea
              id="order-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Jam antar 10.30 WIB, sambal dipisah, tidak pedas"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm text-[#212121] dark:text-[#F4F7F4] focus:outline-none focus:border-[#2E7D32]"
            />
          </div>

          <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-600 dark:text-neutral-400">
                Estimasi Total Pesanan
              </span>
              <span className="font-display text-xl font-bold text-[#2E7D32] dark:text-[#66BB6A] tabular-nums">
                {formatRupiah(totalAmount)}
              </span>
            </div>

            {submittedUrl && (
              <div className="rounded-xl bg-[#2E7D32]/10 dark:bg-[#2E7D32]/20 p-3.5 text-xs sm:text-sm text-[#212121] dark:text-[#F4F7F4] flex items-center justify-between gap-3">
                <span>Format pesanan WhatsApp siap dikirim.</span>
                <a
                  href={submittedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#2E7D32] dark:text-[#66BB6A] underline shrink-0"
                >
                  Buka WhatsApp
                </a>
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Kirim Pesanan ke WhatsApp</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
