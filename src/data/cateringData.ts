export type MenuCategory =
  | 'Semua'
  | 'Nasi Kotak'
  | 'Catering Harian'
  | 'Snack Box'
  | 'Tumpeng'
  | 'Paket Acara'
  | 'Minuman';

export type EditableMenuCategory = Exclude<MenuCategory, 'Semua'>;

export interface TrustItem {
  label: string;
  detail: string;
}

export interface AboutPillar {
  title: string;
  description: string;
}

export interface SiteContentSettings {
  brandTagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroImage: string;
  heroBannerEyebrow: string;
  heroBannerCaption: string;
  trustItems: TrustItem[];
  aboutEyebrow: string;
  aboutTitle: string;
  aboutDescription: string;
  aboutImage: string;
  aboutPillars: AboutPillar[];
  contactTitle: string;
  contactSubtitle: string;
  address: string;
  operatingHours: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  contactEmail: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  mapsQuery: string;
  isPublished: boolean;
}

export interface MenuItem {
  id: string;
  name: string;
  category: EditableMenuCategory;
  description: string;
  price: number;
  unit: string;
  minOrder: number;
  image: string;
  popular?: boolean;
  sortOrder?: number;
  isPublished?: boolean;
}

export interface FavoritePackage {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  unit: string;
  minOrder: number;
  items: string[];
  featured?: boolean;
  image: string;
  sortOrder?: number;
  isPublished?: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  caption: string;
  image: string;
  aspectClass: string;
  sortOrder?: number;
  isPublished?: boolean;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  organization: string;
  rating: number;
  quote: string;
  initials: string;
  orderContext: string;
  sortOrder?: number;
  isPublished?: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sortOrder?: number;
  isPublished?: boolean;
}

export const WHATSAPP_NUMBER = '6281234567890';
export const WHATSAPP_DISPLAY = '+62 812-3456-7890';

export const IMAGES = {
  hero: '/src/assets/images/hero_catering_spread_1794915136713.jpg',
  nasiKotak: '/src/assets/images/menu_nasi_kotak_1794915136680.jpg',
  snackBox: '/src/assets/images/menu_snack_box_1794915138032.jpg',
  tumpeng: '/src/assets/images/menu_tumpeng_komplit_1794915138768.jpg',
  cateringHarian: '/src/assets/images/menu_catering_harian_1794915139775.jpg',
  paketAcara: '/src/assets/images/menu_paket_acara_1794915138818.jpg',
  minuman: '/src/assets/images/menu_minuman_segar_1794915140298.jpg',
  kitchen: '/src/assets/images/about_modern_kitchen_1794915140003.jpg',
  packing: '/src/assets/images/gallery_delivery_packing_1794915141209.jpg',
};

export const IMAGE_PRESETS: {label: string; url: string}[] = [
  {label: 'Sajian Katering Lengkap (Hero)', url: IMAGES.hero},
  {label: 'Nasi Kotak Ayam Serundeng', url: IMAGES.nasiKotak},
  {label: 'Snack Box Nusantara', url: IMAGES.snackBox},
  {label: 'Tumpeng Kuning Komplit', url: IMAGES.tumpeng},
  {label: 'Catering Harian Keluarga', url: IMAGES.cateringHarian},
  {label: 'Prasmanan Paket Acara', url: IMAGES.paketAcara},
  {label: 'Minuman Segar Botol', url: IMAGES.minuman},
  {label: 'Dapur Higienis Modern', url: IMAGES.kitchen},
  {label: 'Pengemasan & Pengiriman', url: IMAGES.packing},
];

