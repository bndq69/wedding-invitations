import React from 'react';
import { Palette } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { THEME_LIST } from '../../themes/themes';
import type { ThemeId } from '../../types/wedding';

export const DemoSwitcher: React.FC<{
  activeTheme: ThemeId;
  onSelectTheme: (theme: ThemeId) => void;
}> = ({ activeTheme, onSelectTheme }) => {
  const { lang, t } = useLanguage();

  return (
    <div className="fixed bottom-4 inset-x-0 z-40 px-3 flex justify-center pointer-events-none">
      <div className="pointer-events-auto max-w-full overflow-x-auto bg-neutral-900/95 text-white backdrop-blur-md border border-white/15 rounded-2xl shadow-2xl px-3 py-2 flex items-center gap-2">
        <div className="flex items-center gap-1.5 px-2 text-xs font-semibold text-amber-300 shrink-0">
          <Palette className="w-4 h-4" />
          <span>{t.demoBadge}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {THEME_LIST.map((th) => {
            const isActive = th.id === activeTheme;
            return (
              <button
                key={th.id}
                type="button"
                onClick={() => onSelectTheme(th.id)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap flex items-center gap-1.5 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-white text-neutral-900 font-bold shadow-sm'
                    : 'bg-white/10 text-neutral-200 hover:bg-white/20'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-white/40 shrink-0"
                  style={{ backgroundColor: th.accent }}
                />
                <span>{lang === 'ar' ? th.nameAr : th.nameEn}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
