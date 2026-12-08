import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { ThemeConfig } from '../../themes/themes';
import type { WeddingPhoto } from '../../types/wedding';
import { getSectionCardStyle, ThemeDivider } from '../Ornaments';

function getGalleryGridClass(count: number): string {
  if (count === 1) return 'grid-cols-1 max-w-sm mx-auto';
  if (count === 2) return 'grid-cols-2 max-w-xl mx-auto';
  if (count === 4 || count >= 7) return 'grid-cols-2 sm:grid-cols-4';
  return 'grid-cols-2 sm:grid-cols-3';
}

export const GallerySection: React.FC<{
  photos: WeddingPhoto[];
  theme: ThemeConfig;
}> = ({ photos, theme }) => {
  const { lang, t } = useLanguage();
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  useEffect(() => {
    if (activeIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveIdx(null);
      } else if (e.key === 'ArrowLeft' && photos.length > 1) {
        setActiveIdx((prev) => (prev === null ? null : (prev - 1 + photos.length) % photos.length));
      } else if (e.key === 'ArrowRight' && photos.length > 1) {
        setActiveIdx((prev) => (prev === null ? null : (prev + 1) % photos.length));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIdx, photos.length]);

  if (photos.length === 0) return null;

  const headingFont = lang === 'ar' ? theme.headingFontAr : theme.headingFontEn;

  const showPrev = () => {
    if (activeIdx === null) return;
    setActiveIdx((activeIdx - 1 + photos.length) % photos.length);
  };
  const showNext = () => {
    if (activeIdx === null) return;
    setActiveIdx((activeIdx + 1) % photos.length);
  };

  return (
    <section
      className="p-6 sm:p-8 border text-center"
      style={getSectionCardStyle(theme)}
    >
      <h2
        className="text-2xl sm:text-3xl font-bold"
        style={{ fontFamily: headingFont, color: theme.accent }}
      >
        {t.galleryTitle}
      </h2>
      <ThemeDivider theme={theme} />

      <div className={`grid ${getGalleryGridClass(photos.length)} gap-3 mt-4`}>
        {photos.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setActiveIdx(idx)}
            className="group relative aspect-[4/5] rounded-xl overflow-hidden border cursor-pointer focus:outline-none"
            style={{ borderColor: theme.border }}
          >
            <img
              src={photo.dataUrl}
              alt={`Wedding photo ${idx + 1}`}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </button>
        ))}
      </div>

      {activeIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setActiveIdx(null)}
        >
          <button
            type="button"
            aria-label="Close"
            onClick={() => setActiveIdx(null)}
            className="absolute top-4 end-4 p-2 rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrev();
                }}
                className="absolute start-3 sm:start-6 p-2.5 rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                aria-label="Next"
                onClick={(e) => {
                  e.stopPropagation();
                  showNext();
                }}
                className="absolute end-3 sm:end-6 p-2.5 rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <img
            src={photos[activeIdx].dataUrl}
            alt={`Wedding photo ${activeIdx + 1}`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-full rounded-xl object-contain"
          />
        </div>
      )}
    </section>
  );
};