export const DEFAULT_SITE_CONTENT: SiteContentSettings = {
  brandTagline: 'Katering Rumahan Terpercaya · Sejak 2018',
  heroTitle: 'Masakan Rumahan Berkualitas untuk Keluarga dan Acara Anda',
  heroSubtitle:
    'Melayani katering harian, nasi kotak, snack box, tumpeng, dan berbagai kebutuhan acara untuk kantor, sekolah, instansi, hingga momen keluarga.',
  heroPrimaryCta: 'Pesan Sekarang',
  heroSecondaryCta: 'Lihat Menu',
  heroImage: IMAGES.hero,
  heroBannerEyebrow: 'Layanan Harian & Acara Besar',
  heroBannerCaption: 'Racikan bumbu rumahan autentik dengan pengemasan higienis siap santap.',
  trustItems: [
    {label: 'Halal', detail: '100% bahan tersertifikasi & terjamin'},
    {label: 'Higienis', detail: 'Standar dapur bersih food-grade'},
    {label: 'Fresh Daily', detail: 'Dimasak hangat setiap pagi'},
    {label: 'Harga Terjangkau', detail: 'Paket fleksibel mulai Rp 15.000'},
  ],
  aboutEyebrow: 'Tentang Dapur Faizah',
  aboutTitle: 'Berawal dari Masakan Keluarga, Melayani Ribuan Porsi dengan Sepenuh Hati',
  aboutDescription:
    'Sejak 2018, Dapur Faizah tumbuh dari dapur keluarga yang menjaga keaslian resep rumahan Nusantara menjadi layanan katering profesional. Kami memahami bahwa makanan yang baik bukan hanya soal rasa, melainkan juga kebersihan proses, ketepatan waktu, dan keramahan pelayanan.',
  aboutImage: IMAGES.kitchen,
  aboutPillars: [
    {
      title: 'Komitmen Kualitas Bahan',
      description:
        'Belanja sayur, daging, dan bumbu segar langsung setiap subuh dari pemasok terpercaya tanpa bahan pengawet.',
    },
    {
      title: 'Standar Kebersihan Dapur',
      description:
        'Meja stainless steel food-grade, sarung tangan steril, penutup kepala, dan pemisahan area bahan mentah serta matang.',
    },
    {
      title: 'Pengiriman Tepat Waktu',
      description:
        'Manajemen jadwal masak terukur dengan boks termal agar hidangan tiba hangat sebelum acara dimulai.',
    },
    {
      title: 'Pelayanan Ramah & Fleksibel',
      description:
        'Konsultasi menu dan penyesuaian anggaran terbuka untuk karyawan kantor, sekolah, pengajian, hingga acara UMKM.',
    },
  ],
  contactTitle: 'Konsultasi Menu & Pemesanan Acara',
  contactSubtitle:
    'Tim Dapur Faizah siap membantu menyesuaikan menu dan anggaran terbaik untuk kantor, sekolah, instansi, maupun acara keluarga Anda.',
  address: 'Jl. Melati Asri No. 28, Kebayoran Baru, Jakarta Selatan 12140',
  operatingHours: 'Buka Setiap Hari · 06.00 – 20.00 WIB',
  whatsappNumber: WHATSAPP_NUMBER,
  whatsappDisplay: WHATSAPP_DISPLAY,
  contactEmail: 'halo@dapurfaizah.id',
  instagramUrl: 'https://instagram.com/dapurfaizah.id',
  facebookUrl: 'https://facebook.com/dapurfaizah.id',
  tiktokUrl: 'https://tiktok.com/@dapurfaizah.id',
  mapsQuery: 'Kebayoran Baru Jakarta Selatan',
  isPublished: true,
};

export const MENU_CATEGORIES: MenuCategory[] = [
  'Semua',
  'Nasi Kotak',
  'Catering Harian',
  'Snack Box',
  'Tumpeng',
  'Paket Acara',
  'Minuman',
];

export const EDITABLE_MENU_CATEGORIES: EditableMenuCategory[] = [
  'Nasi Kotak',
  'Catering Harian',
  'Snack Box',
  'Tumpeng',
  'Paket Acara',
  'Minuman',
];

