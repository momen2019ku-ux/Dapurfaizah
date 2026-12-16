import React, {useState} from 'react';
import {
  ChevronDown,
  Clock,
  Edit3,
  HeartHandshake,
  Plus,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {FaqItem, SiteContentSettings} from '../data/cateringData';
import {ResilientImage} from './ResilientImage';

const PILLAR_ICONS = [Sparkles, ShieldCheck, Clock, HeartHandshake];

interface AboutAndFaqSectionProps {
  siteContent: SiteContentSettings;
  faqItems: FaqItem[];
  canEdit?: boolean;
  onEditAbout?: () => void;
  onAddFaq?: () => void;
  onEditFaq?: (id: string) => void;
}

export const AboutAndFaqSection: React.FC<AboutAndFaqSectionProps> = ({
  siteContent,
  faqItems,
  canEdit = false,
  onEditAbout,
  onAddFaq,
  onEditFaq,
}) => {
  const [openFaqId, setOpenFaqId] = useState<string>(faqItems[0]?.id || '');

  return (
    <section
      id="tentang"
      className="py-14 sm:py-20 bg-white dark:bg-[#131914] border-y border-neutral-200/70 dark:border-neutral-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-20">
        {/* Tentang Kami */}
        <div>
          {canEdit && onEditAbout && (
            <div className="mb-4 flex justify-end">
              <button
                type="button"
                onClick={onEditAbout}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#FFB300] text-[#212121] text-xs font-bold shadow-sm hover:brightness-95 transition cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Tentang Kami</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-3xl overflow-hidden border border-neutral-200/80 dark:border-neutral-800 shadow-sm min-h-[260px] lg:h-full">
                <ResilientImage
                  src={siteContent.aboutImage}
                  alt={siteContent.aboutTitle}
                  containerClassName="w-full h-full"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs sm:text-sm font-semibold text-[#2E7D32] dark:text-[#66BB6A]">
                {siteContent.aboutEyebrow}
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#212121] dark:text-[#F4F7F4] text-balance">
                {siteContent.aboutTitle}
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-neutral-600 dark:text-neutral-300">
                {siteContent.aboutDescription}
              </p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {siteContent.aboutPillars.map((pillar, idx) => {
                  const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
                  return (
                    <div key={`${pillar.title}-${idx}`} className="space-y-1.5">
                      <div className="inline-flex items-center gap-2 text-[#2E7D32] dark:text-[#66BB6A]">
                        <Icon className="w-4 h-4 shrink-0" />
                        <h3 className="font-display text-sm font-bold text-[#212121] dark:text-[#F4F7F4]">
                          {pillar.title}
                        </h3>
                      </div>
                      <p className="text-xs sm:text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                        {pillar.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Accordion */}
        <div id="faq" className="pt-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs sm:text-sm font-semibold text-[#2E7D32] dark:text-[#66BB6A]">
                Pertanyaan Umum
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#212121] dark:text-[#F4F7F4]">
                Informasi &amp; Tanya Jawab (FAQ)
              </h2>
            </div>

            {canEdit && onAddFaq && (
              <button
                type="button"
                onClick={onAddFaq}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-[#FFB300] text-[#212121] text-xs font-bold shadow-sm hover:brightness-95 transition whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah FAQ</span>
              </button>
            )}
          </div>

          <div className="mt-8 divide-y divide-neutral-200 dark:divide-neutral-800 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-[#FAFAFA] dark:bg-[#171F19]">
            {faqItems.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="relative">
                  <div className="flex items-center">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                      className="flex-1 min-h-[56px] px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left font-display text-sm sm:text-base font-semibold text-[#212121] dark:text-[#F4F7F4] hover:text-[#2E7D32] dark:hover:text-[#66BB6A] transition-colors cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`w-5 h-5 shrink-0 text-neutral-500 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#2E7D32] dark:text-[#66BB6A]' : ''
                        }`}
                      />
                    </button>

                    {canEdit && onEditFaq && (
                      <button
                        type="button"
                        onClick={() => onEditFaq(faq.id)}
                        className="mr-4 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFB300] text-[#212121] text-xs font-bold shrink-0 hover:brightness-95 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    )}
                  </div>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
