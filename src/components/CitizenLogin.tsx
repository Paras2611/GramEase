import { useTranslation } from 'react-i18next';
import { Building2, Lock, User } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';

export default function CitizenLogin({ onLogin }: { onLogin: (role: string) => void }) {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen flex items-center justify-center bg-indigo-900 text-white p-4 sm:p-6">
      <div className="bg-white text-slate-900 p-6 sm:p-10 rounded-[2rem] shadow-2xl max-w-md w-full">
        <div className="flex justify-between items-start mb-8">
            <div className="bg-orange-500 p-4 rounded-3xl text-white">
                <User className="w-12 h-12" />
            </div>
            <LanguageSwitcher />
        </div>
        <h2 className="text-3xl font-black text-center mb-2">{t('appTitle')}</h2>
        <p className="text-center text-slate-500 mb-8 font-bold">Citizen Login</p>
        
        <div className="space-y-4">
            <input type="text" placeholder={t('mobile')} className="w-full p-4 rounded-2xl border border-slate-200" />
            <input type="password" placeholder={t('password')} className="w-full p-4 rounded-2xl border border-slate-200" />
            <button onClick={() => onLogin('citizen')} className="w-full bg-indigo-900 text-white p-4 rounded-2xl font-bold hover:bg-indigo-800 transition-all flex items-center justify-center gap-2">
                <Lock className="w-5 h-5" />
                {t('login')}
            </button>
        </div>
      </div>
    </div>
  );
}
