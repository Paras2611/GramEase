import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Building2, User, Shield } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';

export default function LoginSelector() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen flex items-center justify-center bg-indigo-900 text-white p-4 sm:p-6">
      <div className="bg-white text-slate-900 p-6 sm:p-10 rounded-[2rem] shadow-2xl max-w-md w-full">
        <div className="flex justify-between items-start mb-8">
            <div className="bg-orange-500 p-4 rounded-3xl text-white">
                <Building2 className="w-12 h-12" />
            </div>
            <LanguageSwitcher />
        </div>
        <h2 className="text-3xl font-black text-center mb-2">{t('appTitle')}</h2>
        <p className="text-center text-slate-500 mb-8 font-bold">Select Login Type</p>
        
        <div className="space-y-4">
            <Link to="/login/citizen" className="w-full bg-indigo-100 text-indigo-900 p-4 rounded-2xl font-bold hover:bg-indigo-200 transition-all flex items-center justify-center gap-2">
                <User className="w-5 h-5" />
                Citizen Login
            </Link>
            <Link to="/login/admin" className="w-full bg-purple-100 text-purple-900 p-4 rounded-2xl font-bold hover:bg-purple-200 transition-all flex items-center justify-center gap-2">
                <Shield className="w-5 h-5" />
                Admin Login
            </Link>
        </div>
      </div>
    </div>
  );
}
