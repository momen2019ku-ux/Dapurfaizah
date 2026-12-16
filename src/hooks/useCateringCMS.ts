import {useCallback, useEffect, useState} from 'react';
import {
  DEFAULT_SITE_CONTENT,
  FAQ_ITEMS,
  FAVORITE_PACKAGES,
  FaqItem,
  FavoritePackage,
  GALLERY_ITEMS,
  GalleryItem,
  MENU_ITEMS,
  MenuItem,
  SiteContentSettings,
  TESTIMONIALS,
  TestimonialItem,
} from '../data/cateringData';

interface ServerCmsResponse {
  siteContent: Partial<SiteContentSettings> | null;
  packages: FavoritePackage[] | null;
  menuItems: MenuItem[] | null;
  galleryItems: GalleryItem[] | null;
  testimonials: TestimonialItem[] | null;
  faqItems: FaqItem[] | null;
}

interface AdminStatusResponse {
  needsSetup: boolean;
  expectedUsername: string;
  authenticated: boolean;
  username: string | null;
}

function makeSafeId(prefix: string, rawId?: string): string {
  const candidate = (rawId || `${prefix}-${Date.now()}`)
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
  return candidate || `${prefix}-${Date.now()}`;
}

export function useCateringCMS() {
  // Auth token is kept strictly in React memory (never persisted to localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string | null>(null);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [expectedUsername, setExpectedUsername] = useState('admin');
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [siteContent, setSiteContent] = useState<SiteContentSettings>(DEFAULT_SITE_CONTENT);
  const [packages, setPackages] = useState<FavoritePackage[]>(FAVORITE_PACKAGES);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(GALLERY_ITEMS);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(TESTIMONIALS);
  const [faqItems, setFaqItems] = useState<FaqItem[]>(FAQ_ITEMS);

  const [seededState, setSeededState] = useState({
    packages: false,
    menuItems: false,
    galleryItems: false,
    testimonials: false,
    faqItems: false,
  });

  const isAdmin = Boolean(authToken && adminUsername);

  const refreshAuthStatus = useCallback(async () => {
    try {
      const headers: Record<string, string> = {};
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }
      const res = await fetch('/api/admin/status', {headers});
      if (!res.ok) return;
      const data = (await res.json()) as AdminStatusResponse;
      setNeedsSetup(Boolean(data.needsSetup));
      if (data.expectedUsername) {
        setExpectedUsername(data.expectedUsername);
      }
      if (!data.authenticated && authToken) {
        setAuthToken(null);
        setAdminUsername(null);
      }
    } catch {
      // Ignore transient network errors on status check
    } finally {
      setAuthReady(true);
    }
  }, [authToken]);

  const loadCmsData = useCallback(async () => {
    try {
      const res = await fetch('/api/cms');
      if (!res.ok) return;
      const data = (await res.json()) as ServerCmsResponse;

      if (data.siteContent) {
        setSiteContent({
          ...DEFAULT_SITE_CONTENT,
          ...data.siteContent,
          trustItems:
            Array.isArray(data.siteContent.trustItems) && data.siteContent.trustItems.length > 0
              ? data.siteContent.trustItems
              : DEFAULT_SITE_CONTENT.trustItems,
          aboutPillars:
            Array.isArray(data.siteContent.aboutPillars) && data.siteContent.aboutPillars.length > 0
              ? data.siteContent.aboutPillars
              : DEFAULT_SITE_CONTENT.aboutPillars,
        });
      }

      if (Array.isArray(data.packages)) {
        setPackages(data.packages);
        setSeededState((s) => ({...s, packages: true}));
      }
      if (Array.isArray(data.menuItems)) {
        setMenuItems(data.menuItems);
        setSeededState((s) => ({...s, menuItems: true}));
      }
      if (Array.isArray(data.galleryItems)) {
        setGalleryItems(data.galleryItems);
        setSeededState((s) => ({...s, galleryItems: true}));
      }
      if (Array.isArray(data.testimonials)) {
        setTestimonials(data.testimonials);
        setSeededState((s) => ({...s, testimonials: true}));
      }
      if (Array.isArray(data.faqItems)) {
        setFaqItems(data.faqItems);
        setSeededState((s) => ({...s, faqItems: true}));
      }
    } catch {
      // Fall back gracefully to bundled default catering content
    }
  }, []);

  useEffect(() => {
    void refreshAuthStatus();
    void loadCmsData();
  }, [loadCmsData, refreshAuthStatus]);

  const loginWithCredentials = useCallback(async (username: string, password: string) => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({username: username.trim(), password}),
      });
      const data = (await res.json()) as {
        token?: string;
        username?: string;
        error?: string;
        needsSetup?: boolean;
      };
      if (!res.ok || !data.token) {
        if (data.needsSetup) {
          setNeedsSetup(true);
        }
        setAuthError(data.error || 'Username atau password salah.');
        return false;
      }
      setAuthToken(data.token);
      setAdminUsername(data.username || username.trim());
      setNeedsSetup(false);
      return true;
    } catch {
      setAuthError('Gagal terhubung ke server. Coba lagi beberapa saat.');
      return false;
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const setupAdminCredentials = useCallback(async (username: string, password: string) => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({username: username.trim(), password}),
      });
      const data = (await res.json()) as {token?: string; username?: string; error?: string};
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Gagal menyimpan password admin.');
        return false;
      }
      setAuthToken(data.token);
      setAdminUsername(data.username || username.trim());
      setNeedsSetup(false);
      return true;
    } catch {
      setAuthError('Gagal terhubung ke server. Coba lagi beberapa saat.');
      return false;
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const logout = useCallback(async () => {
    const token = authToken;
    setAuthToken(null);
    setAdminUsername(null);
    setAuthError(null);
    if (token) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: {Authorization: `Bearer ${token}`},
        });
      } catch {
        // Ignore network error during logout
      }
    }
  }, [authToken]);

  const authorizedFetch = useCallback(
    async (url: string, init: RequestInit) => {
      if (!authToken) {
        throw new Error('Harus login sebagai admin.');
      }
      const res = await fetch(url, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
          ...(init.headers || {}),
        },
      });
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (res.status === 401) {
        setAuthToken(null);
        setAdminUsername(null);
        throw new Error(
          (typeof data.error === 'string' && data.error) ||
            'Sesi admin berakhir. Silakan login kembali.',
        );
      }
      if (!res.ok) {
        throw new Error(
          (typeof data.error === 'string' && data.error) || 'Gagal menyimpan perubahan ke server.',
        );
      }
      return data;
    },
    [authToken],
  );

  const seedSectionIfNeeded = useCallback(
    async (
      section: 'packages' | 'menuItems' | 'galleryItems' | 'testimonials' | 'faqItems',
    ) => {
      if (seededState[section]) return;
      const defaultsMap = {
        packages: FAVORITE_PACKAGES,
        menuItems: MENU_ITEMS,
        galleryItems: GALLERY_ITEMS,
        testimonials: TESTIMONIALS,
        faqItems: FAQ_ITEMS,
      };
      await authorizedFetch(`/api/cms/seed/${section}`, {
        method: 'POST',
        body: JSON.stringify({items: defaultsMap[section]}),
      });
      setSeededState((s) => ({...s, [section]: true}));
    },
    [authorizedFetch, seededState],
  );

  const saveSiteContent = useCallback(
    async (next: SiteContentSettings) => {
      const data = await authorizedFetch('/api/cms/site-content', {
        method: 'PUT',
        body: JSON.stringify(next),
      });
      if (data.siteContent && typeof data.siteContent === 'object') {
        setSiteContent({
          ...DEFAULT_SITE_CONTENT,
          ...(data.siteContent as Partial<SiteContentSettings>),
        });
      }
    },
    [authorizedFetch],
  );

  const savePackage = useCallback(
    async (pkg: FavoritePackage) => {
      await seedSectionIfNeeded('packages');
      const id = makeSafeId('pkg', pkg.id);
      const data = await authorizedFetch(`/api/cms/packages/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(pkg),
      });
      if (Array.isArray(data.items)) {
        setPackages(data.items as FavoritePackage[]);
      }
    },
    [authorizedFetch, seedSectionIfNeeded],
  );

  const deletePackage = useCallback(
    async (id: string) => {
      await seedSectionIfNeeded('packages');
      const data = await authorizedFetch(`/api/cms/packages/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (Array.isArray(data.items)) {
        setPackages(data.items as FavoritePackage[]);
      }
    },
    [authorizedFetch, seedSectionIfNeeded],
  );

  const saveMenuItem = useCallback(
    async (item: MenuItem) => {
      await seedSectionIfNeeded('menuItems');
      const id = makeSafeId('menu', item.id);
      const data = await authorizedFetch(`/api/cms/menuItems/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(item),
      });
      if (Array.isArray(data.items)) {
        setMenuItems(data.items as MenuItem[]);
      }
    },
    [authorizedFetch, seedSectionIfNeeded],
  );

  const deleteMenuItem = useCallback(
    async (id: string) => {
      await seedSectionIfNeeded('menuItems');
      const data = await authorizedFetch(`/api/cms/menuItems/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (Array.isArray(data.items)) {
        setMenuItems(data.items as MenuItem[]);
      }
    },
    [authorizedFetch, seedSectionIfNeeded],
  );

  const saveGalleryItem = useCallback(
    async (item: GalleryItem) => {
      await seedSectionIfNeeded('galleryItems');
      const id = makeSafeId('gal', item.id);
      const data = await authorizedFetch(`/api/cms/galleryItems/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(item),
      });
      if (Array.isArray(data.items)) {
        setGalleryItems(data.items as GalleryItem[]);
      }
    },
    [authorizedFetch, seedSectionIfNeeded],
  );

  const deleteGalleryItem = useCallback(
    async (id: string) => {
      await seedSectionIfNeeded('galleryItems');
      const data = await authorizedFetch(`/api/cms/galleryItems/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (Array.isArray(data.items)) {
        setGalleryItems(data.items as GalleryItem[]);
      }
    },
    [authorizedFetch, seedSectionIfNeeded],
  );

  const saveTestimonial = useCallback(
    async (item: TestimonialItem) => {
      await seedSectionIfNeeded('testimonials');
      const id = makeSafeId('testi', item.id);
      const data = await authorizedFetch(`/api/cms/testimonials/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(item),
      });
      if (Array.isArray(data.items)) {
        setTestimonials(data.items as TestimonialItem[]);
      }
    },
    [authorizedFetch, seedSectionIfNeeded],
  );

  const deleteTestimonial = useCallback(
    async (id: string) => {
      await seedSectionIfNeeded('testimonials');
      const data = await authorizedFetch(`/api/cms/testimonials/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (Array.isArray(data.items)) {
        setTestimonials(data.items as TestimonialItem[]);
      }
    },
    [authorizedFetch, seedSectionIfNeeded],
  );

  const saveFaq = useCallback(
    async (item: FaqItem) => {
      await seedSectionIfNeeded('faqItems');
      const id = makeSafeId('faq', item.id);
      const data = await authorizedFetch(`/api/cms/faqItems/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(item),
      });
      if (Array.isArray(data.items)) {
        setFaqItems(data.items as FaqItem[]);
      }
    },
    [authorizedFetch, seedSectionIfNeeded],
  );

  const deleteFaq = useCallback(
    async (id: string) => {
      await seedSectionIfNeeded('faqItems');
      const data = await authorizedFetch(`/api/cms/faqItems/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (Array.isArray(data.items)) {
        setFaqItems(data.items as FaqItem[]);
      }
    },
    [authorizedFetch, seedSectionIfNeeded],
  );

  return {
    adminUsername,
    authReady,
    authBusy,
    authError,
    needsSetup,
    expectedUsername,
    isAdmin,
    refreshAuthStatus,
    loginWithCredentials,
    setupAdminCredentials,
    logout,
    siteContent,
    packages,
    menuItems,
    galleryItems,
    testimonials,
    faqItems,
    saveSiteContent,
    savePackage,
    deletePackage,
    saveMenuItem,
    deleteMenuItem,
    saveGalleryItem,
    deleteGalleryItem,
    saveTestimonial,
    deleteTestimonial,
    saveFaq,
    deleteFaq,
  };
}
