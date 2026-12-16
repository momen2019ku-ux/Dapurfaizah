import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type {NextFunction, Request, Response} from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'cms-store.json');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 12;

const SESSION_SECRET =
  (process.env.SESSION_SECRET || '').trim() || crypto.randomBytes(32).toString('hex');

const ENV_ADMIN_USERNAME = (process.env.ADMIN_USERNAME || 'admin').trim() || 'admin';

function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

interface StoredAdminAuth {
  username: string;
  saltHex: string;
  hashHex: string;
  claimedAt: string;
}

type CmsSection = 'packages' | 'menuItems' | 'galleryItems' | 'testimonials' | 'faqItems';

interface StoredCmsData {
  siteContent: Record<string, unknown> | null;
  packages: Record<string, unknown>[] | null;
  menuItems: Record<string, unknown>[] | null;
  galleryItems: Record<string, unknown>[] | null;
  testimonials: Record<string, unknown>[] | null;
  faqItems: Record<string, unknown>[] | null;
}

interface ServerStore {
  adminAuth: StoredAdminAuth | null;
  cms: StoredCmsData;
}

interface SessionPayload {
  sub: string;
  jti: string;
  iat: number;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  adminUsername?: string;
  sessionJti?: string;
}

const VALID_MENU_CATEGORIES = new Set([
  'Nasi Kotak',
  'Catering Harian',
  'Snack Box',
  'Tumpeng',
  'Paket Acara',
  'Minuman',
]);

const revokedJtis = new Set<string>();
const authAttempts = new Map<string, {count: number; resetAt: number}>();

function createEmptyStore(): ServerStore {
  return {
    adminAuth: null,
    cms: {
      siteContent: null,
      packages: null,
      menuItems: null,
      galleryItems: null,
      testimonials: null,
      faqItems: null,
    },
  };
}

function readStore(): ServerStore {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return createEmptyStore();
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ServerStore>;
    const defaults = createEmptyStore();
    return {
      adminAuth: parsed.adminAuth ?? null,
      cms: {
        ...defaults.cms,
        ...(parsed.cms ?? {}),
      },
    };
  } catch {
    return createEmptyStore();
  }
}

function writeStore(next: ServerStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
  const tmpPath = path.resolve(DATA_DIR, `cms-store.${process.pid}.${Date.now()}.tmp`);
  fs.writeFileSync(tmpPath, JSON.stringify(next, null, 2), {encoding: 'utf8', mode: 0o600});
  fs.renameSync(tmpPath, STORE_PATH);
}

function sha256TimingEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPassword(password: string, existingSaltHex?: string): {saltHex: string; hashHex: string} {
  const saltHex = existingSaltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, saltHex, 64);
  return {
    saltHex,
    hashHex: derived.toString('hex'),
  };
}

