import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Palette } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { THEME_LIST } from '../../themes/themes';
import type { ThemeId } from '../../types/wedding';

export const DemoSwitcher: React.FC<{
  activeTheme: ThemeId;
  onSelectTheme: (theme: ThemeId) => void;
}> = ({ activeTheme, onSelectTheme }) => {
  const { lang, t } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="fixed bottom-3 inset-x-0 z-40 px-3 flex justify-center pointer-events-none">
      <div className="pointer-events-auto w-full max-w-3xl bg-neutral-950/95 text-white backdrop-blur-md border border-white/15 rounded-2xl shadow-2xl px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
            <Palette className="w-4 h-4 shrink-0" />
            <span>{t.demoBadge}</span>
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="text-[11px] text-neutral-300 hover:text-white inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 cursor-pointer"
          >
            <span>{collapsed ? (lang === 'ar' ? 'إظهار' : 'Show') : lang === 'ar' ? 'تصغير' : 'Hide'}</span>
            {collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {!collapsed && (
          <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 md:flex md:flex-wrap md:justify-center gap-1.5">
            {THEME_LIST.map((th) => {
              const isActive = th.id === activeTheme;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => onSelectTheme(th.id)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer md:whitespace-nowrap ${
                    isActive
                      ? 'bg-white text-neutral-950 font-bold shadow-sm'
                      : 'bg-white/10 text-neutral-200 hover:bg-white/20'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-white/40 shrink-0"
                    style={{ backgroundColor: th.accent }}
                  />
                  <span className="truncate">{lang === 'ar' ? th.nameAr : th.nameEn}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
