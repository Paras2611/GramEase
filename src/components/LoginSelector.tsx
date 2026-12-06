import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Building2, User, Shield, Landmark, ArrowRight } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeToggle from './ThemeToggle';

export default function LoginSelector() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-900 p-3 sm:p-6 lg:p-8">
      <div className="bg-white text-slate-900 p-4 sm:p-7 lg:p-8 rounded-3xl sm:rounded-[2rem] shadow-xl max-w-md sm:max-w-lg lg:max-w-xl w-full border border-slate-200">
        <div className="flex flex-wrap justify-between items-center gap-2.5 mb-5 sm:mb-6">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <img
              src="/icons/gramease-logo.webp"
              alt="GramEase Logo"
              style={{ backgroundColor: '#ffffff' }}
              className="w-11 h-11 sm:w-12 sm:h-12 logo-white-bg rounded-xl p-0.5 object-contain shrink-0"
            />
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-[#0f2544] tracking-tight leading-none">
                Gram<span className="text-orange-600">Ease</span>
              </h2>
              <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 mt-0.5">{t('portalTitle')}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <ThemeToggle variant="light" />
            <LanguageSwitcher />
          </div>
        </div>

        <div className="text-center mb-4 sm:mb-6">
          <h3 className="text-base sm:text-lg font-bold text-slate-800">{t('selectAccessPortal')}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{t('selectAccessPortalDesc')}</p>
        </div>

        <div className="space-y-3">
          {/* 1. Citizen Portal */}
          <Link
            to="/login/citizen"
            className="group flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50/50 border-2 border-indigo-100 hover:border-indigo-500 hover:shadow-md transition-all text-left"
          >
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                <User className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-slate-900 text-sm sm:text-base group-hover:text-indigo-600 transition-colors truncate">
                  {t('citizenPortal')}
                </h4>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 line-clamp-2">{t('citizenPortalDesc')}</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all shrink-0 ml-2" />
          </Link>

          {/* 2. Gram Panchayat Portal */}
          <Link
            to="/login/panchayat"
            className="group flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50/50 border-2 border-amber-100 hover:border-orange-500 hover:shadow-md transition-all text-left"
          >
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-orange-600 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                <Landmark className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-slate-900 text-sm sm:text-base group-hover:text-orange-600 transition-colors truncate">
                  {t('panchayatPortal')}
                </h4>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 line-clamp-2">{t('panchayatPortalDesc')}</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-orange-400 group-hover:text-orange-600 group-hover:translate-x-1 transition-all shrink-0 ml-2" />
          </Link>

          {/* 3. Administrator Portal */}
          <Link
            to="/login/admin"
            className="group flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-purple-50 to-pink-50/50 border-2 border-purple-100 hover:border-purple-600 hover:shadow-md transition-all text-left"
          >
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-purple-700 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                <Shield className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-slate-900 text-sm sm:text-base group-hover:text-purple-700 transition-colors truncate">
                  {t('adminPortal')}
                </h4>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 line-clamp-2">{t('adminPortalDesc')}</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-purple-400 group-hover:text-purple-700 group-hover:translate-x-1 transition-all shrink-0 ml-2" />
          </Link>
        </div>

        <div className="mt-5 sm:mt-6 pt-4 border-t border-slate-100 text-center">
          <p className="text-[11px] text-slate-400">{t('poweredByFooter')}</p>
        </div>
      </div>
    </div>
  );
}
