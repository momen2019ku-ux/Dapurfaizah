import React from 'react';
import {LogIn, Moon, Settings2, ShoppingBag, Sun} from 'lucide-react';
import {PWAInstallButton} from './PWAInstallButton';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenOrderModal: () => void;
  cartCount: number;
  isAdmin: boolean;
  isSignedIn: boolean;
  onOpenAdmin: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isDark,
  onToggleTheme,
  onOpenOrderModal,
  cartCount,
  isAdmin,
  isSignedIn,
  onOpenAdmin,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAFAFA]/90 dark:bg-[#0F1410]/90 backdrop-blur-md border-b border-neutral-200/80 dark:border-neutral-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 md:h-16 flex items-center justify-between gap-3 md:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#beranda"
          className="font-display text-lg md:text-xl font-bold tracking-tight text-[#2E7D32] dark:text-[#66BB6A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2E7D32]"
        >
          Dapur Faizah
        </a>

        {/* Zone 2: Clean single-line text nav links (Desktop) */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-neutral-600 dark:text-neutral-300"
        >
          <a
            href="#paket"
            className="hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors whitespace-nowrap shrink-0"
          >
            Paket Favorit
          </a>
          <a
            href="#menu"
            className="hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors whitespace-nowrap shrink-0"
          >
            Menu
          </a>
          <a
            href="#galeri"
            className="hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors whitespace-nowrap shrink-0"
          >
            Galeri
          </a>
          <a
            href="#tentang"
            className="hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors whitespace-nowrap shrink-0"
          >
            Tentang Kami
          </a>
          <a
            href="#kontak"
            className="hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors whitespace-nowrap shrink-0"
          >
            Kontak
          </a>
        </nav>

        {/* Zone 3: Admin Login / CMS, Theme Toggle, PWA Install, and Primary Order CTA */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <PWAInstallButton />

          <button
            type="button"
            onClick={onOpenAdmin}
            aria-label={isAdmin ? 'Buka Panel Admin' : 'Login Admin'}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-2.5 sm:px-3.5 py-1.5 rounded-xl border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isAdmin
                ? 'border-[#2E7D32] bg-[#2E7D32]/10 text-[#1B5E20] dark:border-[#66BB6A] dark:bg-[#2E7D32]/25 dark:text-[#A5D6A7]'
                : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#171F19] text-neutral-700 dark:text-neutral-200 hover:border-[#2E7D32] dark:hover:border-[#66BB6A]'
            }`}
          >
            {isAdmin ? (
              <>
                <Settings2 className="w-4 h-4 shrink-0" />
                <span>Kelola Admin</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4 shrink-0" />
                <span>{isSignedIn ? 'Akun Admin' : 'Login Admin'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={isDark ? 'Mode Terang' : 'Mode Gelap'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#171F19] text-neutral-700 dark:text-neutral-200 hover:border-[#2E7D32] dark:hover:border-[#66BB6A] transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4 text-[#FFB300]" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenOrderModal}
            className="inline-flex items-center gap-2 min-h-[40px] px-3.5 sm:px-4 py-2 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-xs sm:text-sm font-semibold shadow-sm transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>Pesan{cartCount > 0 ? ` (${cartCount})` : ''}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
