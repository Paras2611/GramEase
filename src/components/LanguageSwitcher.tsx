import { useTranslation } from 'react-i18next';

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();

  return (
    <div className="flex bg-indigo-800 rounded-full p-1 border border-indigo-700">
      <button 
        onClick={() => i18n.changeLanguage('en')}
        className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all ${i18n.language === 'en' ? 'bg-orange-500 text-white shadow-sm' : 'text-indigo-200'}`}>ENGLISH</button>
      <button 
        onClick={() => i18n.changeLanguage('mr')}
        className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all ${i18n.language === 'mr' ? 'bg-orange-500 text-white shadow-sm' : 'text-indigo-200'}`}>मराठी</button>
    </div>
  );
}
