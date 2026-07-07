import { useTranslation } from 'react-i18next';
import { triggerHaptic } from '../utils/haptics';

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  
  const changeLanguage = (lang: string) => {
    triggerHaptic('light');
    i18n.changeLanguage(lang);
  };

  return (
    <div className="flex bg-indigo-800 rounded-full p-1 border border-indigo-700" role="group" aria-label="Select Language">
      <button 
        onClick={() => changeLanguage('en')}
        aria-pressed={i18n.language === 'en'}
        aria-label="Switch to English"
        className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all focus:outline-none focus:ring-2 focus:ring-white ${i18n.language === 'en' ? 'bg-orange-500 text-white shadow-sm' : 'text-indigo-200'}`}>ENGLISH</button>
      <button 
        onClick={() => changeLanguage('mr')}
        aria-pressed={i18n.language === 'mr'}
        aria-label="मराठी वर स्विच करा"
        className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all focus:outline-none focus:ring-2 focus:ring-white ${i18n.language === 'mr' ? 'bg-orange-500 text-white shadow-sm' : 'text-indigo-200'}`}>मराठी</button>
    </div>
  );
}
