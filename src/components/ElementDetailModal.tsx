import React from 'react';
import { X, Droplets, Flame, Box, Globe2, Atom } from 'lucide-react';
import { ChemicalElement } from '../types';
import { CATEGORY_META } from '../data/categories';
import { getTranslations } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { getElementMasteryPercent } from '../utils/srs';

interface ElementDetailModalProps {
  element: ChemicalElement | null;
  onClose: () => void;
}

export const ElementDetailModal: React.FC<ElementDetailModalProps> = ({ element, onClose }) => {
  const { progress } = useAppStore();
  if (!element) return null;

  const lang = progress.language;
  const t = getTranslations(lang);
  const cat = CATEGORY_META[element.category];
  const masteryPct = getElementMasteryPercent(progress.mastery[element.number]);

  const StateIcon =
    element.state === 'gas' ? Flame : element.state === 'liquid' ? Droplets : Box;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl border border-slate-100 overflow-hidden animate-pop-in max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`p-6 border-b ${cat.bg} ${cat.border} relative`}>
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-slate-700 flex items-center justify-center shadow-xs cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-white/90 border-2 border-white shadow-md flex flex-col items-center justify-center shrink-0">
              <span className="text-xs font-extrabold text-slate-500 leading-none">
                {element.number}
              </span>
              <span className="text-3xl font-black text-slate-900 leading-tight">
                {element.symbol}
              </span>
              <span className="text-[10px] font-bold text-slate-500 font-mono-code">
                {element.atomicMass}
              </span>
            </div>

            <div>
              <span
                className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-extrabold text-white mb-1.5 ${cat.badgeBg}`}
              >
                {cat.name[lang]}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                {element.name[lang]}
              </h2>
              <p className="text-xs font-bold text-slate-600 mt-0.5">
                {t.table.iupacName}: {element.iupacName[lang]}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Summary */}
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/70">
            <p className="text-sm sm:text-base font-semibold text-slate-700 leading-relaxed">
              {element.summary[lang]}
            </p>
          </div>

          {/* Key Properties Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-slate-200 p-3.5">
              <div className="text-xs font-bold text-slate-400">{t.table.atomicNumber}</div>
              <div className="text-lg font-black text-slate-900 mt-0.5">{element.number}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 p-3.5">
              <div className="text-xs font-bold text-slate-400">{t.table.atomicMass}</div>
              <div className="text-lg font-black text-slate-900 font-mono-code mt-0.5">
                {element.atomicMass} u
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 p-3.5">
              <div className="text-xs font-bold text-slate-400">{t.table.state}</div>
              <div className="text-sm font-black text-slate-900 mt-1 flex items-center gap-1.5">
                <StateIcon className="w-4 h-4 text-emerald-600" />
                {t.table.states[element.state]}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 p-3.5">
              <div className="text-xs font-bold text-slate-400">{t.table.groupPeriod}</div>
              <div className="text-sm font-black text-slate-900 mt-1 flex items-center gap-1.5">
                <Atom className="w-4 h-4 text-sky-600" />
                {element.group} / {element.period}
              </div>
            </div>
          </div>

          {/* 3 Languages */}
          <div className="rounded-2xl border border-slate-200 p-4">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
              <Globe2 className="w-4 h-4" />
              {t.table.namesIn3Langs}
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-slate-50 p-2">
                <div className="text-[10px] font-extrabold text-slate-400">CATALÀ</div>
                <div className="text-sm font-black text-slate-800 truncate">{element.name.ca}</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-2">
                <div className="text-[10px] font-extrabold text-slate-400">ESPAÑOL</div>
                <div className="text-sm font-black text-slate-800 truncate">{element.name.es}</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-2">
                <div className="text-[10px] font-extrabold text-slate-400">ENGLISH</div>
                <div className="text-sm font-black text-slate-800 truncate">{element.name.en}</div>
              </div>
            </div>
          </div>

          {/* Mastery Bar */}
          <div>
            <div className="flex justify-between text-xs font-extrabold text-slate-500 mb-1.5">
              <span>{t.table.masteryLevel}</span>
              <span className="text-emerald-600">{masteryPct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${masteryPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
