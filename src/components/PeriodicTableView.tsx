import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { ChemicalElement, ElementCategory } from '../types';
import { ELEMENTS } from '../data/elements';
import { ALL_CATEGORIES, CATEGORY_META } from '../data/categories';
import { getTranslations } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { ElementDetailModal } from './ElementDetailModal';
import { isElementMastered } from '../utils/srs';

export const PeriodicTableView: React.FC = () => {
  const { progress } = useAppStore();
  const lang = progress.language;
  const t = getTranslations(lang);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ElementCategory | 'all'>('all');
  const [activeElement, setActiveElement] = useState<ChemicalElement | null>(null);

  const matchingIds = useMemo(() => {
    const q = search.trim().toLowerCase();
    return new Set(
      ELEMENTS.filter((el) => {
        const catOk = selectedCategory === 'all' || el.category === selectedCategory;
        if (!catOk) return false;
        if (!q) return true;
        return (
          el.symbol.toLowerCase().includes(q) ||
          String(el.number) === q ||
          el.name[lang].toLowerCase().includes(q) ||
          el.name.ca.toLowerCase().includes(q) ||
          el.name.es.toLowerCase().includes(q) ||
          el.name.en.toLowerCase().includes(q)
        );
      }).map((e) => e.number)
    );
  }, [search, selectedCategory, lang]);

  return (
    <div className="space-y-5 animate-pop-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">{t.table.title}</h1>
          <p className="text-sm font-semibold text-slate-500 mt-0.5">{t.table.subtitle}</p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.table.searchPlaceholder}
            className="w-full rounded-2xl border-2 border-slate-200 bg-white pl-10 pr-9 py-2.5 text-sm font-bold text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Legend */}
      <div className="flex flex-wrap gap-1.5">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-3 py-1.5 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
          }`}
        >
          {t.table.allCategories}
        </button>
        {ALL_CATEGORIES.map((catId) => {
          const meta = CATEGORY_META[catId];
          const active = selectedCategory === catId;
          return (
            <button
              key={catId}
              onClick={() => setSelectedCategory(active ? 'all' : catId)}
              className={`px-3 py-1.5 rounded-full text-xs font-extrabold border transition-all flex items-center gap-1.5 cursor-pointer ${
                active
                  ? `${meta.badgeBg} text-white border-transparent shadow-xs`
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: active ? '#ffffff' : meta.dot }}
              />
              {meta.name[lang]}
            </button>
          );
        })}
      </div>

      {/* Periodic Table Grid */}
      <div className="rounded-3xl bg-white border border-slate-200/80 p-3 sm:p-5 shadow-xs overflow-x-auto table-scroll">
        <div
          className="grid gap-1 sm:gap-1.5 min-w-[920px]"
          style={{
            gridTemplateColumns: 'repeat(18, minmax(0, 1fr))',
            gridTemplateRows: 'repeat(10, auto)',
          }}
        >
          {/* Spacer row 8 */}
          <div style={{ gridColumn: '1 / -1', gridRow: 8 }} className="h-3" />

          {/* Lanthanide & Actinide marker labels in col 3 */}
          <div
            style={{ gridColumn: 3, gridRow: 6 }}
            className="rounded-xl border-2 border-dashed border-purple-300 bg-purple-50/70 flex flex-col items-center justify-center p-1 text-center"
          >
            <span className="text-[10px] font-black text-purple-700">57–71</span>
            <span className="text-[8px] font-bold text-purple-500">La–Lu</span>
          </div>
          <div
            style={{ gridColumn: 3, gridRow: 7 }}
            className="rounded-xl border-2 border-dashed border-fuchsia-300 bg-fuchsia-50/70 flex flex-col items-center justify-center p-1 text-center"
          >
            <span className="text-[10px] font-black text-fuchsia-700">89–103</span>
            <span className="text-[8px] font-bold text-fuchsia-500">Ac–Lr</span>
          </div>

          {/* Series labels on rows 9 and 10 */}
          <div
            style={{ gridColumn: '1 / 4', gridRow: 9 }}
            className="flex items-center justify-end pr-2 text-[11px] font-extrabold text-purple-700"
          >
            {t.table.lanthanidesLabel}
          </div>
          <div
            style={{ gridColumn: '1 / 4', gridRow: 10 }}
            className="flex items-center justify-end pr-2 text-[11px] font-extrabold text-fuchsia-700"
          >
            {t.table.actinidesLabel}
          </div>

          {ELEMENTS.map((el) => {
            const meta = CATEGORY_META[el.category];
            const isMatch = matchingIds.has(el.number);
            const mastered = isElementMastered(progress.mastery[el.number]);

            return (
              <button
                key={el.number}
                onClick={() => setActiveElement(el)}
                style={{ gridColumn: el.gridCol, gridRow: el.gridRow }}
                className={`relative rounded-xl border p-1 sm:p-1.5 flex flex-col items-center justify-between text-center transition-all cursor-pointer min-h-[56px] sm:min-h-[64px] ${
                  meta.bg
                } ${meta.border} ${meta.text} ${
                  isMatch
                    ? 'opacity-100 hover:scale-105 hover:z-10 hover:shadow-md'
                    : 'opacity-20 grayscale'
                }`}
              >
                <div className="w-full flex items-center justify-between leading-none">
                  <span className="text-[9px] sm:text-[10px] font-extrabold opacity-75">
                    {el.number}
                  </span>
                  {mastered && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" title="Mastered" />
                  )}
                </div>
                <div className="text-sm sm:text-base font-black leading-none tracking-tight">
                  {el.symbol}
                </div>
                <div className="w-full truncate text-[8px] sm:text-[9px] font-bold opacity-85 leading-tight">
                  {el.name[lang]}
                </div>
                <div className="text-[7px] font-mono-code opacity-60 leading-none hidden sm:block">
                  {el.atomicMass}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <ElementDetailModal element={activeElement} onClose={() => setActiveElement(null)} />
    </div>
  );
};
