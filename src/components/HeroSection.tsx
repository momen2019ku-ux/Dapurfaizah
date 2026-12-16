import React from 'react';
import {motion} from 'motion/react';
import {ArrowRight, CheckCircle2, Edit3, Utensils} from 'lucide-react';
import {SiteContentSettings} from '../data/cateringData';
import {ResilientImage} from './ResilientImage';

interface HeroSectionProps {
  siteContent: SiteContentSettings;
  onOpenOrderModal: () => void;
  canEdit?: boolean;
  onEditHero?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  siteContent,
  onOpenOrderModal,
  canEdit = false,
  onEditHero,
}) => {
  return (
    <section
      id="beranda"
      className="relative overflow-hidden pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-16 lg:pb-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {canEdit && onEditHero && (
          <div className="mb-4 flex justify-end">
            <button
              type="button"
              onClick={onEditHero}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#FFB300] text-[#212121] text-xs font-bold shadow-sm hover:brightness-95 transition cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Bagian Beranda</span>
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Editorial Column */}
          <motion.div
            initial={{opacity: 0, y: 16}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#2E7D32] dark:text-[#66BB6A] mb-3">
              {siteContent.brandTagline}
            </p>

            <h1 className="font-display text-[clamp(2rem,4vw,3.5rem)] font-bold leading-[1.12] tracking-tight text-[#212121] dark:text-[#F4F7F4] text-balance">
              {siteContent.heroTitle}
            </h1>

            <p className="mt-5 text-base sm:text-lg leading-relaxed text-neutral-600 dark:text-neutral-300 max-w-xl">
              {siteContent.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onOpenOrderModal}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-sm sm:text-base font-semibold shadow-sm transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{siteContent.heroPrimaryCta}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#menu"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#171F19] hover:border-[#2E7D32] dark:hover:border-[#66BB6A] text-[#212121] dark:text-[#F4F7F4] text-sm sm:text-base font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Utensils className="w-4 h-4 text-[#FFB300]" />
                <span>{siteContent.heroSecondaryCta}</span>
              </a>
            </div>
          </motion.div>

          {/* Right Media Column */}
          <motion.div
            initial={{opacity: 0, scale: 0.98}}
            animate={{opacity: 1, scale: 1}}
            transition={{duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-6 flex"
          >
            <div className="relative w-full rounded-3xl overflow-hidden shadow-md border border-neutral-200/70 dark:border-neutral-800 min-h-[280px] sm:min-h-[380px] lg:h-full">
              <ResilientImage
                src={siteContent.heroImage}
                alt={siteContent.heroTitle}
                priority
                containerClassName="w-full h-full"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
              />
              <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7 text-white">
                <p className="text-xs font-medium text-[#FFB300]">
                  {siteContent.heroBannerEyebrow}
                </p>
                <p className="mt-1 font-display text-lg sm:text-xl font-semibold">
                  {siteContent.heroBannerCaption}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Trust Strip below hero split */}
        <div className="mt-10 sm:mt-14 pt-8 border-t border-neutral-200/80 dark:border-neutral-800/80 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {siteContent.trustItems.map((item, idx) => (
            <div key={`${item.label}-${idx}`} className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#2E7D32] dark:text-[#66BB6A] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-sm sm:text-base font-semibold text-[#212121] dark:text-[#F4F7F4]">
                  {item.label}
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
