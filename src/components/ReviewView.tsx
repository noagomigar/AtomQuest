import React from 'react';
import { CheckCircle2, Play, RotateCcw, AlertTriangle, Clock } from 'lucide-react';
import { ELEMENTS } from '../data/elements';
import { CATEGORY_META } from '../data/categories';
import { getTranslations } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import {
  getDueElements,
  getElementMasteryPercent,
  getStrugglingElements,
  isElementMastered,
} from '../utils/srs';

interface ReviewViewProps {
  onStartErrorPractice: () => void;
}

export const ReviewView: React.FC<ReviewViewProps> = ({ onStartErrorPractice }) => {
  const { progress } = useAppStore();
  const lang = progress.language;
  const t = getTranslations(lang);

  const due = getDueElements(progress.mastery);
  const struggling = getStrugglingElements(progress.mastery);
  const learned = ELEMENTS.filter((e) => isElementMastered(progress.mastery[e.number]));
  const pending = ELEMENTS.filter((e) => !progress.mastery[e.number]);

  const listToShow = struggling.length > 0 ? struggling : due;

  return (
    <div className="space-y-6 animate-pop-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">{t.review.title}</h1>
          <p className="text-sm font-semibold text-slate-500 mt-0.5">{t.review.subtitle}</p>
        </div>

        {listToShow.length > 0 && (
          <button
            onClick={onStartErrorPractice}
            className="btn-tactile rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black px-5 py-3 shadow-[0_4px_0_0_#e11d48] flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Play className="w-4 h-4 fill-white" />
            {t.review.startSmartReview}
          </button>
        )}
      </div>

      {/* Summary Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-extrabold text-amber-600 uppercase">
            <Clock className="w-4 h-4" />
            {t.review.dueNow}
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">{due.length}</div>
        </div>

        <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-extrabold text-rose-600 uppercase">
            <AlertTriangle className="w-4 h-4" />
            {t.review.confusedElements}
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">{struggling.length}</div>
        </div>

        <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-600 uppercase">
            <CheckCircle2 className="w-4 h-4" />
            {t.review.learnedElements}
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">{learned.length}</div>
        </div>

        <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-extrabold text-slate-500 uppercase">
            <RotateCcw className="w-4 h-4" />
            {t.review.pendingElements}
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">{pending.length}</div>
        </div>
      </div>

      {/* Elements to Review List */}
      {listToShow.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 border border-slate-200 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <p className="font-black text-slate-800 text-lg">{t.review.allCaughtUp}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {listToShow.map((el) => {
            const m = progress.mastery[el.number];
            const cat = CATEGORY_META[el.category];
            const pct = getElementMasteryPercent(m);
            const acc = m && m.attempts > 0 ? Math.round((m.correct / m.attempts) * 100) : 0;

            return (
              <div
                key={el.number}
                className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs flex items-center gap-3.5"
              >
                <div
                  className={`w-14 h-14 rounded-2xl border flex flex-col items-center justify-center shrink-0 ${cat.bg} ${cat.border} ${cat.text}`}
                >
                  <span className="text-[10px] font-extrabold leading-none">{el.number}</span>
                  <span className="text-xl font-black leading-tight">{el.symbol}</span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="font-black text-slate-900 truncate">{el.name[lang]}</div>
                  <div className="text-xs font-bold text-slate-500 mt-0.5">
                    {t.review.accuracyLabel}: {acc}% · {m?.wrong ?? 0} ❌
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 mt-2 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-rose-500"
                      style={{ width: `${Math.max(pct, 8)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
