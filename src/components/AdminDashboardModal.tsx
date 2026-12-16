import React, {useEffect, useState} from 'react';
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  LogOut,
  Plus,
  Save,
  Shield,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  EDITABLE_MENU_CATEGORIES,
  EditableMenuCategory,
  FaqItem,
  FavoritePackage,
  GalleryItem,
  IMAGE_PRESETS,
  MenuItem,
  SiteContentSettings,
  TestimonialItem,
  formatRupiah,
} from '../data/cateringData';

export type AdminTabId =
  | 'hero'
  | 'packages'
  | 'menu'
  | 'gallery'
  | 'testimonials'
  | 'about'
  | 'faq'
  | 'contact';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginCredentials: (username: string, password: string) => Promise<boolean>;
  onSetupCredentials: (username: string, password: string) => Promise<boolean>;
  onRefreshStatus: () => Promise<void>;
  onLogout: () => Promise<void>;
  adminUsername: string | null;
  expectedUsername: string;
  needsSetup: boolean;
  isAdmin: boolean;
  authBusy: boolean;
  authError: string | null;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onLoginCredentials,
  onSetupCredentials,
  onRefreshStatus,
  onLogout,
  adminUsername,
  expectedUsername,
  needsSetup,
  isAdmin,
  authBusy,
  authError,
}) => {
  const [username, setUsername] = useState(expectedUsername || 'admin');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setLocalError(null);
    setPassword('');
    setConfirmPassword('');
    setUsername(expectedUsername || 'admin');
    void onRefreshStatus();
  }, [isOpen, expectedUsername, onRefreshStatus]);

  if (!isOpen) return null;

  const displayedError = localError || authError;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    const cleanUser = username.trim();
    if (!cleanUser || !password) {
      setLocalError('Username dan password wajib diisi.');
      return;
    }

    if (needsSetup) {
      if (password.length < 6) {
        setLocalError('Password minimal 6 karakter.');
        return;
      }
      if (password !== confirmPassword) {
        setLocalError('Konfirmasi password tidak cocok.');
        return;
      }
      const ok = await onSetupCredentials(cleanUser, password);
      if (ok) {
        setPassword('');
        setConfirmPassword('');
      }
      return;
    }

    const ok = await onLoginCredentials(cleanUser, password);
    if (ok) {
      setPassword('');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-800 p-6 sm:p-7 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#2E7D32]/10 dark:bg-[#2E7D32]/25 flex items-center justify-center text-[#2E7D32] dark:text-[#66BB6A]">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="admin-login-title"
                className="font-display text-lg font-bold text-[#212121] dark:text-[#F4F7F4]"
              >
                {needsSetup ? 'Aktivasi Password Admin' : 'Login Admin Dapur Faizah'}
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Kelola menu, paket, galeri, testimoni, &amp; isi halaman
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog login admin"
            className="p-2 rounded-xl text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-6 space-y-4">
          {displayedError && (
            <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 p-3.5 text-xs text-red-700 dark:text-red-300">
              {displayedError}
            </div>
          )}

          {isAdmin && adminUsername ? (
            <div className="space-y-3">
              <div className="rounded-2xl bg-[#2E7D32]/10 dark:bg-[#2E7D32]/20 border border-[#2E7D32]/25 p-4 text-xs sm:text-sm text-[#1B5E20] dark:text-[#A5D6A7]">
                Anda sedang masuk sebagai admin <strong>{adminUsername}</strong>.
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-sm font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar Admin</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {needsSetup && (
                <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-3.5 text-xs text-amber-900 dark:text-amber-200">
                  Password admin belum diatur di server. Buat password admin pertama kali untuk
                  mengaktifkan login username <strong>{expectedUsername}</strong>.
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-username-input"
                  className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5"
                >
                  Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-username-input"
                    type="text"
                    required
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="admin"
                    className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm text-[#212121] dark:text-[#F4F7F4] focus:outline-none focus:border-[#2E7D32]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password-input"
                  className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5"
                >
                  {needsSetup ? 'Password Baru' : 'Password'}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-password-input"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={needsSetup ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={needsSetup ? 'Minimal 6 karakter' : 'Masukkan password admin'}
                    className="w-full min-h-[44px] pl-10 pr-11 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm text-[#212121] dark:text-[#F4F7F4] focus:outline-none focus:border-[#2E7D32]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {needsSetup && (
                <div>
                  <label
                    htmlFor="admin-confirm-password-input"
                    className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5"
                  >
                    Konfirmasi Password Baru
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-confirm-password-input"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ulangi password baru"
                      className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm text-[#212121] dark:text-[#F4F7F4] focus:outline-none focus:border-[#2E7D32]"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>
                  {authBusy
                    ? 'Memverifikasi...'
                    : needsSetup
                      ? 'Simpan Password & Masuk'
                      : 'Masuk Admin'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab: AdminTabId;
  initialItemId?: string | null;
  siteContent: SiteContentSettings;
  packages: FavoritePackage[];
  menuItems: MenuItem[];
  galleryItems: GalleryItem[];
  testimonials: TestimonialItem[];
  faqItems: FaqItem[];
  adminUsername: string | null;
  onSaveSiteContent: (next: SiteContentSettings) => Promise<void>;
  onSavePackage: (pkg: FavoritePackage) => Promise<void>;
  onDeletePackage: (id: string) => Promise<void>;
  onSaveMenuItem: (item: MenuItem) => Promise<void>;
  onDeleteMenuItem: (id: string) => Promise<void>;
  onSaveGalleryItem: (item: GalleryItem) => Promise<void>;
  onDeleteGalleryItem: (id: string) => Promise<void>;
  onSaveTestimonial: (item: TestimonialItem) => Promise<void>;
  onDeleteTestimonial: (id: string) => Promise<void>;
  onSaveFaq: (item: FaqItem) => Promise<void>;
  onDeleteFaq: (id: string) => Promise<void>;
  onLogout: () => Promise<void>;
}

const ImageSelector: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
}> = ({label, value, onChange}) => (
  <div className="space-y-2">
    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
      {label}
    </label>
    <div className="flex flex-col sm:flex-row gap-2">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="/src/assets/images/... atau https://..."
        className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-xs sm:text-sm text-[#212121] dark:text-[#F4F7F4]"
      />
      <select
        aria-label={`Pilih preset gambar untuk ${label}`}
        value={IMAGE_PRESETS.some((p) => p.url === value) ? value : ''}
        onChange={(e) => {
          if (e.target.value) onChange(e.target.value);
        }}
        className="min-h-[42px] px-3 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-xs text-[#212121] dark:text-[#F4F7F4]"
      >
        <option value="">Pilih Preset Foto...</option>
        {IMAGE_PRESETS.map((preset) => (
          <option key={preset.url} value={preset.url}>
            {preset.label}
          </option>
        ))}
      </select>
    </div>
    {value && (
      <div className="w-28 h-20 rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-700">
        <img src={value} alt="Preview" className="w-full h-full object-cover" />
      </div>
    )}
  </div>
);

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  isOpen,
  onClose,
  initialTab,
  initialItemId,
  siteContent,
  packages,
  menuItems,
  galleryItems,
  testimonials,
  faqItems,
  adminUsername,
  onSaveSiteContent,
  onSavePackage,
  onDeletePackage,
  onSaveMenuItem,
  onDeleteMenuItem,
  onSaveGalleryItem,
  onDeleteGalleryItem,
  onSaveTestimonial,
  onDeleteTestimonial,
  onSaveFaq,
  onDeleteFaq,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTabId>(initialTab);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Site Content Draft (Hero, About, Contact)
  const [siteDraft, setSiteDraft] = useState<SiteContentSettings>(siteContent);

  // Package Editor Draft
  const [editingPkg, setEditingPkg] = useState<FavoritePackage | null>(null);
  const [pkgItemsText, setPkgItemsText] = useState('');

  // Menu Editor Draft
  const [editingMenu, setEditingMenu] = useState<MenuItem | null>(null);

  // Gallery Editor Draft
  const [editingGallery, setEditingGallery] = useState<GalleryItem | null>(null);

  // Testimonial Editor Draft
  const [editingTesti, setEditingTesti] = useState<TestimonialItem | null>(null);

  // FAQ Editor Draft
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(initialTab);
    setSiteDraft(siteContent);
    setStatusMsg(null);
    setErrorMsg(null);

    if (initialTab === 'packages' && initialItemId) {
      if (initialItemId === 'new') {
        startNewPackage();
      } else {
        const found = packages.find((p) => p.id === initialItemId);
        if (found) startEditPackage(found);
      }
    } else {
      setEditingPkg(null);
    }

    if (initialTab === 'menu' && initialItemId) {
      if (initialItemId === 'new') {
        startNewMenu();
      } else {
        const found = menuItems.find((m) => m.id === initialItemId);
        if (found) setEditingMenu({...found});
      }
    } else {
      setEditingMenu(null);
    }

    if (initialTab === 'gallery' && initialItemId) {
      if (initialItemId === 'new') {
        startNewGallery();
      } else {
        const found = galleryItems.find((g) => g.id === initialItemId);
        if (found) setEditingGallery({...found});
      }
    } else {
      setEditingGallery(null);
    }

    if (initialTab === 'testimonials' && initialItemId) {
      if (initialItemId === 'new') {
        startNewTestimonial();
      } else {
        const found = testimonials.find((t) => t.id === initialItemId);
        if (found) setEditingTesti({...found});
      }
    } else {
      setEditingTesti(null);
    }

    if (initialTab === 'faq' && initialItemId) {
      if (initialItemId === 'new') {
        startNewFaq();
      } else {
        const found = faqItems.find((f) => f.id === initialItemId);
        if (found) setEditingFaq({...found});
      }
    } else {
      setEditingFaq(null);
    }
  }, [isOpen, initialTab, initialItemId]);

  const showSavedToast = (msg: string) => {
    setErrorMsg(null);
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 3500);
  };

  const runMutation = async (fn: () => Promise<void>, successMessage: string) => {
    setSaving(true);
    setErrorMsg(null);
    try {
      await fn();
      showSavedToast(successMessage);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan perubahan.');
    } finally {
      setSaving(false);
    }
  };

  function startEditPackage(pkg: FavoritePackage) {
    setEditingPkg({...pkg});
    setPkgItemsText(pkg.items.join('\n'));
  }

  function startNewPackage() {
    setEditingPkg({
      id: `pkg-${Date.now()}`,
      name: '',
      subtitle: '',
      price: 25000,
      unit: 'kotak',
      minOrder: 10,
      items: ['Nasi Putih', 'Lauk Utama', 'Sayur Segar', 'Air Mineral'],
      featured: false,
      image: IMAGE_PRESETS[1].url,
      sortOrder: packages.length + 1,
      isPublished: true,
    });
    setPkgItemsText('Nasi Putih\nLauk Utama\nSayur Segar\nAir Mineral');
  }

  function startNewMenu() {
    setEditingMenu({
      id: `menu-${Date.now()}`,
      name: '',
      category: 'Nasi Kotak',
      description: '',
      price: 25000,
      unit: 'kotak',
      minOrder: 10,
      image: IMAGE_PRESETS[1].url,
      popular: false,
      sortOrder: menuItems.length + 1,
      isPublished: true,
    });
  }

  function startNewGallery() {
    setEditingGallery({
      id: `gal-${Date.now()}`,
      title: '',
      category: 'Nasi Kotak',
      caption: '',
      image: IMAGE_PRESETS[1].url,
      aspectClass: 'aspect-[4/3]',
      sortOrder: galleryItems.length + 1,
      isPublished: true,
    });
  }

  function startNewTestimonial() {
    setEditingTesti({
      id: `testi-${Date.now()}`,
      name: '',
      role: '',
      organization: '',
      rating: 5,
      quote: '',
      initials: 'DF',
      orderContext: 'Pesanan Katering',
      sortOrder: testimonials.length + 1,
      isPublished: true,
    });
  }

  function startNewFaq() {
    setEditingFaq({
      id: `faq-${Date.now()}`,
      question: '',
      answer: '',
      sortOrder: faqItems.length + 1,
      isPublished: true,
    });
  }

  if (!isOpen) return null;

  const tabs: {id: AdminTabId; label: string}[] = [
    {id: 'hero', label: 'Beranda & Hero'},
    {id: 'packages', label: 'Paket Favorit'},
    {id: 'menu', label: 'Menu Katering'},
    {id: 'gallery', label: 'Galeri'},
    {id: 'testimonials', label: 'Testimoni'},
    {id: 'about', label: 'Tentang Kami'},
    {id: 'faq', label: 'FAQ'},
    {id: 'contact', label: 'Kontak & Peta'},
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cms-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-2 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[92vh] flex flex-col rounded-3xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-800 shadow-2xl overflow-hidden"
      >
        {/* Top Modal Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-4 bg-[#FAFAFA] dark:bg-[#131914]">
          <div>
            <h2
              id="cms-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-[#212121] dark:text-[#F4F7F4]"
            >
              Panel Admin — Kelola Semua Isi Halaman
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Masuk sebagai: <strong>{adminUsername || 'admin'}</strong>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onLogout}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel admin"
              className="w-10 h-10 rounded-xl flex items-center justify-center text-neutral-500 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-neutral-200 dark:border-neutral-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-white dark:bg-[#171F19]">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2E7D32] text-white'
                    : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Status / Error Feedback */}
        {(statusMsg || errorMsg) && (
          <div className="px-5 sm:px-7 pt-3">
            {statusMsg && (
              <div className="rounded-xl bg-[#2E7D32]/10 dark:bg-[#2E7D32]/25 border border-[#2E7D32]/30 px-4 py-2.5 text-xs sm:text-sm font-medium text-[#1B5E20] dark:text-[#A5D6A7] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}
            {errorMsg && (
              <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
                {errorMsg}
              </div>
            )}
          </div>
        )}

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
          {/* 1. HERO & TRUST */}
          {activeTab === 'hero' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runMutation(
                  () => onSaveSiteContent(siteDraft),
                  'Konten Beranda & Hero berhasil disimpan!',
                );
              }}
              className="space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5">Tagline Atas Hero</label>
                  <input
                    type="text"
                    required
                    value={siteDraft.brandTagline}
                    onChange={(e) => setSiteDraft({...siteDraft, brandTagline: e.target.value})}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5">Judul Besar Hero</label>
                  <input
                    type="text"
                    required
                    value={siteDraft.heroTitle}
                    onChange={(e) => setSiteDraft({...siteDraft, heroTitle: e.target.value})}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5">Subjudul Hero</label>
                  <textarea
                    rows={3}
                    required
                    value={siteDraft.heroSubtitle}
                    onChange={(e) => setSiteDraft({...siteDraft, heroSubtitle: e.target.value})}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Teks Tombol Utama</label>
                  <input
                    type="text"
                    required
                    value={siteDraft.heroPrimaryCta}
                    onChange={(e) => setSiteDraft({...siteDraft, heroPrimaryCta: e.target.value})}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Teks Tombol Sekunder</label>
                  <input
                    type="text"
                    required
                    value={siteDraft.heroSecondaryCta}
                    onChange={(e) => setSiteDraft({...siteDraft, heroSecondaryCta: e.target.value})}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <ImageSelector
                    label="Foto Utama Hero"
                    value={siteDraft.heroImage}
                    onChange={(url) => setSiteDraft({...siteDraft, heroImage: url})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Label Keterangan Foto Hero</label>
                  <input
                    type="text"
                    value={siteDraft.heroBannerEyebrow}
                    onChange={(e) => setSiteDraft({...siteDraft, heroBannerEyebrow: e.target.value})}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Keterangan Foto Hero</label>
                  <input
                    type="text"
                    value={siteDraft.heroBannerCaption}
                    onChange={(e) => setSiteDraft({...siteDraft, heroBannerCaption: e.target.value})}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800">
                <h3 className="font-display text-sm font-bold mb-3">
                  4 Indikator Keunggulan (Halal, Higienis, dll.)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {siteDraft.trustItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-2"
                    >
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) => {
                          const next = [...siteDraft.trustItems];
                          next[idx] = {...next[idx], label: e.target.value};
                          setSiteDraft({...siteDraft, trustItems: next});
                        }}
                        placeholder="Judul indikator"
                        className="w-full px-3 py-1.5 rounded-lg bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-xs font-semibold"
                      />
                      <input
                        type="text"
                        value={item.detail}
                        onChange={(e) => {
                          const next = [...siteDraft.trustItems];
                          next[idx] = {...next[idx], detail: e.target.value};
                          setSiteDraft({...siteDraft, trustItems: next});
                        }}
                        placeholder="Penjelasan singkat"
                        className="w-full px-3 py-1.5 rounded-lg bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan Beranda'}</span>
              </button>
            </form>
          )}

          {/* 2. PAKET FAVORIT */}
          {activeTab === 'packages' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-base font-bold">
                  Daftar Paket Favorit ({packages.length})
                </h3>
                <button
                  type="button"
                  onClick={startNewPackage}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Paket Baru</span>
                </button>
              </div>

              {editingPkg && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const parsedItems = pkgItemsText
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean);
                    void runMutation(async () => {
                      await onSavePackage({...editingPkg, items: parsedItems});
                      setEditingPkg(null);
                    }, 'Paket Favorit berhasil disimpan!');
                  }}
                  className="p-5 rounded-2xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-[#2E7D32]/40 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-sm font-bold text-[#2E7D32] dark:text-[#66BB6A]">
                      {packages.some((p) => p.id === editingPkg.id) ? 'Edit Paket' : 'Tambah Paket Baru'}
                    </h4>
                    <button
                      type="button"
                      onClick={() => setEditingPkg(null)}
                      className="text-xs text-neutral-500 hover:underline cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Nama Paket</label>
                      <input
                        type="text"
                        required
                        value={editingPkg.name}
                        onChange={(e) => setEditingPkg({...editingPkg, name: e.target.value})}
                        className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Harga (Rp)</label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={editingPkg.price}
                        onChange={(e) =>
                          setEditingPkg({...editingPkg, price: Number(e.target.value) || 0})
                        }
                        className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Satuan (kotak/porsi/tampah)</label>
                      <input
                        type="text"
                        required
                        value={editingPkg.unit}
                        onChange={(e) => setEditingPkg({...editingPkg, unit: e.target.value})}
                        className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Minimal Order</label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={editingPkg.minOrder}
                        onChange={(e) =>
                          setEditingPkg({...editingPkg, minOrder: Number(e.target.value) || 1})
                        }
                        className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold mb-1">Deskripsi Singkat</label>
                      <input
                        type="text"
                        required
                        value={editingPkg.subtitle}
                        onChange={(e) => setEditingPkg({...editingPkg, subtitle: e.target.value})}
                        className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold mb-1">
                        Daftar Isi Paket (1 baris = 1 item)
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={pkgItemsText}
                        onChange={(e) => setPkgItemsText(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <ImageSelector
                        label="Foto Paket"
                        value={editingPkg.image}
                        onChange={(url) => setEditingPkg({...editingPkg, image: url})}
                      />
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!editingPkg.featured}
                        onChange={(e) => setEditingPkg({...editingPkg, featured: e.target.checked})}
                        className="w-4 h-4 accent-[#2E7D32]"
                      />
                      <span>Tandai sebagai Paket Terlaris</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingPkg.isPublished ?? true}
                        onChange={(e) =>
                          setEditingPkg({...editingPkg, isPublished: e.target.checked})
                        }
                        className="w-4 h-4 accent-[#2E7D32]"
                      />
                      <span>Tampilkan di halaman publik</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Menyimpan...' : 'Simpan Paket'}</span>
                  </button>
                </form>
              )}

              <div className="divide-y divide-neutral-200 dark:divide-neutral-800 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                {packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="p-4 flex items-center justify-between gap-4 hover:bg-neutral-50 dark:hover:bg-neutral-900/40"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={pkg.image}
                        alt={pkg.name}
                        className="w-12 h-12 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold truncate">
                          {pkg.name}
                          {pkg.isPublished === false && (
                            <span className="ml-2 text-xs font-normal text-amber-600">(Tersembunyi)</span>
                          )}
                        </p>
                        <p className="text-xs text-neutral-500 tabular-nums">
                          {formatRupiah(pkg.price)} / {pkg.unit} · Min. {pkg.minOrder}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditPackage(pkg)}
                        className="min-h-[36px] px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-semibold hover:border-[#2E7D32] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void runMutation(() => onDeletePackage(pkg.id), 'Paket berhasil dihapus.')
                        }
                        aria-label={`Hapus ${pkg.name}`}
                        className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. MENU KATERING */}
          {activeTab === 'menu' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-base font-bold">
                  Daftar Menu Katering ({menuItems.length})
                </h3>
                <button
                  type="button"
                  onClick={startNewMenu}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Menu Baru</span>
                </button>
              </div>

              {editingMenu && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void runMutation(async () => {
                      await onSaveMenuItem(editingMenu);
                      setEditingMenu(null);
                    }, 'Menu katering berhasil disimpan!');
                  }}
                  className="p-5 rounded-2xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-[#2E7D32]/40 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-sm font-bold text-[#2E7D32] dark:text-[#66BB6A]">
                      {menuItems.some((m) => m.id === editingMenu.id)
                        ? 'Edit Menu'
                        : 'Tambah Menu Baru'}
                    </h4>
                    <button
                      type="button"
                      onClick={() => setEditingMenu(null)}
                      className="text-xs text-neutral-500 hover:underline cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Nama Menu</label>
                      <input
                        type="text"
                        required
                        value={editingMenu.name}
                        onChange={(e) => setEditingMenu({...editingMenu, name: e.target.value})}
                        className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Kategori</label>
                      <select
                        value={editingMenu.category}
                        onChange={(e) =>
                          setEditingMenu({
                            ...editingMenu,
                            category: e.target.value as EditableMenuCategory,
                          })
                        }
                        className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                      >
                        {EDITABLE_MENU_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Harga (Rp)</label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={editingMenu.price}
                        onChange={(e) =>
                          setEditingMenu({...editingMenu, price: Number(e.target.value) || 0})
                        }
                        className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-semibold mb-1">Satuan</label>
                        <input
                          type="text"
                          required
                          value={editingMenu.unit}
                          onChange={(e) => setEditingMenu({...editingMenu, unit: e.target.value})}
                          className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Min. Order</label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={editingMenu.minOrder}
                          onChange={(e) =>
                            setEditingMenu({...editingMenu, minOrder: Number(e.target.value) || 1})
                          }
                          className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold mb-1">Deskripsi Menu</label>
                      <textarea
                        rows={2}
                        required
                        value={editingMenu.description}
                        onChange={(e) =>
                          setEditingMenu({...editingMenu, description: e.target.value})
                        }
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <ImageSelector
                        label="Foto Menu"
                        value={editingMenu.image}
                        onChange={(url) => setEditingMenu({...editingMenu, image: url})}
                      />
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!editingMenu.popular}
                        onChange={(e) => setEditingMenu({...editingMenu, popular: e.target.checked})}
                        className="w-4 h-4 accent-[#2E7D32]"
                      />
                      <span>Tandai sebagai Menu Favorit</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingMenu.isPublished ?? true}
                        onChange={(e) =>
                          setEditingMenu({...editingMenu, isPublished: e.target.checked})
                        }
                        className="w-4 h-4 accent-[#2E7D32]"
                      />
                      <span>Tampilkan di halaman publik</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Menyimpan...' : 'Simpan Menu'}</span>
                  </button>
                </form>
              )}

              <div className="divide-y divide-neutral-200 dark:divide-neutral-800 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                {menuItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 flex items-center justify-between gap-4 hover:bg-neutral-50 dark:hover:bg-neutral-900/40"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-12 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold truncate">
                          {item.name}
                          {item.isPublished === false && (
                            <span className="ml-2 text-xs font-normal text-amber-600">(Tersembunyi)</span>
                          )}
                        </p>
                        <p className="text-xs text-neutral-500 tabular-nums">
                          {item.category} · {formatRupiah(item.price)} / {item.unit}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingMenu({...item})}
                        className="min-h-[36px] px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-semibold hover:border-[#2E7D32] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void runMutation(() => onDeleteMenuItem(item.id), 'Menu berhasil dihapus.')
                        }
                        aria-label={`Hapus ${item.name}`}
                        className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. GALERI */}
          {activeTab === 'gallery' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-base font-bold">
                  Foto Galeri ({galleryItems.length})
                </h3>
                <button
                  type="button"
                  onClick={startNewGallery}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Foto Galeri</span>
                </button>
              </div>

              {editingGallery && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void runMutation(async () => {
                      await onSaveGalleryItem(editingGallery);
                      setEditingGallery(null);
                    }, 'Foto galeri berhasil disimpan!');
                  }}
                  className="p-5 rounded-2xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-[#2E7D32]/40 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-sm font-bold text-[#2E7D32] dark:text-[#66BB6A]">
                      {galleryItems.some((g) => g.id === editingGallery.id)
                        ? 'Edit Foto Galeri'
                        : 'Tambah Foto Galeri'}
                    </h4>
                    <button
                      type="button"
                      onClick={() => setEditingGallery(null)}
                      className="text-xs text-neutral-500 hover:underline cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Judul Foto</label>
                      <input
                        type="text"
                        required
                        value={editingGallery.title}
                        onChange={(e) =>
                          setEditingGallery({...editingGallery, title: e.target.value})
                        }
                        className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Kategori</label>
                      <input
                        type="text"
                        required
                        value={editingGallery.category}
                        onChange={(e) =>
                          setEditingGallery({...editingGallery, category: e.target.value})
                        }
                        placeholder="Nasi Kotak / Snack Box / Tumpeng / Proses Produksi"
                        className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold mb-1">Keterangan (Caption)</label>
                      <textarea
                        rows={2}
                        required
                        value={editingGallery.caption}
                        onChange={(e) =>
                          setEditingGallery({...editingGallery, caption: e.target.value})
                        }
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Rasio Masonry</label>
                      <select
                        value={editingGallery.aspectClass}
                        onChange={(e) =>
                          setEditingGallery({...editingGallery, aspectClass: e.target.value})
                        }
                        className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                      >
                        <option value="aspect-[4/3]">Landscape (4:3)</option>
                        <option value="aspect-square">Persegi (1:1)</option>
                        <option value="aspect-[16/10]">Wide (16:10)</option>
                        <option value="aspect-[4/5]">Portrait (4:5)</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <ImageSelector
                        label="Gambar Galeri"
                        value={editingGallery.image}
                        onChange={(url) => setEditingGallery({...editingGallery, image: url})}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Menyimpan...' : 'Simpan Foto'}</span>
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {galleryItems.map((g) => (
                  <div
                    key={g.id}
                    className="p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={g.image}
                        alt={g.title}
                        className="w-12 h-12 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold truncate">{g.title}</p>
                        <p className="text-xs text-neutral-500 truncate">{g.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingGallery({...g})}
                        className="px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-semibold hover:border-[#2E7D32] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void runMutation(
                            () => onDeleteGalleryItem(g.id),
                            'Foto galeri berhasil dihapus.',
                          )
                        }
                        aria-label={`Hapus ${g.title}`}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. TESTIMONI */}
          {activeTab === 'testimonials' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-base font-bold">
                  Daftar Testimoni ({testimonials.length})
                </h3>
                <button
                  type="button"
                  onClick={startNewTestimonial}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Testimoni</span>
                </button>
              </div>

              {editingTesti && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void runMutation(async () => {
                      await onSaveTestimonial(editingTesti);
                      setEditingTesti(null);
                    }, 'Testimoni berhasil disimpan!');
                  }}
                  className="p-5 rounded-2xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-[#2E7D32]/40 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-sm font-bold text-[#2E7D32] dark:text-[#66BB6A]">
                      {testimonials.some((t) => t.id === editingTesti.id)
                        ? 'Edit Testimoni'
                        : 'Tambah Testimoni Baru'}
                    </h4>
                    <button
                      type="button"
                      onClick={() => setEditingTesti(null)}
                      className="text-xs text-neutral-500 hover:underline cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Nama Pelanggan</label>
                      <input
                        type="text"
                        required
                        value={editingTesti.name}
                        onChange={(e) => setEditingTesti({...editingTesti, name: e.target.value})}
                        className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Jabatan / Peran</label>
                      <input
                        type="text"
                        required
                        value={editingTesti.role}
                        onChange={(e) => setEditingTesti({...editingTesti, role: e.target.value})}
                        className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Instansi / Acara</label>
                      <input
                        type="text"
                        required
                        value={editingTesti.organization}
                        onChange={(e) =>
                          setEditingTesti({...editingTesti, organization: e.target.value})
                        }
                        className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-semibold mb-1">Rating (1–5)</label>
                        <input
                          type="number"
                          min={1}
                          max={5}
                          required
                          value={editingTesti.rating}
                          onChange={(e) =>
                            setEditingTesti({...editingTesti, rating: Number(e.target.value) || 5})
                          }
                          className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Konteks Pesanan</label>
                        <input
                          type="text"
                          required
                          value={editingTesti.orderContext}
                          onChange={(e) =>
                            setEditingTesti({...editingTesti, orderContext: e.target.value})
                          }
                          className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold mb-1">Isi Testimoni</label>
                      <textarea
                        rows={3}
                        required
                        value={editingTesti.quote}
                        onChange={(e) => setEditingTesti({...editingTesti, quote: e.target.value})}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Menyimpan...' : 'Simpan Testimoni'}</span>
                  </button>
                </form>
              )}

              <div className="divide-y divide-neutral-200 dark:divide-neutral-800 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                {testimonials.map((t) => (
                  <div key={t.id} className="p-4 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold">
                        {t.name} · <span className="font-normal text-neutral-500">{t.organization}</span>
                      </p>
                      <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300 line-clamp-2">
                        &ldquo;{t.quote}&rdquo;
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingTesti({...t})}
                        className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-semibold hover:border-[#2E7D32] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void runMutation(
                            () => onDeleteTestimonial(t.id),
                            'Testimoni berhasil dihapus.',
                          )
                        }
                        aria-label={`Hapus testimoni ${t.name}`}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. TENTANG KAMI */}
          {activeTab === 'about' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runMutation(
                  () => onSaveSiteContent(siteDraft),
                  'Profil Tentang Kami berhasil disimpan!',
                );
              }}
              className="space-y-5"
            >
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Judul Kecil (Eyebrow)</label>
                  <input
                    type="text"
                    required
                    value={siteDraft.aboutEyebrow}
                    onChange={(e) => setSiteDraft({...siteDraft, aboutEyebrow: e.target.value})}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Judul Tentang Kami</label>
                  <input
                    type="text"
                    required
                    value={siteDraft.aboutTitle}
                    onChange={(e) => setSiteDraft({...siteDraft, aboutTitle: e.target.value})}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Sejarah &amp; Deskripsi Dapur Faizah</label>
                  <textarea
                    rows={4}
                    required
                    value={siteDraft.aboutDescription}
                    onChange={(e) => setSiteDraft({...siteDraft, aboutDescription: e.target.value})}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
                <ImageSelector
                  label="Foto Dapur Higienis"
                  value={siteDraft.aboutImage}
                  onChange={(url) => setSiteDraft({...siteDraft, aboutImage: url})}
                />
              </div>

              <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800">
                <h3 className="font-display text-sm font-bold mb-3">4 Pilar Komitmen &amp; Kebersihan</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {siteDraft.aboutPillars.map((pillar, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-2"
                    >
                      <input
                        type="text"
                        value={pillar.title}
                        onChange={(e) => {
                          const next = [...siteDraft.aboutPillars];
                          next[idx] = {...next[idx], title: e.target.value};
                          setSiteDraft({...siteDraft, aboutPillars: next});
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-xs font-semibold"
                      />
                      <textarea
                        rows={2}
                        value={pillar.description}
                        onChange={(e) => {
                          const next = [...siteDraft.aboutPillars];
                          next[idx] = {...next[idx], description: e.target.value};
                          setSiteDraft({...siteDraft, aboutPillars: next});
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Menyimpan...' : 'Simpan Tentang Kami'}</span>
              </button>
            </form>
          )}

          {/* 7. FAQ */}
          {activeTab === 'faq' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-base font-bold">
                  Daftar Pertanyaan FAQ ({faqItems.length})
                </h3>
                <button
                  type="button"
                  onClick={startNewFaq}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah FAQ</span>
                </button>
              </div>

              {editingFaq && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void runMutation(async () => {
                      await onSaveFaq(editingFaq);
                      setEditingFaq(null);
                    }, 'FAQ berhasil disimpan!');
                  }}
                  className="p-5 rounded-2xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-[#2E7D32]/40 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-sm font-bold text-[#2E7D32] dark:text-[#66BB6A]">
                      {faqItems.some((f) => f.id === editingFaq.id) ? 'Edit FAQ' : 'Tambah FAQ Baru'}
                    </h4>
                    <button
                      type="button"
                      onClick={() => setEditingFaq(null)}
                      className="text-xs text-neutral-500 hover:underline cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">Pertanyaan</label>
                    <input
                      type="text"
                      required
                      value={editingFaq.question}
                      onChange={(e) => setEditingFaq({...editingFaq, question: e.target.value})}
                      className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Jawaban</label>
                    <textarea
                      rows={3}
                      required
                      value={editingFaq.answer}
                      onChange={(e) => setEditingFaq({...editingFaq, answer: e.target.value})}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#171F19] border border-neutral-200 dark:border-neutral-700 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Menyimpan...' : 'Simpan FAQ'}</span>
                  </button>
                </form>
              )}

              <div className="divide-y divide-neutral-200 dark:divide-neutral-800 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                {faqItems.map((faq) => (
                  <div key={faq.id} className="p-4 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold">{faq.question}</p>
                      <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300 line-clamp-2">
                        {faq.answer}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingFaq({...faq})}
                        className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-semibold hover:border-[#2E7D32] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void runMutation(() => onDeleteFaq(faq.id), 'FAQ berhasil dihapus.')
                        }
                        aria-label={`Hapus FAQ ${faq.question}`}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. KONTAK & SOSMED */}
          {activeTab === 'contact' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runMutation(
                  () => onSaveSiteContent(siteDraft),
                  'Informasi Kontak & Peta berhasil disimpan!',
                );
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5">Judul Bagian Kontak</label>
                  <input
                    type="text"
                    required
                    value={siteDraft.contactTitle}
                    onChange={(e) => setSiteDraft({...siteDraft, contactTitle: e.target.value})}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5">Subjudul Kontak</label>
                  <textarea
                    rows={2}
                    required
                    value={siteDraft.contactSubtitle}
                    onChange={(e) => setSiteDraft({...siteDraft, contactSubtitle: e.target.value})}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5">Alamat Lengkap Dapur</label>
                  <input
                    type="text"
                    required
                    value={siteDraft.address}
                    onChange={(e) => setSiteDraft({...siteDraft, address: e.target.value})}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Jam Operasional</label>
                  <input
                    type="text"
                    required
                    value={siteDraft.operatingHours}
                    onChange={(e) => setSiteDraft({...siteDraft, operatingHours: e.target.value})}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Email Resmi</label>
                  <input
                    type="email"
                    required
                    value={siteDraft.contactEmail}
                    onChange={(e) => setSiteDraft({...siteDraft, contactEmail: e.target.value})}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Nomor WhatsApp (Format 628xxx)
                  </label>
                  <input
                    type="text"
                    required
                    value={siteDraft.whatsappNumber}
                    onChange={(e) =>
                      setSiteDraft({
                        ...siteDraft,
                        whatsappNumber: e.target.value.replace(/[^0-9]/g, ''),
                      })
                    }
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Tampilan Nomor WA</label>
                  <input
                    type="text"
                    required
                    value={siteDraft.whatsappDisplay}
                    onChange={(e) => setSiteDraft({...siteDraft, whatsappDisplay: e.target.value})}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Link Instagram</label>
                  <input
                    type="text"
                    value={siteDraft.instagramUrl}
                    onChange={(e) => setSiteDraft({...siteDraft, instagramUrl: e.target.value})}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Link Facebook</label>
                  <input
                    type="text"
                    value={siteDraft.facebookUrl}
                    onChange={(e) => setSiteDraft({...siteDraft, facebookUrl: e.target.value})}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Link TikTok</label>
                  <input
                    type="text"
                    value={siteDraft.tiktokUrl}
                    onChange={(e) => setSiteDraft({...siteDraft, tiktokUrl: e.target.value})}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Kata Kunci Google Maps</label>
                  <input
                    type="text"
                    required
                    value={siteDraft.mapsQuery}
                    onChange={(e) => setSiteDraft({...siteDraft, mapsQuery: e.target.value})}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Menyimpan...' : 'Simpan Kontak & Peta'}</span>
              </button>
            </form>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 sm:px-7 py-3.5 border-t border-neutral-200 dark:border-neutral-800 bg-[#FAFAFA] dark:bg-[#131914] flex items-center justify-between text-xs text-neutral-500">
          <span className="inline-flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-[#2E7D32]" />
            Perubahan tersimpan otomatis untuk seluruh pengunjung.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] px-4 py-1.5 rounded-xl bg-neutral-200/80 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 font-semibold cursor-pointer"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
