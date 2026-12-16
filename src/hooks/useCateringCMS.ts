import {useCallback, useEffect, useState} from 'react';
import {User, onAuthStateChanged, signInWithPopup, signOut} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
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
import {
  OWNER_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';

export interface AdminRecord {
  uid: string;
  email: string;
  displayName: string;
}

function clampStr(val: string, maxLen: number, fallback = ''): string {
  const trimmed = (val ?? '').trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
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
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [siteContent, setSiteContent] = useState<SiteContentSettings>(DEFAULT_SITE_CONTENT);
  const [packages, setPackages] = useState<FavoritePackage[]>(FAVORITE_PACKAGES);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(GALLERY_ITEMS);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(TESTIMONIALS);
  const [faqItems, setFaqItems] = useState<FaqItem[]>(FAQ_ITEMS);
  const [adminUsers, setAdminUsers] = useState<AdminRecord[]>([]);

  const [seededState, setSeededState] = useState({
    site: false,
    packages: false,
    menu: false,
    gallery: false,
    testimonials: false,
    faq: false,
  });

  // 1. Auth listener & Admin resolution
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthError(null);

      if (!currentUser) {
        setIsAdmin(false);
        setIsOwner(false);
        setAuthReady(true);
        return;
      }

      const ownerMatch =
        currentUser.emailVerified &&
        currentUser.email?.toLowerCase() === OWNER_EMAIL.toLowerCase();

      if (ownerMatch) {
        setIsOwner(true);
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      setIsOwner(false);
      if (currentUser.emailVerified) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
          setIsAdmin(adminDoc.exists());
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });

    return () => unsub();
  }, []);

  // 2. Real-time Firestore listeners (fallback gracefully to defaults when empty)
  useEffect(() => {
    if (!authReady) return;

    const unsubs: (() => void)[] = [];

    // Site content singleton
    unsubs.push(
      onSnapshot(
        doc(db, 'site_content', 'main'),
        (snap) => {
          if (snap.exists()) {
            const data = snap.data() as Partial<SiteContentSettings>;
            setSiteContent({
              ...DEFAULT_SITE_CONTENT,
              ...data,
              trustItems:
                Array.isArray(data.trustItems) && data.trustItems.length > 0
                  ? data.trustItems
                  : DEFAULT_SITE_CONTENT.trustItems,
              aboutPillars:
                Array.isArray(data.aboutPillars) && data.aboutPillars.length > 0
                  ? data.aboutPillars
                  : DEFAULT_SITE_CONTENT.aboutPillars,
            });
            setSeededState((s) => ({...s, site: true}));
          } else {
            setSiteContent(DEFAULT_SITE_CONTENT);
            setSeededState((s) => ({...s, site: false}));
          }
        },
        (error) => handleFirestoreError(error, OperationType.GET, 'site_content/main'),
      ),
    );

    const buildQuery = (colName: string) =>
      isAdmin
        ? collection(db, colName)
        : query(collection(db, colName), where('isPublished', '==', true));

    // Packages
    unsubs.push(
      onSnapshot(
        buildQuery('packages'),
        (snap) => {
          if (!snap.empty) {
            const list = snap.docs
              .map((d) => ({id: d.id, ...(d.data() as Omit<FavoritePackage, 'id'>)}))
              .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
            setPackages(list);
            setSeededState((s) => ({...s, packages: true}));
          } else {
            setPackages(FAVORITE_PACKAGES);
            setSeededState((s) => ({...s, packages: false}));
          }
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'packages'),
      ),
    );

    // Menu Items
    unsubs.push(
      onSnapshot(
        buildQuery('menu_items'),
        (snap) => {
          if (!snap.empty) {
            const list = snap.docs
              .map((d) => ({id: d.id, ...(d.data() as Omit<MenuItem, 'id'>)}))
              .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
            setMenuItems(list);
            setSeededState((s) => ({...s, menu: true}));
          } else {
            setMenuItems(MENU_ITEMS);
            setSeededState((s) => ({...s, menu: false}));
          }
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'menu_items'),
      ),
    );

    // Gallery Items
    unsubs.push(
      onSnapshot(
        buildQuery('gallery_items'),
        (snap) => {
          if (!snap.empty) {
            const list = snap.docs
              .map((d) => ({id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>)}))
              .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
            setGalleryItems(list);
            setSeededState((s) => ({...s, gallery: true}));
          } else {
            setGalleryItems(GALLERY_ITEMS);
            setSeededState((s) => ({...s, gallery: false}));
          }
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'gallery_items'),
      ),
    );

    // Testimonials
    unsubs.push(
      onSnapshot(
        buildQuery('testimonials'),
        (snap) => {
          if (!snap.empty) {
            const list = snap.docs
              .map((d) => ({id: d.id, ...(d.data() as Omit<TestimonialItem, 'id'>)}))
              .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
            setTestimonials(list);
            setSeededState((s) => ({...s, testimonials: true}));
          } else {
            setTestimonials(TESTIMONIALS);
            setSeededState((s) => ({...s, testimonials: false}));
          }
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'testimonials'),
      ),
    );

    // FAQ Items
    unsubs.push(
      onSnapshot(
        buildQuery('faq_items'),
        (snap) => {
          if (!snap.empty) {
            const list = snap.docs
              .map((d) => ({id: d.id, ...(d.data() as Omit<FaqItem, 'id'>)}))
              .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
            setFaqItems(list);
            setSeededState((s) => ({...s, faq: true}));
          } else {
            setFaqItems(FAQ_ITEMS);
            setSeededState((s) => ({...s, faq: false}));
          }
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'faq_items'),
      ),
    );

    // Admin Users list (only when signed in as admin)
    if (isAdmin) {
      unsubs.push(
        onSnapshot(
          collection(db, 'admins'),
          (snap) => {
            setAdminUsers(
              snap.docs.map((d) => ({
                uid: d.id,
                email: String(d.data().email || ''),
                displayName: String(d.data().displayName || ''),
              })),
            );
          },
          (error) => handleFirestoreError(error, OperationType.LIST, 'admins'),
        ),
      );
    } else {
      setAdminUsers([]);
    }

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [authReady, isAdmin]);

  const loginWithGoogle = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const u = result.user;
      const isOwnerAccount =
        u.emailVerified && u.email?.toLowerCase() === OWNER_EMAIL.toLowerCase();

      if (!isOwnerAccount) {
        const adminSnap = await getDoc(doc(db, 'admins', u.uid));
        if (!adminSnap.exists()) {
          setAuthError(
            `Akun ${u.email ?? ''} belum terdaftar sebagai Admin Dapur Faizah. Gunakan akun pemilik (${OWNER_EMAIL}) atau minta pemilik menambahkan UID Anda: ${u.uid}`,
          );
        }
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal masuk dengan Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Gagal login Google. Pastikan popup tidak diblokir browser.');
      }
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setAuthError(null);
  }, []);

  // Helper to ensure collection is seeded before single-item edit/delete
  const seedCollectionIfNeeded = useCallback(
    async (target: 'packages' | 'menu' | 'gallery' | 'testimonials' | 'faq') => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      const batch = writeBatch(db);

      if (target === 'packages' && !seededState.packages) {
        FAVORITE_PACKAGES.forEach((p, idx) => {
          batch.set(doc(db, 'packages', p.id), {
            name: clampStr(p.name, 100),
            subtitle: clampStr(p.subtitle, 200),
            price: p.price,
            unit: clampStr(p.unit, 30),
            minOrder: p.minOrder,
            items: p.items.slice(0, 12).map((x) => clampStr(x, 100)),
            featured: !!p.featured,
            image: clampStr(p.image, 500),
            sortOrder: p.sortOrder ?? idx + 1,
            isPublished: true,
            updatedAt: serverTimestamp(),
            updatedBy: uid,
          });
        });
        await batch.commit();
      } else if (target === 'menu' && !seededState.menu) {
        MENU_ITEMS.forEach((m, idx) => {
          batch.set(doc(db, 'menu_items', m.id), {
            name: clampStr(m.name, 120),
            category: m.category,
            description: clampStr(m.description, 400),
            price: m.price,
            unit: clampStr(m.unit, 30),
            minOrder: m.minOrder,
            image: clampStr(m.image, 500),
            popular: !!m.popular,
            sortOrder: m.sortOrder ?? idx + 1,
            isPublished: true,
            updatedAt: serverTimestamp(),
            updatedBy: uid,
          });
        });
        await batch.commit();
      } else if (target === 'gallery' && !seededState.gallery) {
        GALLERY_ITEMS.forEach((g, idx) => {
          batch.set(doc(db, 'gallery_items', g.id), {
            title: clampStr(g.title, 120),
            category: clampStr(g.category, 60),
            caption: clampStr(g.caption, 300),
            image: clampStr(g.image, 500),
            aspectClass: clampStr(g.aspectClass, 40, 'aspect-[4/3]'),
            sortOrder: g.sortOrder ?? idx + 1,
            isPublished: true,
            updatedAt: serverTimestamp(),
            updatedBy: uid,
          });
        });
        await batch.commit();
      } else if (target === 'testimonials' && !seededState.testimonials) {
        TESTIMONIALS.forEach((t, idx) => {
          batch.set(doc(db, 'testimonials', t.id), {
            name: clampStr(t.name, 100),
            role: clampStr(t.role, 100),
            organization: clampStr(t.organization, 120),
            rating: t.rating,
            quote: clampStr(t.quote, 600),
            initials: clampStr(t.initials, 4),
            orderContext: clampStr(t.orderContext, 120),
            sortOrder: t.sortOrder ?? idx + 1,
            isPublished: true,
            updatedAt: serverTimestamp(),
            updatedBy: uid,
          });
        });
        await batch.commit();
      } else if (target === 'faq' && !seededState.faq) {
        FAQ_ITEMS.forEach((f, idx) => {
          batch.set(doc(db, 'faq_items', f.id), {
            question: clampStr(f.question, 200),
            answer: clampStr(f.answer, 800),
            sortOrder: f.sortOrder ?? idx + 1,
            isPublished: true,
            updatedAt: serverTimestamp(),
            updatedBy: uid,
          });
        });
        await batch.commit();
      }
    },
    [seededState],
  );

  // --- Admin Mutations ---
  const saveSiteContent = useCallback(async (next: SiteContentSettings) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Harus login sebagai admin.');
    const payload = {
      brandTagline: clampStr(next.brandTagline, 120, DEFAULT_SITE_CONTENT.brandTagline),
      heroTitle: clampStr(next.heroTitle, 180, DEFAULT_SITE_CONTENT.heroTitle),
      heroSubtitle: clampStr(next.heroSubtitle, 400, DEFAULT_SITE_CONTENT.heroSubtitle),
      heroPrimaryCta: clampStr(next.heroPrimaryCta, 40, 'Pesan Sekarang'),
      heroSecondaryCta: clampStr(next.heroSecondaryCta, 40, 'Lihat Menu'),
      heroImage: clampStr(next.heroImage, 500, DEFAULT_SITE_CONTENT.heroImage),
      heroBannerEyebrow: clampStr(next.heroBannerEyebrow, 80, DEFAULT_SITE_CONTENT.heroBannerEyebrow),
      heroBannerCaption: clampStr(next.heroBannerCaption, 200, DEFAULT_SITE_CONTENT.heroBannerCaption),
      trustItems: next.trustItems.slice(0, 4).map((t) => ({
        label: clampStr(t.label, 60, 'Terjamin'),
        detail: clampStr(t.detail, 140, 'Kualitas terbaik'),
      })),
      aboutEyebrow: clampStr(next.aboutEyebrow, 80, DEFAULT_SITE_CONTENT.aboutEyebrow),
      aboutTitle: clampStr(next.aboutTitle, 180, DEFAULT_SITE_CONTENT.aboutTitle),
      aboutDescription: clampStr(next.aboutDescription, 1000, DEFAULT_SITE_CONTENT.aboutDescription),
      aboutImage: clampStr(next.aboutImage, 500, DEFAULT_SITE_CONTENT.aboutImage),
      aboutPillars: next.aboutPillars.slice(0, 4).map((p) => ({
        title: clampStr(p.title, 80, 'Standar Layanan'),
        description: clampStr(p.description, 300, 'Pelayanan terbaik'),
      })),
      contactTitle: clampStr(next.contactTitle, 140, DEFAULT_SITE_CONTENT.contactTitle),
      contactSubtitle: clampStr(next.contactSubtitle, 350, DEFAULT_SITE_CONTENT.contactSubtitle),
      address: clampStr(next.address, 250, DEFAULT_SITE_CONTENT.address),
      operatingHours: clampStr(next.operatingHours, 100, DEFAULT_SITE_CONTENT.operatingHours),
      whatsappNumber:
        next.whatsappNumber.replace(/[^0-9]/g, '').slice(0, 25) ||
        DEFAULT_SITE_CONTENT.whatsappNumber,
      whatsappDisplay: clampStr(next.whatsappDisplay, 30, DEFAULT_SITE_CONTENT.whatsappDisplay),
      contactEmail: clampStr(next.contactEmail, 120, DEFAULT_SITE_CONTENT.contactEmail),
      instagramUrl: clampStr(next.instagramUrl, 300, DEFAULT_SITE_CONTENT.instagramUrl),
      facebookUrl: clampStr(next.facebookUrl, 300, DEFAULT_SITE_CONTENT.facebookUrl),
      tiktokUrl: clampStr(next.tiktokUrl, 300, DEFAULT_SITE_CONTENT.tiktokUrl),
      mapsQuery: clampStr(next.mapsQuery, 200, DEFAULT_SITE_CONTENT.mapsQuery),
      isPublished: true,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    };

    try {
      await setDoc(doc(db, 'site_content', 'main'), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'site_content/main');
    }
  }, []);

  const savePackage = useCallback(
    async (pkg: FavoritePackage) => {
      const uid = auth.currentUser?.uid;
      if (!uid) throw new Error('Harus login sebagai admin.');
      await seedCollectionIfNeeded('packages');
      const id = makeSafeId('pkg', pkg.id);
      const cleanItems = pkg.items
        .map((x) => clampStr(x, 100))
        .filter(Boolean)
        .slice(0, 12);

      const payload = {
        name: clampStr(pkg.name, 100, 'Paket Baru'),
        subtitle: clampStr(pkg.subtitle, 200, 'Paket katering spesial'),
        price: Math.max(0, Math.min(100000000, Number(pkg.price) || 0)),
        unit: clampStr(pkg.unit, 30, 'kotak'),
        minOrder: Math.max(1, Math.min(10000, Number(pkg.minOrder) || 1)),
        items: cleanItems.length > 0 ? cleanItems : ['Nasi & Lauk Pilihan'],
        featured: !!pkg.featured,
        image: clampStr(pkg.image, 500, DEFAULT_SITE_CONTENT.heroImage),
        sortOrder: Math.max(0, Math.min(10000, Number(pkg.sortOrder) || packages.length + 1)),
        isPublished: pkg.isPublished ?? true,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      };
      try {
        await setDoc(doc(db, 'packages', id), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `packages/${id}`);
      }
    },
    [packages.length, seedCollectionIfNeeded],
  );

  const deletePackage = useCallback(
    async (id: string) => {
      await seedCollectionIfNeeded('packages');
      try {
        await deleteDoc(doc(db, 'packages', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `packages/${id}`);
      }
    },
    [seedCollectionIfNeeded],
  );

  const saveMenuItem = useCallback(
    async (item: MenuItem) => {
      const uid = auth.currentUser?.uid;
      if (!uid) throw new Error('Harus login sebagai admin.');
      await seedCollectionIfNeeded('menu');
      const id = makeSafeId('menu', item.id);
      const payload = {
        name: clampStr(item.name, 120, 'Menu Baru'),
        category: item.category,
        description: clampStr(item.description, 400, 'Hidangan masakan rumahan segar'),
        price: Math.max(0, Math.min(100000000, Number(item.price) || 0)),
        unit: clampStr(item.unit, 30, 'kotak'),
        minOrder: Math.max(1, Math.min(10000, Number(item.minOrder) || 1)),
        image: clampStr(item.image, 500, DEFAULT_SITE_CONTENT.heroImage),
        popular: !!item.popular,
        sortOrder: Math.max(0, Math.min(10000, Number(item.sortOrder) || menuItems.length + 1)),
        isPublished: item.isPublished ?? true,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      };
      try {
        await setDoc(doc(db, 'menu_items', id), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `menu_items/${id}`);
      }
    },
    [menuItems.length, seedCollectionIfNeeded],
  );

  const deleteMenuItem = useCallback(
    async (id: string) => {
      await seedCollectionIfNeeded('menu');
      try {
        await deleteDoc(doc(db, 'menu_items', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `menu_items/${id}`);
      }
    },
    [seedCollectionIfNeeded],
  );

  const saveGalleryItem = useCallback(
    async (item: GalleryItem) => {
      const uid = auth.currentUser?.uid;
      if (!uid) throw new Error('Harus login sebagai admin.');
      await seedCollectionIfNeeded('gallery');
      const id = makeSafeId('gal', item.id);
      const payload = {
        title: clampStr(item.title, 120, 'Foto Galeri'),
        category: clampStr(item.category, 60, 'Nasi Kotak'),
        caption: clampStr(item.caption, 300, 'Dokumentasi sajian Dapur Faizah'),
        image: clampStr(item.image, 500, DEFAULT_SITE_CONTENT.heroImage),
        aspectClass: clampStr(item.aspectClass, 40, 'aspect-[4/3]'),
        sortOrder: Math.max(0, Math.min(10000, Number(item.sortOrder) || galleryItems.length + 1)),
        isPublished: item.isPublished ?? true,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      };
      try {
        await setDoc(doc(db, 'gallery_items', id), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `gallery_items/${id}`);
      }
    },
    [galleryItems.length, seedCollectionIfNeeded],
  );

  const deleteGalleryItem = useCallback(
    async (id: string) => {
      await seedCollectionIfNeeded('gallery');
      try {
        await deleteDoc(doc(db, 'gallery_items', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `gallery_items/${id}`);
      }
    },
    [seedCollectionIfNeeded],
  );

  const saveTestimonial = useCallback(
    async (item: TestimonialItem) => {
      const uid = auth.currentUser?.uid;
      if (!uid) throw new Error('Harus login sebagai admin.');
      await seedCollectionIfNeeded('testimonials');
      const id = makeSafeId('testi', item.id);
      const cleanName = clampStr(item.name, 100, 'Pelanggan Dapur Faizah');
      const autoInitials = cleanName
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || '')
        .join('')
        .slice(0, 4);

      const payload = {
        name: cleanName,
        role: clampStr(item.role, 100, 'Pelanggan'),
        organization: clampStr(item.organization, 120, 'Umum'),
        rating: Math.max(1, Math.min(5, Math.round(Number(item.rating) || 5))),
        quote: clampStr(item.quote, 600, 'Pelayanan memuaskan dan masakan sangat lezat.'),
        initials: clampStr(item.initials, 4, autoInitials || 'DF'),
        orderContext: clampStr(item.orderContext, 120, 'Pesanan Katering'),
        sortOrder: Math.max(0, Math.min(10000, Number(item.sortOrder) || testimonials.length + 1)),
        isPublished: item.isPublished ?? true,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      };
      try {
        await setDoc(doc(db, 'testimonials', id), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `testimonials/${id}`);
      }
    },
    [seedCollectionIfNeeded, testimonials.length],
  );

  const deleteTestimonial = useCallback(
    async (id: string) => {
      await seedCollectionIfNeeded('testimonials');
      try {
        await deleteDoc(doc(db, 'testimonials', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `testimonials/${id}`);
      }
    },
    [seedCollectionIfNeeded],
  );

  const saveFaq = useCallback(
    async (item: FaqItem) => {
      const uid = auth.currentUser?.uid;
      if (!uid) throw new Error('Harus login sebagai admin.');
      await seedCollectionIfNeeded('faq');
      const id = makeSafeId('faq', item.id);
      const payload = {
        question: clampStr(item.question, 200, 'Pertanyaan baru?'),
        answer: clampStr(item.answer, 800, 'Silakan hubungi kami via WhatsApp untuk detailnya.'),
        sortOrder: Math.max(0, Math.min(10000, Number(item.sortOrder) || faqItems.length + 1)),
        isPublished: item.isPublished ?? true,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      };
      try {
        await setDoc(doc(db, 'faq_items', id), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `faq_items/${id}`);
      }
    },
    [faqItems.length, seedCollectionIfNeeded],
  );

  const deleteFaq = useCallback(
    async (id: string) => {
      await seedCollectionIfNeeded('faq');
      try {
        await deleteDoc(doc(db, 'faq_items', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `faq_items/${id}`);
      }
    },
    [seedCollectionIfNeeded],
  );

  const addAdminUser = useCallback(
    async (adminUid: string, email: string, displayName: string) => {
      const uid = auth.currentUser?.uid;
      if (!uid) throw new Error('Harus login sebagai pemilik utama.');
      const cleanId = adminUid.trim().replace(/[^a-zA-Z0-9_-]/g, '');
      if (!cleanId) throw new Error('UID pengguna tidak valid.');
      try {
        await setDoc(doc(db, 'admins', cleanId), {
          email: clampStr(email, 150, 'admin@dapurfaizah.id'),
          displayName: clampStr(displayName, 100, 'Admin'),
          addedAt: serverTimestamp(),
          addedBy: uid,
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `admins/${cleanId}`);
      }
    },
    [],
  );

  const removeAdminUser = useCallback(async (adminUid: string) => {
    try {
      await deleteDoc(doc(db, 'admins', adminUid));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `admins/${adminUid}`);
    }
  }, []);

  return {
    user,
    authReady,
    authBusy,
    authError,
    isAdmin,
    isOwner,
    loginWithGoogle,
    logout,
    siteContent,
    packages,
    menuItems,
    galleryItems,
    testimonials,
    faqItems,
    adminUsers,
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
    addAdminUser,
    removeAdminUser,
  };
}
