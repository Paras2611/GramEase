import { useTranslation } from 'react-i18next';
import { triggerHaptic } from '../utils/haptics';

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const changeLanguage = (lang: string) => {
    triggerHaptic('light');
    localStorage.setItem('lang', lang);
    i18n.changeLanguage(lang);
  };

  return (
    <div
      className="flex bg-slate-100 rounded-xl p-1 border border-slate-200 shrink-0"
      role="group"
      aria-label="Select Language / भाषा निवडा"
    >
      <button
        type="button"
        onClick={() => changeLanguage('mr')}
        aria-pressed={i18n.language === 'mr'}
        aria-label="मराठी वर स्विच करा"
        className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all focus:outline-none focus:ring-2 focus:ring-orange-500 ${
          i18n.language === 'mr'
            ? 'bg-orange-500 text-white shadow-sm'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        मराठी
      </button>
      <button
        type="button"
        onClick={() => changeLanguage('en')}
        aria-pressed={i18n.language === 'en'}
        aria-label="Switch to English"
        className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all focus:outline-none focus:ring-2 focus:ring-orange-500 ${
          i18n.language === 'en'
            ? 'bg-orange-500 text-white shadow-sm'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        EN
      </button>
    </div>
  );
}
