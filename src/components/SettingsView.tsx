import React, { useEffect, useState } from 'react';
import { Check, Download, Globe, Trash2, Volume2, VolumeX, WifiOff } from 'lucide-react';
import { Language } from '../types';
import { getTranslations } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const SettingsView: React.FC = () => {
  const { progress, setLanguage, setUserName, toggleSound, resetProgress } = useAppStore();
  const lang = progress.language;
  const t = getTranslations(lang);

  const [nameInput, setNameInput] = useState(progress.userName);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [resetNotice, setResetNotice] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  const handleReset = () => {
    if (window.confirm(t.settings.resetConfirm)) {
      resetProgress();
      setNameInput('');
      setResetNotice(true);
      setTimeout(() => setResetNotice(false), 3000);
    }
  };

  const langs: Array<{ id: Language; label: string; flag: string }> = [
    { id: 'ca', label: 'Català', flag: '🟨🟥' },
    { id: 'es', label: 'Español', flag: '🇪🇸' },
    { id: 'en', label: 'English', flag: '🇬🇧' },
  ];

  return (
    <div className="max-w-2xl space-y-6 animate-pop-in">
      <h1 className="text-2xl sm:text-3xl font-black text-slate-900">{t.settings.title}</h1>

      {/* Language */}
      <div className="rounded-3xl bg-white p-5 border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2 font-black text-slate-900">
          <Globe className="w-5 h-5 text-emerald-500" />
          {t.settings.language}
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {langs.map((item) => {
            const active = lang === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setLanguage(item.id)}
                className={`relative rounded-2xl p-3 border-2 font-extrabold text-sm flex flex-col items-center gap-1 cursor-pointer transition-all ${
                  active
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                {active && (
                  <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
                <span>{item.flag}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* User Name & Sound */}
      <div className="rounded-3xl bg-white p-5 border border-slate-200 shadow-xs space-y-4">
        <div>
          <label className="block text-sm font-black text-slate-900 mb-1.5">
            {t.settings.profileName}
          </label>
          <input
            type="text"
            value={nameInput}
            onChange={(e) => {
              setNameInput(e.target.value);
              setUserName(e.target.value);
            }}
            placeholder={t.onboarding.namePlaceholder}
            maxLength={24}
            className="w-full rounded-2xl border-2 border-slate-200 px-4 py-2.5 font-bold text-slate-800 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <span className="font-black text-slate-900 flex items-center gap-2">
            {progress.soundEnabled ? (
              <Volume2 className="w-5 h-5 text-emerald-500" />
            ) : (
              <VolumeX className="w-5 h-5 text-slate-400" />
            )}
            {t.settings.soundEffects}
          </span>
          <button
            onClick={toggleSound}
            className={`w-14 h-8 rounded-full p-1 transition-colors cursor-pointer ${
              progress.soundEnabled ? 'bg-emerald-500' : 'bg-slate-300'
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full bg-white shadow-xs transition-transform ${
                progress.soundEnabled ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* PWA Install */}
      <div className="rounded-3xl bg-white p-5 border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="font-black text-slate-900 flex items-center gap-2">
            <Download className="w-5 h-5 text-sky-500" />
            {t.settings.installPwa}
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold">
            <WifiOff className="w-3.5 h-3.5" />
            {t.settings.offlineReady}
          </span>
        </div>
        <p className="text-sm font-semibold text-slate-500">{t.settings.installDesc}</p>

        {deferredPrompt ? (
          <button
            onClick={handleInstall}
            className="btn-tactile rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-black px-5 py-3 shadow-[0_4px_0_0_#0284c7] flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {t.settings.installBtn}
          </button>
        ) : (
          <div className="text-xs font-bold text-slate-400 bg-slate-50 rounded-xl p-3 border border-slate-200/70">
            {t.settings.installedMsg}
          </div>
        )}
      </div>

      {/* Reset Progress */}
      <div className="rounded-3xl bg-white p-5 border border-rose-200/80 shadow-xs flex items-center justify-between gap-4">
        <div>
          <div className="font-black text-rose-700">{t.settings.resetProgress}</div>
          {resetNotice && (
            <div className="text-xs font-bold text-emerald-600 mt-0.5">{t.settings.resetDone}</div>
          )}
        </div>
        <button
          onClick={handleReset}
          className="btn-tactile rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-extrabold text-sm px-4 py-2.5 flex items-center gap-1.5 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          {t.settings.resetProgress}
        </button>
      </div>
    </div>
  );
};