function verifyPasswordHash(password: string, saltHex: string, expectedHashHex: string): boolean {
  try {
    const derived = crypto.scryptSync(password, saltHex, 64);
    const expected = Buffer.from(expectedHashHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function signSessionToken(username: string): string {
  const now = Date.now();
  const payload: SessionPayload = {
    sub: username,
    jti: crypto.randomBytes(16).toString('hex'),
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${sig}`;
}

function verifySessionToken(token: string): SessionPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encodedPayload, providedSig] = parts;
    if (!encodedPayload || !providedSig) return null;

    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(encodedPayload)
      .digest('base64url');

    const bufProvided = Buffer.from(providedSig, 'utf8');
    const bufExpected = Buffer.from(expectedSig, 'utf8');
    if (bufProvided.length !== bufExpected.length) return null;
    if (!crypto.timingSafeEqual(bufProvided, bufExpected)) return null;

    const payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8'),
    ) as SessionPayload;

    if (
      !payload ||
      typeof payload.sub !== 'string' ||
      typeof payload.jti !== 'string' ||
      typeof payload.exp !== 'number'
    ) {
      return null;
    }
    if (Date.now() > payload.exp) return null;
    if (revokedJtis.has(payload.jti)) return null;
    return payload;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({error: 'Sesi admin diperlukan. Silakan login terlebih dahulu.'});
    return;
  }
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({error: 'Sesi admin tidak valid atau sudah berakhir. Silakan login ulang.'});
    return;
  }
  req.adminUsername = payload.sub;
  req.sessionJti = payload.jti;
  next();
}

function checkRateLimit(req: Request, res: Response): boolean {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const record = authAttempts.get(key);
  if (!record || now > record.resetAt) {
    authAttempts.set(key, {count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS});
    return true;
  }
  if (record.count >= RATE_LIMIT_MAX_ATTEMPTS) {
    res.status(429).json({
      error: 'Terlalu banyak percobaan login. Silakan tunggu beberapa menit sebelum mencoba lagi.',
    });
    return false;
  }
  record.count += 1;
  return true;
}

function resetRateLimit(req: Request): void {
  const key = req.ip || 'unknown';
  authAttempts.delete(key);
}

function clampStr(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeSafeUrl(val: unknown, fallback = '', maxLen = 500): string {
  const str = clampStr(val, maxLen, fallback);
  if (!str) return fallback;
  if (str.startsWith('/') && !str.startsWith('//')) {
    return str;
  }
  try {
    const parsed = new URL(str);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return str;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function sanitizeId(rawId: unknown, prefix: string): string {
  const cleaned =
    typeof rawId === 'string'
      ? rawId
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, '-')
          .replace(/-+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 80)
      : '';
  return cleaned || `${prefix}-${Date.now()}`;
}

function sanitizeSiteContent(input: unknown): Record<string, unknown> | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const src = input as Record<string, unknown>;
  const waRaw = typeof src.whatsappNumber === 'string' ? src.whatsappNumber.replace(/[^0-9]/g, '') : '';

  const trustItemsRaw = Array.isArray(src.trustItems) ? src.trustItems.slice(0, 4) : [];
  const trustItems = trustItemsRaw
    .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === 'object'))
    .map((t) => ({
      label: clampStr(t.label, 60, 'Terjamin'),
      detail: clampStr(t.detail, 140, 'Kualitas terbaik'),
    }));

  const aboutPillarsRaw = Array.isArray(src.aboutPillars) ? src.aboutPillars.slice(0, 4) : [];
  const aboutPillars = aboutPillarsRaw
    .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
    .map((p) => ({
      title: clampStr(p.title, 80, 'Standar Layanan'),
      description: clampStr(p.description, 300, 'Pelayanan terbaik'),
    }));

  return {
    brandTagline: clampStr(src.brandTagline, 120, 'Katering Rumahan & Acara'),
    heroTitle: clampStr(src.heroTitle, 180, 'Masakan Rumahan Berkualitas untuk Keluarga dan Acara Anda'),
    heroSubtitle: clampStr(
      src.heroSubtitle,
      400,
      'Melayani katering harian, nasi kotak, snack box, tumpeng, dan berbagai kebutuhan acara.',
    ),
    heroPrimaryCta: clampStr(src.heroPrimaryCta, 40, 'Pesan Sekarang'),
    heroSecondaryCta: clampStr(src.heroSecondaryCta, 40, 'Lihat Menu'),
    heroImage: sanitizeSafeUrl(src.heroImage, '/src/assets/images/hero_catering.png'),
    heroBannerEyebrow: clampStr(src.heroBannerEyebrow, 80, 'Dapur Bersih · Halal · Segar Setiap Hari'),
    heroBannerCaption: clampStr(
      src.heroBannerCaption,
      200,
      'Diracik dari bahan pilihan oleh juru masak rumahan berpengalaman.',
    ),
    trustItems,
    aboutEyebrow: clampStr(src.aboutEyebrow, 80, 'Tentang Dapur Faizah'),
    aboutTitle: clampStr(src.aboutTitle, 180, 'Masakan Rumahan dengan Standar Kebersihan Profesional'),
    aboutDescription: clampStr(
      src.aboutDescription,
      1000,
      'Berawal dari dapur keluarga yang mengutamakan cita rasa autentik, Dapur Faizah hadir melayani kebutuhan katering harian hingga acara besar.',
    ),
    aboutImage: sanitizeSafeUrl(src.aboutImage, '/src/assets/images/clean_kitchen.png'),
    aboutPillars,
    contactTitle: clampStr(src.contactTitle, 140, 'Hubungi Dapur Faizah'),
    contactSubtitle: clampStr(
      src.contactSubtitle,
      350,
      'Konsultasikan kebutuhan menu, jumlah porsi, dan jadwal pengiriman bersama tim kami.',
    ),
    address: clampStr(src.address, 250, 'Jl. Melati Indah No. 28, Kota Anda'),
    operatingHours: clampStr(src.operatingHours, 100, 'Setiap Hari · 06.00 – 20.00 WIB'),
    whatsappNumber: waRaw.slice(0, 25) || '6281234567890',
    whatsappDisplay: clampStr(src.whatsappDisplay, 30, '+62 812-3456-7890'),
    contactEmail: clampStr(src.contactEmail, 120, 'halo@dapurfaizah.id'),
    instagramUrl: sanitizeSafeUrl(src.instagramUrl, 'https://instagram.com', 300),
    facebookUrl: sanitizeSafeUrl(src.facebookUrl, 'https://facebook.com', 300),
    tiktokUrl: sanitizeSafeUrl(src.tiktokUrl, 'https://tiktok.com', 300),
    mapsQuery: clampStr(src.mapsQuery, 200, 'Dapur Faizah Catering'),
    isPublished: true,
    updatedAt: new Date().toISOString(),
  };
}

function sanitizePackageItem(id: string, input: unknown): Record<string, unknown> | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const src = input as Record<string, unknown>;
  const rawItems = Array.isArray(src.items) ? src.items : [];
  const items = rawItems
    .map((entry) => clampStr(entry, 100))
    .filter(Boolean)
    .slice(0, 12);

  return {
    id,
    name: clampStr(src.name, 100, 'Paket Baru'),
    subtitle: clampStr(src.subtitle, 200, 'Paket katering spesial'),
    price: Math.round(clampNum(src.price, 0, 100_000_000, 25000)),
    unit: clampStr(src.unit, 30, 'kotak'),
    minOrder: Math.round(clampNum(src.minOrder, 1, 10000, 10)),
    items: items.length > 0 ? items : ['Nasi & Lauk Pilihan'],
    featured: Boolean(src.featured),
    image: sanitizeSafeUrl(src.image, '/src/assets/images/hero_catering.png'),
    sortOrder: Math.round(clampNum(src.sortOrder, 0, 10000, 1)),
    isPublished: src.isPublished === undefined ? true : Boolean(src.isPublished),
    updatedAt: new Date().toISOString(),
  };
}

function sanitizeMenuItem(id: string, input: unknown): Record<string, unknown> | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const src = input as Record<string, unknown>;
  const cat =
    typeof src.category === 'string' && VALID_MENU_CATEGORIES.has(src.category)
      ? src.category
      : 'Nasi Kotak';

  return {
    id,
    name: clampStr(src.name, 120, 'Menu Baru'),
    category: cat,
    description: clampStr(src.description, 400, 'Hidangan masakan rumahan segar'),
    price: Math.round(clampNum(src.price, 0, 100_000_000, 25000)),
    unit: clampStr(src.unit, 30, 'kotak'),
    minOrder: Math.round(clampNum(src.minOrder, 1, 10000, 10)),
    image: sanitizeSafeUrl(src.image, '/src/assets/images/hero_catering.png'),
    popular: Boolean(src.popular),
    sortOrder: Math.round(clampNum(src.sortOrder, 0, 10000, 1)),
    isPublished: src.isPublished === undefined ? true : Boolean(src.isPublished),
    updatedAt: new Date().toISOString(),
  };
}

function sanitizeGalleryItem(id: string, input: unknown): Record<string, unknown> | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const src = input as Record<string, unknown>;
  return {
    id,
    title: clampStr(src.title, 120, 'Foto Galeri'),
    category: clampStr(src.category, 60, 'Nasi Kotak'),
    caption: clampStr(src.caption, 300, 'Dokumentasi sajian Dapur Faizah'),
    image: sanitizeSafeUrl(src.image, '/src/assets/images/hero_catering.png'),
    aspectClass: clampStr(src.aspectClass, 40, 'aspect-[4/3]'),
    sortOrder: Math.round(clampNum(src.sortOrder, 0, 10000, 1)),
    isPublished: src.isPublished === undefined ? true : Boolean(src.isPublished),
    updatedAt: new Date().toISOString(),
  };
}

function sanitizeTestimonialItem(id: string, input: unknown): Record<string, unknown> | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const src = input as Record<string, unknown>;
  const name = clampStr(src.name, 100, 'Pelanggan Dapur Faizah');
  const autoInitials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')
    .slice(0, 4);

  return {
    id,
    name,
    role: clampStr(src.role, 100, 'Pelanggan'),
    organization: clampStr(src.organization, 120, 'Umum'),
    rating: Math.round(clampNum(src.rating, 1, 5, 5)),
    quote: clampStr(src.quote, 600, 'Pelayanan memuaskan dan masakan sangat lezat.'),
    initials: clampStr(src.initials, 4, autoInitials || 'DF'),
    orderContext: clampStr(src.orderContext, 120, 'Pesanan Katering'),
    sortOrder: Math.round(clampNum(src.sortOrder, 0, 10000, 1)),
    isPublished: src.isPublished === undefined ? true : Boolean(src.isPublished),
    updatedAt: new Date().toISOString(),
  };
}

function sanitizeFaqItem(id: string, input: unknown): Record<string, unknown> | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const src = input as Record<string, unknown>;
  return {
    id,
    question: clampStr(src.question, 200, 'Pertanyaan baru?'),
    answer: clampStr(src.answer, 800, 'Silakan hubungi kami via WhatsApp untuk detailnya.'),
    sortOrder: Math.round(clampNum(src.sortOrder, 0, 10000, 1)),
    isPublished: src.isPublished === undefined ? true : Boolean(src.isPublished),
    updatedAt: new Date().toISOString(),
  };
}

function sanitizeSectionItem(section: CmsSection, id: string, input: unknown): Record<string, unknown> | null {
  switch (section) {
    case 'packages':
      return sanitizePackageItem(id, input);
    case 'menuItems':
      return sanitizeMenuItem(id, input);
    case 'galleryItems':
      return sanitizeGalleryItem(id, input);
    case 'testimonials':
      return sanitizeTestimonialItem(id, input);
    case 'faqItems':
      return sanitizeFaqItem(id, input);
  }
}

function parseSectionParam(raw: unknown): CmsSection | null {
  if (
    raw === 'packages' ||
    raw === 'menuItems' ||
    raw === 'galleryItems' ||
    raw === 'testimonials' ||
    raw === 'faqItems'
  ) {
    return raw;
  }
  return null;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({limit: '1mb'}));

  // --- Admin Auth Routes ---
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const store = readStore();
    const envPasswordConfigured = getEnvAdminPassword().length > 0;
    const needsSetup = !envPasswordConfigured && !store.adminAuth;

    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;

    res.json({
      needsSetup,
      expectedUsername: ENV_ADMIN_USERNAME,
      authenticated: Boolean(session),
      username: session?.sub ?? null,
    });
  });

  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (!checkRateLimit(req, res)) return;

    const store = readStore();
    if (getEnvAdminPassword().length > 0 || store.adminAuth !== null) {
      res.status(403).json({
        error: 'Password admin sudah dikonfigurasi. Silakan login menggunakan username dan password.',
      });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const rawUsername = typeof body.username === 'string' ? body.username.trim() : '';
    const rawPassword = typeof body.password === 'string' ? body.password : '';

    if (!rawUsername || !sha256TimingEqual(rawUsername, ENV_ADMIN_USERNAME)) {
      res.status(400).json({error: `Username admin harus "${ENV_ADMIN_USERNAME}".`});
      return;
    }
    if (rawPassword.length < 6 || rawPassword.length > 128) {
      res.status(400).json({error: 'Password harus terdiri dari 6 hingga 128 karakter.'});
      return;
    }

    const {saltHex, hashHex} = hashPassword(rawPassword);
    store.adminAuth = {
      username: ENV_ADMIN_USERNAME,
      saltHex,
      hashHex,
      claimedAt: new Date().toISOString(),
    };
    writeStore(store);
    resetRateLimit(req);

    const token = signSessionToken(ENV_ADMIN_USERNAME);
    res.status(201).json({
      token,
      username: ENV_ADMIN_USERNAME,
    });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    if (!checkRateLimit(req, res)) return;

    const body = (req.body || {}) as Record<string, unknown>;
    const rawUsername = typeof body.username === 'string' ? body.username.trim() : '';
    const rawPassword = typeof body.password === 'string' ? body.password : '';

    if (!rawUsername || !rawPassword) {
      res.status(400).json({error: 'Username dan password wajib diisi.'});
      return;
    }

    const store = readStore();
    const envPass = getEnvAdminPassword();

    let authorized = false;
    if (envPass.length > 0) {
      // Configured environment secret overrides any claimed fallback hash
      const userOk = sha256TimingEqual(rawUsername, ENV_ADMIN_USERNAME);
      const passOk = sha256TimingEqual(rawPassword, envPass);
      authorized = userOk && passOk;
    } else if (store.adminAuth) {
      const userOk = sha256TimingEqual(rawUsername, store.adminAuth.username);
      const passOk = verifyPasswordHash(rawPassword, store.adminAuth.saltHex, store.adminAuth.hashHex);
      authorized = userOk && passOk;
    } else {
      res.status(409).json({
        error: 'Password admin belum diaktifkan. Silakan buat password pertama kali terlebih dahulu.',
        needsSetup: true,
      });
      return;
    }

    if (!authorized) {
      res.status(401).json({error: 'Username atau password admin salah.'});
      return;
    }

    resetRateLimit(req);
    const token = signSessionToken(ENV_ADMIN_USERNAME);
    res.json({
      token,
      username: ENV_ADMIN_USERNAME,
    });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) {
      const payload = verifySessionToken(token);
      if (payload) {
        revokedJtis.add(payload.jti);
      }
    }
    res.json({ok: true});
  });

  // --- CMS Public Read & Admin Mutation Routes ---
  app.get('/api/cms', (_req: Request, res: Response) => {
    const store = readStore();
    res.json(store.cms);
  });

  app.put('/api/cms/site-content', requireAdmin, (req: Request, res: Response) => {
    const clean = sanitizeSiteContent(req.body);
    if (!clean) {
      res.status(400).json({error: 'Data konten situs tidak valid.'});
      return;
    }
    const store = readStore();
    store.cms.siteContent = clean;
    writeStore(store);
    res.json({siteContent: clean});
  });

  app.post('/api/cms/seed/:section', requireAdmin, (req: Request, res: Response) => {
    const section = parseSectionParam(req.params.section);
    if (!section) {
      res.status(400).json({error: 'Bagian CMS tidak valid.'});
      return;
    }
    const store = readStore();
    if (store.cms[section] !== null) {
      res.json({items: store.cms[section]});
      return;
    }
    const body = (req.body || {}) as {items?: unknown};
    const rawItems = Array.isArray(body.items) ? body.items.slice(0, 100) : [];
    const prefixMap: Record<CmsSection, string> = {
      packages: 'pkg',
      menuItems: 'menu',
      galleryItems: 'gal',
      testimonials: 'testi',
      faqItems: 'faq',
    };
    const sanitized = rawItems
      .map((entry, index) => {
        const rawObj = entry && typeof entry === 'object' ? (entry as Record<string, unknown>) : {};
        const itemId = sanitizeId(rawObj.id, `${prefixMap[section]}-${index + 1}`);
        return sanitizeSectionItem(section, itemId, rawObj);
      })
      .filter((x): x is Record<string, unknown> => x !== null);

    store.cms[section] = sanitized;
    writeStore(store);
    res.json({items: sanitized});
  });

  app.put('/api/cms/:section/:id', requireAdmin, (req: Request, res: Response) => {
    const section = parseSectionParam(req.params.section);
    if (!section) {
      res.status(400).json({error: 'Bagian CMS tidak valid.'});
      return;
    }
    const prefixMap: Record<CmsSection, string> = {
      packages: 'pkg',
      menuItems: 'menu',
      galleryItems: 'gal',
      testimonials: 'testi',
      faqItems: 'faq',
    };
    const id = sanitizeId(req.params.id, prefixMap[section]);
    const cleanItem = sanitizeSectionItem(section, id, req.body);
    if (!cleanItem) {
      res.status(400).json({error: 'Data item tidak valid.'});
      return;
    }

    const store = readStore();
    const list = Array.isArray(store.cms[section]) ? [...store.cms[section]] : [];
    const idx = list.findIndex((item) => item.id === id);
    if (idx >= 0) {
      list[idx] = cleanItem;
    } else {
      list.push(cleanItem);
    }
    list.sort((a, b) => Number(a.sortOrder ?? 99) - Number(b.sortOrder ?? 99));
    store.cms[section] = list;
    writeStore(store);
    res.json({item: cleanItem, items: list});
  });

  app.delete('/api/cms/:section/:id', requireAdmin, (req: Request, res: Response) => {
    const section = parseSectionParam(req.params.section);
    if (!section) {
      res.status(400).json({error: 'Bagian CMS tidak valid.'});
      return;
    }
    const id = typeof req.params.id === 'string' ? req.params.id : '';
    const store = readStore();
    const list = Array.isArray(store.cms[section]) ? store.cms[section] : [];
    const nextList = list.filter((item) => item.id !== id);
    store.cms[section] = nextList;
    writeStore(store);
    res.json({items: nextList});
  });

  // --- Vite Dev Middleware / Production Static Serving ---
  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Dapur Faizah server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
