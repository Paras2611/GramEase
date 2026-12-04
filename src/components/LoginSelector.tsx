import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Building2, User, Shield, Landmark, ArrowRight } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeToggle from './ThemeToggle';

export default function LoginSelector() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-900 p-4 sm:p-6">
      <div className="bg-white text-slate-900 p-6 sm:p-10 rounded-[2.5rem] shadow-xl max-w-xl w-full border border-slate-200">
        <div className="flex justify-between items-start gap-2 mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-orange-500 p-3.5 rounded-2xl text-white shadow-lg shadow-orange-500/30">
              <Building2 className="w-9 h-9" />
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">{t('appTitle', 'GramEase')}</h2>
              <p className="text-xs font-bold uppercase tracking-wider text-orange-600">Digital Gram Panchayat System</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle variant="light" />
            <LanguageSwitcher />
          </div>
        </div>

        <div className="text-center mb-8">
          <h3 className="text-xl font-bold text-slate-800">Select Access Portal</h3>
          <p className="text-sm text-slate-500 mt-1">Choose your designated role to login or register your account</p>
        </div>
        
        <div className="space-y-4">
          {/* 1. Citizen Portal */}
          <Link 
            to="/login/citizen" 
            className="group flex items-center justify-between p-5 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50/50 border-2 border-indigo-100 hover:border-indigo-500 hover:shadow-md transition-all text-left"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform">
                <User className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-base group-hover:text-indigo-600 transition-colors">Citizen Portal</h4>
                <p className="text-xs text-slate-500 mt-0.5">Apply for Citizenship, House Ownership, Birth & Death certificates</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-indigo-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all shrink-0 ml-2" />
          </Link>

          {/* 2. Gram Panchayat Portal */}
          <Link 
            to="/login/panchayat" 
            className="group flex items-center justify-between p-5 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50/50 border-2 border-amber-100 hover:border-orange-500 hover:shadow-md transition-all text-left"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-orange-600 text-white flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform">
                <Landmark className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-base group-hover:text-orange-600 transition-colors">Gram Panchayat Portal</h4>
                <p className="text-xs text-slate-500 mt-0.5">Login / Register Panchayat, allocate certificates & approve citizens</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-orange-400 group-hover:text-orange-600 group-hover:translate-x-1 transition-all shrink-0 ml-2" />
          </Link>

          {/* 3. Administrator Portal */}
          <Link 
            to="/login/admin" 
            className="group flex items-center justify-between p-5 rounded-2xl bg-gradient-to-r from-purple-50 to-pink-50/50 border-2 border-purple-100 hover:border-purple-600 hover:shadow-md transition-all text-left"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-purple-700 text-white flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-base group-hover:text-purple-700 transition-colors">Chief Administrator Portal</h4>
                <p className="text-xs text-slate-500 mt-0.5">Approve Panchayats, manage citizens & analyze system activity</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-purple-400 group-hover:text-purple-700 group-hover:translate-x-1 transition-all shrink-0 ml-2" />
          </Link>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-400">
            Powered by Rural E-Governance Initiative &bull; Render Cloud Ready
          </p>
        </div>
      </div>
    </div>
  );
}
