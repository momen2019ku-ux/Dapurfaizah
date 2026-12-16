import React, {useState} from 'react';
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import {SiteContentSettings, buildWhatsAppUrl} from '../data/cateringData';

interface ContactSectionProps {
  siteContent: SiteContentSettings;
  canEdit?: boolean;
  onEditContact?: () => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  siteContent,
  canEdit = false,
  onEditContact,
}) => {
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !whatsapp.trim() || !message.trim()) return;

    const waText = [
      'Halo Dapur Faizah, saya ingin berkonsultasi mengenai katering:',
      `Nama: ${name.trim()}`,
      `No. WhatsApp: ${whatsapp.trim()}`,
      email.trim() ? `Email: ${email.trim()}` : null,
      `Pesan: ${message.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');

    setSubmitted(true);
    const url = buildWhatsAppUrl(waText, siteContent.whatsappNumber);
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  const encodedMapsQuery = encodeURIComponent(siteContent.mapsQuery);

  return (
    <section id="kontak" className="py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold text-[#2E7D32] dark:text-[#66BB6A]">
              Hubungi Kami
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#212121] dark:text-[#F4F7F4] text-balance">
              {siteContent.contactTitle}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-neutral-600 dark:text-neutral-300">
              {siteContent.contactSubtitle}
            </p>
          </div>

          {canEdit && onEditContact && (
            <button
              type="button"
              onClick={onEditContact}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-[#FFB300] text-[#212121] text-xs font-bold shadow-sm hover:brightness-95 transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Kontak &amp; Peta</span>
            </button>
          )}
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Contact Form */}
          <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#171F19] border border-neutral-200/80 dark:border-neutral-800 p-6 sm:p-8 shadow-sm">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#212121] dark:text-[#F4F7F4]">
              Kirim Pesan Cepat
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
              Pesan akan diteruskan langsung ke WhatsApp admin Dapur Faizah.
            </p>

            {submitted && (
              <div
                role="status"
                className="mt-5 rounded-xl bg-[#2E7D32]/10 dark:bg-[#2E7D32]/20 border border-[#2E7D32]/30 p-4 flex items-start gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-[#2E7D32] dark:text-[#66BB6A] shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-[#212121] dark:text-[#F4F7F4]">
                  <p className="font-semibold">Pesan siap dikirim melalui WhatsApp.</p>
                  <p className="mt-0.5 text-neutral-600 dark:text-neutral-300">
                    Jika tab WhatsApp tidak terbuka otomatis, klik tombol WhatsApp di samping.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs sm:text-sm font-medium text-[#212121] dark:text-neutral-200 mb-1.5"
                >
                  Nama Lengkap
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Ibu Rahma / PT Maju Bersama"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm text-[#212121] dark:text-[#F4F7F4] focus:outline-none focus:border-[#2E7D32] dark:focus:border-[#66BB6A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-wa"
                    className="block text-xs sm:text-sm font-medium text-[#212121] dark:text-neutral-200 mb-1.5"
                  >
                    Nomor WhatsApp
                  </label>
                  <input
                    id="contact-wa"
                    type="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm text-[#212121] dark:text-[#F4F7F4] focus:outline-none focus:border-[#2E7D32] dark:focus:border-[#66BB6A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs sm:text-sm font-medium text-[#212121] dark:text-neutral-200 mb-1.5"
                  >
                    Email (Opsional)
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@perusahaan.com"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm text-[#212121] dark:text-[#F4F7F4] focus:outline-none focus:border-[#2E7D32] dark:focus:border-[#66BB6A]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs sm:text-sm font-medium text-[#212121] dark:text-neutral-200 mb-1.5"
                >
                  Pesan atau Detail Acara
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tuliskan perkiraan jumlah porsi, tanggal acara, dan menu yang diinginkan..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200 dark:border-neutral-700 text-sm text-[#212121] dark:text-[#F4F7F4] focus:outline-none focus:border-[#2E7D32] dark:focus:border-[#66BB6A]"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Kirim Pesan via WhatsApp</span>
              </button>
            </form>
          </div>

          {/* Info + Google Maps + Social Media */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="rounded-3xl bg-white dark:bg-[#171F19] border border-neutral-200/80 dark:border-neutral-800 p-6 sm:p-8 shadow-sm space-y-5">
              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-[#2E7D32] dark:text-[#66BB6A] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-[#212121] dark:text-[#F4F7F4]">
                    Dapur Produksi &amp; Pengambilan
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-neutral-600 dark:text-neutral-300">
                    {siteContent.address}
                  </p>
                  <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                    {siteContent.operatingHours}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <a
                  href={buildWhatsAppUrl(
                    'Halo Dapur Faizah, saya ingin bertanya seputar layanan katering.',
                    siteContent.whatsappNumber,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200/80 dark:border-neutral-800 hover:border-[#2E7D32] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#2E7D32] dark:text-[#66BB6A] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">WhatsApp Admin</p>
                    <p className="text-sm font-semibold text-[#212121] dark:text-[#F4F7F4] truncate tabular-nums">
                      {siteContent.whatsappDisplay}
                    </p>
                  </div>
                </a>

                <a
                  href={`mailto:${siteContent.contactEmail}`}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#FAFAFA] dark:bg-[#0F1410] border border-neutral-200/80 dark:border-neutral-800 hover:border-[#2E7D32] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#2E7D32] dark:text-[#66BB6A] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">Email Resmi</p>
                    <p className="text-sm font-semibold text-[#212121] dark:text-[#F4F7F4] truncate">
                      {siteContent.contactEmail}
                    </p>
                  </div>
                </a>
              </div>

              {/* Social Media Channels */}
              <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800">
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-3">
                  Ikuti Update Menu &amp; Dokumentasi Acara
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={buildWhatsAppUrl('Halo Dapur Faizah!', siteContent.whatsappNumber)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#2E7D32]/10 text-[#1B5E20] dark:bg-[#2E7D32]/25 dark:text-[#81C784] text-xs font-semibold hover:bg-[#2E7D32]/20 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href={siteContent.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-[#212121] dark:text-neutral-200 hover:border-[#2E7D32] transition-colors"
                  >
                    <Instagram className="w-4 h-4" />
                    <span>Instagram</span>
                  </a>
                  <a
                    href={siteContent.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-[#212121] dark:text-neutral-200 hover:border-[#2E7D32] transition-colors"
                  >
                    <Facebook className="w-4 h-4" />
                    <span>Facebook</span>
                  </a>
                  <a
                    href={siteContent.tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-[#212121] dark:text-neutral-200 hover:border-[#2E7D32] transition-colors"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                    </svg>
                    <span>TikTok</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Google Maps Integration Card */}
            <div className="flex-1 rounded-3xl overflow-hidden bg-white dark:bg-[#171F19] border border-neutral-200/80 dark:border-neutral-800 shadow-sm flex flex-col min-h-[240px]">
              <iframe
                title="Lokasi Dapur Faizah di Google Maps"
                src={`https://maps.google.com/maps?q=${encodedMapsQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                loading="lazy"
                className="w-full flex-1 min-h-[200px] border-0"
              />
              <div className="px-5 py-3 flex items-center justify-between gap-3 bg-[#FAFAFA] dark:bg-[#131914] border-t border-neutral-200/70 dark:border-neutral-800">
                <span className="text-xs text-neutral-600 dark:text-neutral-300 truncate">
                  {siteContent.mapsQuery}
                </span>
                <a
                  href={`https://maps.google.com/?q=${encodedMapsQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E7D32] dark:text-[#66BB6A] hover:underline whitespace-nowrap shrink-0"
                >
                  <span>Buka Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