export const FAVORITE_PACKAGES: FavoritePackage[] = [
  {
    id: 'pkg-hemat',
    name: 'Paket Hemat',
    subtitle: 'Praktis untuk rapat singkat, pengajian, & jumat berkah',
    price: 15000,
    unit: 'kotak',
    minOrder: 15,
    items: [
      'Nasi Putih Pulen',
      'Ayam Goreng / Bakar',
      'Tumis Sayur Harian',
      'Sambal Khas Rumahan',
      'Air Mineral Gelas',
    ],
    featured: false,
    image: IMAGES.nasiKotak,
    sortOrder: 1,
    isPublished: true,
  },
  {
    id: 'pkg-kantor',
    name: 'Paket Kantor',
    subtitle: 'Favorit makan siang karyawan, seminar, & instansi',
    price: 25000,
    unit: 'kotak',
    minOrder: 10,
    featured: true,
    items: [
      'Nasi Putih / Nasi Liwet',
      'Lauk Premium (Rendang / Ayam Serundeng)',
      'Sayur Segar & Perkedel',
      'Buah Potong Segar',
      'Snack Pendamping',
      'Air Mineral Botol',
    ],
    image: IMAGES.cateringHarian,
    sortOrder: 2,
    isPublished: true,
  },
  {
    id: 'pkg-acara',
    name: 'Paket Acara',
    subtitle: 'Sajian lengkap untuk syukuran, arisan, & resepsi',
    price: 35000,
    unit: 'porsi',
    minOrder: 20,
    featured: false,
    items: [
      'Nasi Putih / Kuning',
      'Ayam Bakar Madu atau Bebek Goreng',
      'Sayur Capcay / Urap',
      'Buah Segar Musiman',
      'Kue Tradisional Pilihan',
      'Minuman Kemasan Segar',
    ],
    image: IMAGES.paketAcara,
    sortOrder: 3,
    isPublished: true,
  },
  {
    id: 'pkg-tumpeng-mini',
    name: 'Paket Tumpeng Syukuran',
    subtitle: 'Tumpeng tampah estetik untuk 15–20 porsi kebersamaan',
    price: 450000,
    unit: 'tampah',
    minOrder: 1,
    featured: false,
    items: [
      'Nasi Kuning Harum Santan',
      'Ayam Goreng Lengkuas',
      'Telur Balado & Perkedel',
      'Urap Sayur & Tempe Orek',
      'Sambal Terasi & Kerupuk Udang',
      'Hiasan Daun Pisang Segar',
    ],
    image: IMAGES.tumpeng,
    sortOrder: 4,
    isPublished: true,
  },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'nk-serundeng',
    name: 'Nasi Kotak Ayam Serundeng',
    category: 'Nasi Kotak',
    description:
      'Nasi putih pulen, ayam goreng serundeng kelapa gurih, tumis buncis wortel, sambal terasi, dan buah jeruk.',
    price: 22000,
    unit: 'kotak',
    minOrder: 10,
    image: IMAGES.nasiKotak,
    popular: true,
    sortOrder: 1,
    isPublished: true,
  },
  {
    id: 'nk-rendang',
    name: 'Nasi Kotak Rendang Istimewa',
    category: 'Nasi Kotak',
    description:
      'Daging sapi empuk bumbu rendang Minang autentik, sayur nangka muda, telur balado, dan sambal ijo.',
    price: 32000,
    unit: 'kotak',
    minOrder: 10,
    image: IMAGES.paketAcara,
    popular: false,
    sortOrder: 2,
    isPublished: true,
  },
  {
    id: 'ch-keluarga',
    name: 'Catering Harian Keluarga (5 Hari)',
    category: 'Catering Harian',
    description:
      'Paket rantang/box harian higienis: 1 lauk utama, 1 lauk pendamping, sayur kuah segar, sambal, dan buah potong.',
    price: 24000,
    unit: 'porsi/hari',
    minOrder: 5,
    image: IMAGES.cateringHarian,
    popular: true,
    sortOrder: 3,
    isPublished: true,
  },
  {
    id: 'ch-kantor',
    name: 'Catering Harian Karyawan Kantor',
    category: 'Catering Harian',
    description:
      'Menu bergizi seimbang berganti setiap hari agar makan siang tim tidak bosan. Gratis ongkir area langganan.',
    price: 20000,
    unit: 'kotak',
    minOrder: 10,
    image: IMAGES.packing,
    popular: false,
    sortOrder: 4,
    isPublished: true,
  },
  {
    id: 'sb-nusantara',
    name: 'Snack Box Nusantara (4 Kue)',
    category: 'Snack Box',
    description:
      'Berisi risoles mayo renyah, lemper ayam daun pisang, pastel sayur gurih, kue lapis legit, dan air mineral.',
    price: 14000,
    unit: 'box',
    minOrder: 20,
    image: IMAGES.snackBox,
    popular: true,
    sortOrder: 5,
    isPublished: true,
  },
  {
    id: 'sb-rapat',
    name: 'Snack Box Eksekutif Rapat',
    category: 'Snack Box',
    description:
      'Kombinasi 3 kue premium pilihan (kroket daging, sus vla vanilla, brownies panggang) dengan kemasan kraft rapi.',
    price: 18500,
    unit: 'box',
    minOrder: 15,
    image: IMAGES.snackBox,
    popular: false,
    sortOrder: 6,
    isPublished: true,
  },
  {
    id: 'tp-komplit-20',
    name: 'Tumpeng Kuning Komplit (20 Porsi)',
    category: 'Tumpeng',
    description:
      'Nasi tumpeng kuning harum kunyit dan daun jeruk dengan 7 macam lauk tradisional lengkap di tampah bambu.',
    price: 550000,
    unit: 'tampah',
    minOrder: 1,
    image: IMAGES.tumpeng,
    popular: true,
    sortOrder: 7,
    isPublished: true,
  },
  {
    id: 'tp-mini-personal',
    name: 'Tumpeng Mini Personal Box',
    category: 'Tumpeng',
    description:
      'Porsi individu cantik untuk ulang tahun, peresmian kantor, atau hantaran syukuran keluarga.',
    price: 35000,
    unit: 'box',
    minOrder: 10,
    image: IMAGES.tumpeng,
    popular: false,
    sortOrder: 8,
    isPublished: true,
  },
  {
    id: 'pa-prasmanan',
    name: 'Prasmanan Keluarga & Pengajian',
    category: 'Paket Acara',
    description:
      'Layanan prasmanan lengkap pemanas chafing dish: nasi, rendang/ayam bakar, capcay, udang goreng, kerupuk, buah.',
    price: 45000,
    unit: 'porsi',
    minOrder: 30,
    image: IMAGES.paketAcara,
    popular: false,
    sortOrder: 9,
    isPublished: true,
  },
  {
    id: 'pa-pernikahan',
    name: 'Paket Resepsi & Khitanan Rumahan',
    category: 'Paket Acara',
    description:
      'Paket lengkap dengan dekorasi meja saji bersih, peralatan makan keramik, dan pramusaji ramah berpengalaman.',
    price: 58000,
    unit: 'porsi',
    minOrder: 50,
    image: IMAGES.hero,
    popular: false,
    sortOrder: 10,
    isPublished: true,
  },
  {
    id: 'mn-herbal',
    name: 'Kunyit Asam & Es Jeruk Segar',
    category: 'Minuman',
    description:
      'Minuman segar botol 250ml tanpa pemanis buatan. Pilihan: Kunyit Asam tradisional, Es Jeruk Peras, atau Es Teh Melati.',
    price: 8000,
    unit: 'botol',
    minOrder: 15,
    image: IMAGES.minuman,
    popular: false,
    sortOrder: 11,
    isPublished: true,
  },
  {
    id: 'mn-teh-tarik',
    name: 'Paket Minuman Acara Dingin',
    category: 'Minuman',
    description:
      'Es teh manis melati dan infused water lemon mint dalam kemasan botol higienis tersegel untuk melengkapi nasi kotak.',
    price: 6500,
    unit: 'botol',
    minOrder: 20,
    image: IMAGES.minuman,
    popular: false,
    sortOrder: 12,
    isPublished: true,
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Sajian Tumpeng Kuning Spesial',
    category: 'Tumpeng',
    caption:
      'Pesanan Tumpeng 20 porsi untuk peresmian cabang kantor dengan lauk komplit dan hiasan segar.',
    image: IMAGES.tumpeng,
    aspectClass: 'aspect-[4/3]',
    sortOrder: 1,
    isPublished: true,
  },
  {
    id: 'gal-2',
    title: 'Nasi Kotak Ayam Serundeng Harian',
    category: 'Nasi Kotak',
    caption: 'Dikemas hangat dengan sekat higienis, sambal terpisah, dan potongan buah segar.',
    image: IMAGES.nasiKotak,
    aspectClass: 'aspect-square',
    sortOrder: 2,
    isPublished: true,
  },
  {
    id: 'gal-3',
    title: 'Proses Produksi Dapur Higienis',
    category: 'Proses Produksi',
    caption:
      'Tim dapur menggunakan sarung tangan food-grade, apron bersih, dan penutup kepala saat pengemasan.',
    image: IMAGES.kitchen,
    aspectClass: 'aspect-[16/10]',
    sortOrder: 3,
    isPublished: true,
  },
  {
    id: 'gal-4',
    title: 'Snack Box Jajanan Pasar Nusantara',
    category: 'Snack Box',
    caption: 'Kue basah dan gorengan dibuat subuh hari sehingga tetap renyah dan lembut saat rapat pagi.',
    image: IMAGES.snackBox,
    aspectClass: 'aspect-[4/3]',
    sortOrder: 4,
    isPublished: true,
  },
  {
    id: 'gal-5',
    title: 'Pengemasan & Pengiriman Tepat Waktu',
    category: 'Pengiriman Pesanan',
    caption: 'Pesanan ditata dalam boks termal agar suhu masakan terjaga hingga tiba di lokasi acara.',
    image: IMAGES.packing,
    aspectClass: 'aspect-[4/3]',
    sortOrder: 5,
    isPublished: true,
  },
  {
    id: 'gal-6',
    title: 'Hidangan Prasmanan Acara Keluarga',
    category: 'Paket Acara',
    caption: 'Menu prasmanan hangat untuk acara syukuran, pengajian, dan pertemuan instansi.',
    image: IMAGES.paketAcara,
    aspectClass: 'aspect-[4/5]',
    sortOrder: 6,
    isPublished: true,
  },
  {
    id: 'gal-7',
    title: 'Menu Harian Rantang & Box Keluarga',
    category: 'Catering Harian',
    caption:
      'Masakan rumahan rendah minyak berlebih, cocok untuk konsumsi rutin keluarga dan anak sekolah.',
    image: IMAGES.cateringHarian,
    aspectClass: 'aspect-[4/3]',
    sortOrder: 7,
    isPublished: true,
  },
  {
    id: 'gal-8',
    title: 'Minuman Segar Pendamping Paket',
    category: 'Minuman',
    caption: 'Racikan minuman tradisional dan teh melati dingin dalam kemasan botol higienis.',
    image: IMAGES.minuman,
    aspectClass: 'aspect-square',
    sortOrder: 8,
    isPublished: true,
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'testi-1',
    name: 'Ratna Puspitasari',
    role: 'Kepala Bagian Umum',
    organization: 'Instansi Dinas Pendidikan Kota',
    rating: 5,
    quote:
      'Sebelumnya kami sering terkendala katering rapat yang datang terlambat. Sejak beralih ke Dapur Faizah untuk 120 nasi kotak rapat mingguan, pengiriman selalu tiba 30 menit lebih awal dengan rasa masakan rumahan yang konsisten disukai seluruh peserta.',
    initials: 'RP',
    orderContext: '120 Nasi Kotak · Langganan Rapat Bulanan',
    sortOrder: 1,
    isPublished: true,
  },
  {
    id: 'testi-2',
    name: 'Hendra Wijaya',
    role: 'HR & People Operations',
    organization: 'PT Kreasi Digital Nusantara',
    rating: 5,
    quote:
      'Menu makan siang tim kami dulu monoton dan cepat bikin bosan. Dapur Faizah menghadirkan variasi menu harian dan snack box pagi yang segar, porsi pas, serta harga sangat ramah anggaran kantor.',
    initials: 'HW',
    orderContext: '45 Porsi/Hari · Catering Harian Kantor',
    sortOrder: 2,
    isPublished: true,
  },
  {
    id: 'testi-3',
    name: 'Ustadzah Siti Aminah',
    role: 'Koordinator Majelis Taklim',
    organization: 'Pengajian Ibu-Ibu Al-Ikhlas',
    rating: 5,
    quote:
      'Kami memesan 80 Paket Hemat dan 2 Tumpeng Komplit untuk acara santunan. Kemasan bersih rapi, ayamnya empuk, sambalnya pas, dan semua tamu menanyakan dari mana kateringnya.',
    initials: 'SA',
    orderContext: '80 Paket Hemat & 2 Tumpeng · Pengajian',
    sortOrder: 3,
    isPublished: true,
  },
  {
    id: 'testi-4',
    name: 'Dewi Kartika',
    role: 'Panitia Acara Keluarga',
    organization: 'Syukuran & Aqiqah Jakarta Selatan',
    rating: 5,
    quote:
      'Proses pemesanan lewat WhatsApp sangat responsif dan fleksibel menyesuaikan menu untuk lansia maupun anak-anak. Prasmanan keluarga berjalan lancar tanpa sisa rasa khawatir.',
    initials: 'DK',
    orderContext: '60 Porsi Prasmanan · Acara Keluarga',
    sortOrder: 4,
    isPublished: true,
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Minimal order berapa porsi untuk pemesanan?',
    answer:
      'Untuk Nasi Kotak dan Catering Harian minimal pemesanan mulai 10 kotak/porsi (Paket Hemat minimal 15 kotak). Snack Box minimal 20 box, Paket Prasmanan minimal 30 porsi, dan Tumpeng Tampah dapat dipesan mulai 1 tampah.',
    sortOrder: 1,
    isPublished: true,
  },
  {
    id: 'faq-2',
    question: 'Apakah bisa pesan mendadak (H-1 atau hari yang sama)?',
    answer:
      'Untuk pesanan mendadak H-1 kami masih dapat melayani hingga 50 kotak tergantung jadwal dapur hari tersebut. Untuk hasil terbaik dan pilihan menu terlengkap, kami sarankan pemesanan minimal H-2 atau H-3 sebelum acara.',
    sortOrder: 2,
    isPublished: true,
  },
  {
    id: 'faq-3',
    question: 'Apakah menerima pengiriman ke luar kota atau luar area?',
    answer:
      'Area layanan utama kami mencakup Jabodetabek dan sekitarnya dengan armada pengiriman khusus boks termal. Untuk pesanan jumlah besar ke wilayah penyangga atau luar kota terdekat, silakan konsultasikan via WhatsApp agar kami atur logistik pengiriman agar makanan tetap segar.',
    sortOrder: 3,
    isPublished: true,
  },
  {
    id: 'faq-4',
    question: 'Apakah tersedia menu custom sesuai anggaran dan kebutuhan diet?',
    answer:
      'Ya, tersedia. Anda dapat menyesuaikan pilihan lauk, tingkat kepedasan, menu rendah garam/gula untuk lansia, menu ramah anak sekolah, hingga penyesuaian budget instansi atau UMKM.',
    sortOrder: 4,
    isPublished: true,
  },
  {
    id: 'faq-5',
    question: 'Apakah semua masakan terjamin Halal dan higienis?',
    answer:
      '100% bahan baku bersertifikat Halal, dimasak setiap pagi menggunakan bahan segar pasar pilihan, tanpa pengawet, dengan standar dapur bersih menggunakan sarung tangan food-grade dan penutup kepala.',
    sortOrder: 5,
    isPublished: true,
  },
];

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildWhatsAppUrl(message: string, phoneNumber: string = WHATSAPP_NUMBER): string {
  const sanitized = phoneNumber.replace(/[^0-9]/g, '') || WHATSAPP_NUMBER;
  return `https://wa.me/${sanitized}?text=${encodeURIComponent(message)}`;
}
