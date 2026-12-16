import React, {useEffect, useState} from 'react';
import {ChevronLeft, ChevronRight, Edit3, Plus, Quote, Star} from 'lucide-react';
import {TestimonialItem} from '../data/cateringData';

interface TestimonialsSectionProps {
  testimonials: TestimonialItem[];
  canEdit?: boolean;
  onAddTestimonial?: () => void;
  onEditTestimonial?: (id: string) => void;
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  testimonials,
  canEdit = false,
  onAddTestimonial,
  onEditTestimonial,
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const safeLength = Math.max(1, testimonials.length);
  const safeIndex = activeSlide >= safeLength ? 0 : activeSlide;

  useEffect(() => {
    if (isPaused || testimonials.length <= 1) return;
    const interval = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % testimonials.length);
    }, 5500);
    return () => window.clearInterval(interval);
  }, [isPaused, testimonials.length]);

  const item = testimonials[safeIndex];
  if (!item) return null;

  return (
    <section id="testimoni" className="py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold text-[#2E7D32] dark:text-[#66BB6A]">
              Kepercayaan Pelanggan
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#212121] dark:text-[#F4F7F4] text-balance">
              Cerita dari Keluarga, Kantor, &amp; Instansi
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canEdit && onAddTestimonial && (
              <button
                type="button"
                onClick={onAddTestimonial}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#FFB300] text-[#212121] text-xs font-bold shadow-sm hover:brightness-95 transition whitespace-nowrap shrink-0 cursor-pointer mr-1"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Testimoni</span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                setActiveSlide((prev) => (prev - 1 + testimonials.length) % testimonials.length)
              }
              aria-label="Testimoni sebelumnya"
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#171F19] text-neutral-700 dark:text-neutral-200 hover:border-[#2E7D32] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveSlide((prev) => (prev + 1) % testimonials.length)}
              aria-label="Testimoni berikutnya"
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#171F19] text-neutral-700 dark:text-neutral-200 hover:border-[#2E7D32] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
          className="relative mt-8 rounded-3xl bg-white dark:bg-[#171F19] border border-neutral-200/80 dark:border-neutral-800 p-6 sm:p-10 shadow-sm"
        >
          {canEdit && onEditTestimonial && (
            <button
              type="button"
              onClick={() => onEditTestimonial(item.id)}
              className="absolute top-4 right-4 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFB300] text-[#212121] text-xs font-bold shadow-sm hover:brightness-95 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Testimoni</span>
            </button>
          )}

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="flex-1">
              <div
                className="flex items-center gap-1 text-[#FFB300]"
                aria-label={`Rating ${item.rating} dari 5 bintang`}
              >
                {Array.from({length: item.rating}).map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-[#FFB300]" />
                ))}
                <span className="ml-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  {item.orderContext}
                </span>
              </div>

              <blockquote className="mt-5 text-base sm:text-xl leading-relaxed text-[#212121] dark:text-[#F4F7F4] font-medium">
                <Quote className="w-7 h-7 text-[#2E7D32]/25 dark:text-[#66BB6A]/30 mb-3" />
                &ldquo;{item.quote}&rdquo;
              </blockquote>

              <div className="mt-6 flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-full bg-[#2E7D32] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                  {item.initials}
                </div>
                <div>
                  <p className="font-display text-sm sm:text-base font-bold text-[#212121] dark:text-[#F4F7F4]">
                    {item.name}
                  </p>
                  <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
                    {item.role} · {item.organization}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
            <div className="flex items-center gap-2" role="tablist" aria-label="Pilih slide testimoni">
              {testimonials.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === safeIndex}
                  aria-label={`Lihat testimoni ${t.name}`}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === safeIndex
                      ? 'w-7 bg-[#2E7D32] dark:bg-[#66BB6A]'
                      : 'w-2.5 bg-neutral-300 dark:bg-neutral-700 hover:bg-neutral-400'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
              {safeIndex + 1} / {testimonials.length}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
