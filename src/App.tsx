import React, {useEffect, useState} from 'react';
import {Edit3, LogIn, LogOut, Settings2} from 'lucide-react';
import {Header} from './components/Header';
import {HeroSection} from './components/HeroSection';
import {PackagesSection} from './components/PackagesSection';
import {MenuSection} from './components/MenuSection';
import {GallerySection} from './components/GallerySection';
import {TestimonialsSection} from './components/TestimonialsSection';
import {AboutAndFaqSection} from './components/AboutAndFaqSection';
import {ContactSection} from './components/ContactSection';
import {OrderModal, OrderSelectionItem} from './components/OrderModal';
import {BottomNavbar, FloatingWhatsApp, NavTabId} from './components/BottomNavbar';
import {OfflineIndicator} from './components/PWAInstallButton';
import {
  AdminDashboardModal,
  AdminLoginModal,
  AdminTabId,
} from './components/AdminDashboardModal';
import {ErrorBoundary} from './components/ErrorBoundary';
import {useTheme} from './hooks/useAppState';
import {useCateringCMS} from './hooks/useCateringCMS';
import {FavoritePackage, MenuItem} from './data/cateringData';

function DapurFaizahContent() {
  const {isDark, toggleTheme} = useTheme();
  const cms = useCateringCMS();

  const [activeTab, setActiveTab] = useState<NavTabId>('beranda');
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [cartItems, setCartItems] = useState<OrderSelectionItem[]>([]);

  // Admin UI states
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isCmsOpen, setIsCmsOpen] = useState(false);
  const [cmsTab, setCmsTab] = useState<AdminTabId>('hero');
  const [cmsItemId, setCmsItemId] = useState<string | null>(null);
  const [inlineEditMode, setInlineEditMode] = useState(true);

  useEffect(() => {
    if (cms.isAdmin && isLoginModalOpen) {
      setIsLoginModalOpen(false);
      setInlineEditMode(true);
    }
  }, [cms.isAdmin, isLoginModalOpen]);

  useEffect(() => {
    const sections: {id: string; tab: NavTabId}[] = [
      {id: 'beranda', tab: 'beranda'},
      {id: 'menu', tab: 'menu'},
      {id: 'galeri', tab: 'galeri'},
      {id: 'tentang', tab: 'profil'},
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const match = sections.find((s) => s.id === entry.target.id);
            if (match && !isOrderModalOpen) {
              setActiveTab(match.tab);
            }
          }
        }
      },
      {rootMargin: '-35% 0px -50% 0px', threshold: 0.05},
    );

    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [isOrderModalOpen]);

  const openAdminEditor = (tab: AdminTabId = 'hero', itemId: string | null = null) => {
    setCmsTab(tab);
    setCmsItemId(itemId);
    setIsCmsOpen(true);
  };

  const handleOpenAdminTrigger = () => {
    if (cms.isAdmin) {
      openAdminEditor('hero', null);
    } else {
      setIsLoginModalOpen(true);
    }
  };

  const handleAddToCart = (item: MenuItem) => {
    setCartItems((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) => (c.id === item.id ? {...c, quantity: c.quantity + 1} : c));
      }
      return [
        ...prev,
        {
          id: item.id,
          name: item.name,
          price: item.price,
          unit: item.unit,
          quantity: item.minOrder,
          minOrder: item.minOrder,
        },
      ];
    });
  };

  const handleOrderMenu = (item: MenuItem) => {
    setCartItems((prev) => {
      const exists = prev.some((c) => c.id === item.id);
      if (exists) return prev;
      return [
        ...prev,
        {
          id: item.id,
          name: item.name,
          price: item.price,
          unit: item.unit,
          quantity: item.minOrder,
          minOrder: item.minOrder,
        },
      ];
    });
    setIsOrderModalOpen(true);
  };

  const handleSelectPackage = (pkg: FavoritePackage) => {
    setCartItems((prev) => {
      const exists = prev.some((c) => c.id === pkg.id);
      if (exists) return prev;
      return [
        ...prev,
        {
          id: pkg.id,
          name: `${pkg.name} (Paket Favorit)`,
          price: pkg.price,
          unit: pkg.unit,
          quantity: pkg.minOrder,
          minOrder: pkg.minOrder,
        },
      ];
    });
    setIsOrderModalOpen(true);
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id ? {...item, quantity: Math.max(1, item.quantity + delta)} : item,
      ),
    );
  };

  const handleRemoveItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSelectPresetItem = (preset: OrderSelectionItem) => {
    setCartItems((prev) => {
      if (prev.some((p) => p.id === preset.id)) return prev;
      return [...prev, preset];
    });
  };

  const handleBottomNavSelect = (tab: NavTabId) => {
    setActiveTab(tab);
    if (tab === 'pesanan') {
      setIsOrderModalOpen(true);
      return;
    }

    const targetMap: Record<Exclude<NavTabId, 'pesanan'>, string> = {
      beranda: 'beranda',
      menu: 'menu',
      galeri: 'galeri',
      profil: 'tentang',
    };

    const el = document.getElementById(targetMap[tab]);
    if (el) {
      el.scrollIntoView({behavior: 'smooth'});
    }
  };

  const canEdit = cms.isAdmin && inlineEditMode;
  const totalCartItems = cartItems.length;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#212121] dark:bg-[#0F1410] dark:text-[#F4F7F4] transition-colors pb-24 md:pb-28">
      <OfflineIndicator />

      <Header
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onOpenOrderModal={() => setIsOrderModalOpen(true)}
        cartCount={totalCartItems}
        isAdmin={cms.isAdmin}
        isSignedIn={cms.isAdmin}
        onOpenAdmin={handleOpenAdminTrigger}
      />

      {/* Admin Active Editor Bar */}
      {cms.isAdmin && (
        <div className="bg-[#1B5E20] text-white border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs sm:text-sm font-medium">
              Mode Admin Aktif · <span className="text-[#FFB300]">{cms.adminUsername}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setInlineEditMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  inlineEditMode
                    ? 'bg-[#FFB300] text-[#212121]'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{inlineEditMode ? 'Tombol Edit Aktif' : 'Aktifkan Edit Langsung'}</span>
              </button>

              <button
                type="button"
                onClick={() => openAdminEditor('hero', null)}
                className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-lg bg-white text-[#1B5E20] text-xs font-semibold hover:bg-neutral-100 transition cursor-pointer"
              >
                <Settings2 className="w-3.5 h-3.5" />
                <span>Buka Panel Semua Konten</span>
              </button>

              <button
                type="button"
                onClick={() => void cms.logout()}
                className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        <HeroSection
          siteContent={cms.siteContent}
          onOpenOrderModal={() => setIsOrderModalOpen(true)}
          canEdit={canEdit}
          onEditHero={() => openAdminEditor('hero', null)}
        />
        <PackagesSection
          packages={cms.packages}
          onSelectPackage={handleSelectPackage}
          canEdit={canEdit}
          onAddPackage={() => openAdminEditor('packages', 'new')}
          onEditPackage={(id) => openAdminEditor('packages', id)}
        />
        <MenuSection
          menuItems={cms.menuItems}
          onOrderItem={handleOrderMenu}
          onAddToCart={handleAddToCart}
          canEdit={canEdit}
          onAddMenu={() => openAdminEditor('menu', 'new')}
          onEditMenu={(id) => openAdminEditor('menu', id)}
        />
        <GallerySection
          galleryItems={cms.galleryItems}
          canEdit={canEdit}
          onAddGallery={() => openAdminEditor('gallery', 'new')}
          onEditGallery={(id) => openAdminEditor('gallery', id)}
        />
        <TestimonialsSection
          testimonials={cms.testimonials}
          canEdit={canEdit}
          onAddTestimonial={() => openAdminEditor('testimonials', 'new')}
          onEditTestimonial={(id) => openAdminEditor('testimonials', id)}
        />
        <AboutAndFaqSection
          siteContent={cms.siteContent}
          faqItems={cms.faqItems}
          canEdit={canEdit}
          onEditAbout={() => openAdminEditor('about', null)}
          onAddFaq={() => openAdminEditor('faq', 'new')}
          onEditFaq={(id) => openAdminEditor('faq', id)}
        />
        <ContactSection
          siteContent={cms.siteContent}
          canEdit={canEdit}
          onEditContact={() => openAdminEditor('contact', null)}
        />
      </main>

      <footer className="border-t border-neutral-200/80 dark:border-neutral-800/80 bg-white dark:bg-[#131914] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
          <p>
            &copy; {new Date().getFullYear()}{' '}
            <strong className="text-[#2E7D32] dark:text-[#66BB6A]">Dapur Faizah</strong>. Masakan
            Rumahan Berkualitas &amp; Higienis.
          </p>
          <div className="flex items-center gap-5">
            <a href="#menu" className="hover:text-[#2E7D32] dark:hover:text-[#66BB6A]">
              Menu
            </a>
            <a href="#faq" className="hover:text-[#2E7D32] dark:hover:text-[#66BB6A]">
              FAQ
            </a>
            <a href="#kontak" className="hover:text-[#2E7D32] dark:hover:text-[#66BB6A]">
              Kontak
            </a>
            <button
              type="button"
              onClick={handleOpenAdminTrigger}
              className="inline-flex items-center gap-1 font-semibold text-[#2E7D32] dark:text-[#66BB6A] hover:underline cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{cms.isAdmin ? 'Panel Admin' : 'Login Admin'}</span>
            </button>
          </div>
        </div>
      </footer>

      <FloatingWhatsApp whatsappNumber={cms.siteContent.whatsappNumber} />

      <BottomNavbar
        activeTab={isOrderModalOpen ? 'pesanan' : activeTab}
        onSelectTab={handleBottomNavSelect}
        cartCount={totalCartItems}
      />

      <OrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        packages={cms.packages}
        menuItems={cms.menuItems}
        whatsappNumber={cms.siteContent.whatsappNumber}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onSelectPresetItem={handleSelectPresetItem}
        onClearCart={() => setCartItems([])}
      />

      <AdminLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginCredentials={cms.loginWithCredentials}
        onSetupCredentials={cms.setupAdminCredentials}
        onRefreshStatus={cms.refreshAuthStatus}
        onLogout={cms.logout}
        adminUsername={cms.adminUsername}
        expectedUsername={cms.expectedUsername}
        needsSetup={cms.needsSetup}
        isAdmin={cms.isAdmin}
        authBusy={cms.authBusy}
        authError={cms.authError}
      />

      <AdminDashboardModal
        isOpen={isCmsOpen && cms.isAdmin}
        onClose={() => setIsCmsOpen(false)}
        initialTab={cmsTab}
        initialItemId={cmsItemId}
        siteContent={cms.siteContent}
        packages={cms.packages}
        menuItems={cms.menuItems}
        galleryItems={cms.galleryItems}
        testimonials={cms.testimonials}
        faqItems={cms.faqItems}
        adminUsername={cms.adminUsername}
        onSaveSiteContent={cms.saveSiteContent}
        onSavePackage={cms.savePackage}
        onDeletePackage={cms.deletePackage}
        onSaveMenuItem={cms.saveMenuItem}
        onDeleteMenuItem={cms.deleteMenuItem}
        onSaveGalleryItem={cms.saveGalleryItem}
        onDeleteGalleryItem={cms.deleteGalleryItem}
        onSaveTestimonial={cms.saveTestimonial}
        onDeleteTestimonial={cms.deleteTestimonial}
        onSaveFaq={cms.saveFaq}
        onDeleteFaq={cms.deleteFaq}
        onLogout={async () => {
          setIsCmsOpen(false);
          await cms.logout();
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <DapurFaizahContent />
    </ErrorBoundary>
  );
}
