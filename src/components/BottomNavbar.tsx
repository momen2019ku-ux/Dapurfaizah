import React from 'react';
import {Home, Images, MessageCircle, ShoppingBag, User, UtensilsCrossed} from 'lucide-react';
import {buildWhatsAppUrl} from '../data/cateringData';

export type NavTabId = 'beranda' | 'menu' | 'galeri' | 'pesanan' | 'profil';

interface BottomNavbarProps {
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  cartCount: number;
}

export const BottomNavbar: React.FC<BottomNavbarProps> = ({
  activeTab,
  onSelectTab,
  cartCount,
}) => {
  const navItems: {id: NavTabId; label: string; icon: React.ComponentType<{className?: string}>}[] = [
    {id: 'beranda', label: 'Beranda', icon: Home},
    {id: 'menu', label: 'Menu', icon: UtensilsCrossed},
    {id: 'galeri', label: 'Galeri', icon: Images},
    {id: 'pesanan', label: 'Pesanan', icon: ShoppingBag},
    {id: 'profil', label: 'Profil', icon: User},
  ];

  return (
    <nav
      aria-label="Navigasi Cepat Aplikasi"
      className="fixed bottom-0 left-0 right-0 md:bottom-4 md:left-1/2 md:-translate-x-1/2 md:w-auto md:min-w-[440px] md:max-w-lg z-40 bg-white/95 dark:bg-[#171F19]/95 backdrop-blur-md border-t md:border border-neutral-200/90 dark:border-neutral-800 md:rounded-2xl md:shadow-xl md:shadow-black/10"
    >
      <div className="grid grid-cols-5 items-center h-14 md:h-16 px-1 sm:px-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[44px] py-1 px-1 rounded-xl transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#2E7D32] dark:text-[#66BB6A]'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-[#212121] dark:hover:text-neutral-200'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {item.id === 'pesanan' && cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FFB300] text-[#212121] text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="mt-1 text-[10px] sm:text-[11px] font-semibold tracking-tight leading-none whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export const FloatingWhatsApp: React.FC<{whatsappNumber: string}> = ({whatsappNumber}) => {
  return (
    <a
      href={buildWhatsAppUrl(
        'Halo Dapur Faizah, saya ingin memesan atau bertanya tentang menu katering.',
        whatsappNumber,
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat WhatsApp Dapur Faizah"
      title="Chat via WhatsApp"
      className="fixed bottom-[4.5rem] right-4 md:bottom-6 md:right-6 z-40 inline-flex items-center gap-2 h-12 px-4 rounded-full bg-[#2E7D32] hover:bg-[#1B5E20] text-white shadow-lg shadow-[#2E7D32]/25 transition-transform hover:scale-[1.03] active:scale-[0.98]"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="hidden sm:inline text-xs font-semibold whitespace-nowrap">
        Chat WhatsApp
      </span>
    </a>
  );
};
