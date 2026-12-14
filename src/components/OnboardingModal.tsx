import React, { useState } from 'react';
import { Atom, Check, Sparkles } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';

const LANG_OPTIONS: Array<{ id: Language; label: string; flag: string; native: string }> = [
  { id: 'ca', label: 'Català', flag: '🟨🟥', native: 'Català' },
  { id: 'es', label: 'Español', flag: '🇪🇸', native: 'Español' },
  { id: 'en', label: 'English', flag: '🇬🇧', native: 'English' },
];

export const OnboardingModal: React.FC = () => {
  const { progress, completeOnboarding } = useAppStore();
  const [selectedLang, setSelectedLang] = useState<Language>(progress.language || 'es');
  const [name, setName] = useState('');

  if (progress.languageSelected) return null;

  const t = TRANSLATIONS[selectedLang].onboarding;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    completeOnboarding(selectedLang, name);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-100 animate-pop-in">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-emerald-200 mb-4">
            <Atom className="w-9 h-9" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {t.welcome}
          </h1>
          <p className="text-slate-500 mt-1.5 font-medium">{t.chooseLang}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-3 gap-2.5">
            {LANG_OPTIONS.map((opt) => {
              const active = selectedLang === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedLang(opt.id)}
                  className={`relative flex flex-col items-center justify-center gap-1.5 rounded-2xl p-3.5 border-2 transition-all cursor-pointer ${
                    active
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {active && (
                    <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                  <span className="text-xl">{opt.flag}</span>
                  <span className="font-bold text-sm">{opt.native}</span>
                </button>
              );
            })}
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">
              {t.nameLabel}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.namePlaceholder}
              maxLength={24}
              className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-slate-900 font-semibold placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none transition-colors"
            />
          </div>

          <button
            type="submit"
            className="btn-tactile w-full rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-3.5 px-6 shadow-[0_4px_0_0_#059669] active:shadow-none flex items-center justify-center gap-2 text-base cursor-pointer"
          >
            <Sparkles className="w-5 h-5" />
            {t.startBtn}
          </button>
        </form>
      </div>
    </div>
  );
};
